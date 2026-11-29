/* Themis Swim LAB – data connection to a PRIVATE GitHub repository (public web-app build only).
 *
 * What it does, once the coach has typed owner / repository / branch / token in Profile > Data connection:
 *   pull   data/i18n-el.json (the Greek locale), roster.json, plan-el.json, plan-en.json, alt-el.json, alt-en.json, alt-index.json,
 *          notebook-sets.json
 *          (git trees API for the listing, git blobs API with the raw media type for the content: the files are > 1 MB),
 *          kept in IndexedDB so the app works offline; records/<collection>/<id>.json written by another device.
 *   push   every saved log / day / races / reports document -> records/<collection>/<id>.json
 *          (PUT contents with the file's sha; on a conflict the file is read again and the newer updatedAt wins;
 *          writes made offline wait in a queue that is flushed when the device is online again).
 *
 * The token is kept ONLY on this device (localStorage key "tsl_gh"). It is never part of the bundle, of an export or of
 * a log line; this file does not write to the console at all. "Disconnect" deletes the token, the cached private data
 * and the queue. Without a connection nothing here runs and the app uses its bundled demo data and local storage.
 *
 * Record file:  { "updatedAt": ISO time, "collection": "log", "id": "...", "doc": {...} }   or   { ..., "deleted": true }
 */
(function () {
  'use strict';
  var API = 'https://api.github.com', KEY = 'tsl_gh', Store = window.ThemisStore;
  var DATA = ['i18n-el.json', 'roster.json', 'plan-el.json', 'plan-en.json', 'alt-el.json', 'alt-en.json', 'alt-index.json', 'notebook-sets.json'];
  var COLS = ['log', 'day', 'races', 'reports'];
  var cfg = null; try { cfg = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { cfg = null; }
  if (cfg && !(cfg.owner && cfg.repo && cfg.token)) cfg = null;
  var mem = { data: {}, meta: { data: {}, rec: {} }, queue: [] };
  var state = { busy: false, err: '', offline: false, last: null, form: null, ask: false, msg: '' };
  var G = { priv: null, el: null };   // el: the Greek locale (data/i18n-el.json of the private repository), null until it has been pulled

  // ---- a tiny key/value store of its own (IndexedDB; memory when that is not available)
  var idb = null, kvMem = {};
  function openKv() {
    return new Promise(function (res) {
      try {
        var rq = indexedDB.open('tsl-gh', 1);
        rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
        rq.onsuccess = function () { idb = rq.result; res(); };
        rq.onerror = rq.onblocked = function () { res(); };
      } catch (e) { res(); }
    });
  }
  function kv(mode, fn) {
    return new Promise(function (res) {
      if (!idb) { res(fn(null)); return; }
      try { var tx = idb.transaction('kv', mode), out = fn(tx.objectStore('kv')); tx.oncomplete = function () { res(out && 'result' in out ? out.result : undefined); }; tx.onerror = tx.onabort = function () { res(undefined); }; }
      catch (e) { res(undefined); }
    });
  }
  function kvGet(k) { return kv('readonly', function (s) { return s ? s.get(k) : { result: kvMem[k] }; }).then(function (v) { return v === undefined && !idb ? kvMem[k] : v; }); }
  function kvSet(k, v) { kvMem[k] = v; return kv('readwrite', function (s) { if (s) s.put(v, k); }); }
  function kvClear() { kvMem = {}; return kv('readwrite', function (s) { if (s) s.clear(); }); }
  function saveMeta() { return kvSet('meta', mem.meta); }
  function saveQueue() { return kvSet('queue', mem.queue); }

  // ---- GitHub REST
  function repoPath() { return '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo); }
  function gh(path, o, c) {
    o = o || {}; c = c || cfg;
    var h = { 'Authorization': 'Bearer ' + c.token, 'Accept': o.raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (o.body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store' }).then(function (r) {
      if (!r.ok) { var e = new Error('github ' + r.status); e.status = r.status; throw e; }
      return o.raw ? r.text() : r.json();
    }, function () { var e = new Error('offline'); e.offline = true; throw e; });
  }
  function b64(str) { return btoa(unescape(encodeURIComponent(str))); }
  function unb64(s) { return decodeURIComponent(escape(atob(String(s).replace(/\s/g, '')))); }
  function recPath(col, id) { return 'records/' + col + '/' + encodeURIComponent(id) + '.json'; }
  function why(e) { return e && e.offline ? 'offline' : e && e.status === 401 ? 'e401' : e && (e.status === 403 || e.status === 404) ? 'e404' : 'eother'; }

  // ---- local store hooks: every record the app saves is queued for the repository
  var oPut = Store.put, oRemove = Store.remove, applying = false;
  function enqueue(col, id, doc, at) {
    if (!cfg || COLS.indexOf(col) < 0) return;
    var key = col + '/' + id; mem.queue = mem.queue.filter(function (q) { return q.key !== key; });
    mem.queue.push({ key: key, col: col, id: id, doc: doc === null ? null : doc, updatedAt: at || new Date().toISOString() });
    saveQueue(); badge(); later();
  }
  Store.put = function (c, id, doc) { return oPut.call(Store, c, id, doc).then(function (r) { if (!applying) enqueue(c, id, doc); return r; }); };
  Store.remove = function (c, id) { return oRemove.call(Store, c, id).then(function (r) { if (!applying) enqueue(c, id, null); return r; }); };
  function applyRemote(col, id, file) {   // a record written by another device
    applying = true;
    var p = file.deleted ? oRemove.call(Store, col, id) : oPut.call(Store, col, id, file.doc);
    var done = function () { applying = false; if (window.TSLApp && window.TSLApp.remote) window.TSLApp.remote(col, id, file.deleted ? null : file.doc); };
    return p.then(done, done);
  }
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(flush, 1500); }

  // ---- push
  function putOne(q, tries) {
    var path = recPath(q.col, q.id), known = mem.meta.rec[q.key], file = { updatedAt: q.updatedAt, collection: q.col, id: q.id };
    if (q.doc === null) file.deleted = true; else file.doc = q.doc;
    var body = { message: 'record ' + q.col + ' ' + q.id, content: b64(JSON.stringify(file, null, 1) + '\n'), branch: cfg.branch };
    if (known && known.sha) body.sha = known.sha;
    return gh(repoPath() + '/contents/' + path, { method: 'PUT', body: body }).then(function (r) {
      mem.meta.rec[q.key] = { sha: r && r.content ? r.content.sha : null, updatedAt: q.updatedAt };
    }, function (e) {
      if ((e.status === 409 || e.status === 422) && tries < 3) {   // the file changed (or exists) on the server: read it, the newer updatedAt wins
        return gh(repoPath() + '/contents/' + path + '?ref=' + encodeURIComponent(cfg.branch)).then(function (cur) {
          var remote = null; try { remote = JSON.parse(unb64(cur.content)); } catch (x) {}
          if (remote && remote.updatedAt && remote.updatedAt > q.updatedAt) { mem.meta.rec[q.key] = { sha: cur.sha, updatedAt: remote.updatedAt }; return applyRemote(q.col, q.id, remote); }
          mem.meta.rec[q.key] = { sha: cur.sha, updatedAt: (remote && remote.updatedAt) || '' };
          return putOne(q, tries + 1);
        }, function (e2) { if (e2.status === 404) { delete mem.meta.rec[q.key]; return putOne(q, tries + 1); } throw e2; });
      }
      throw e;
    });
  }
  var flushing = null;
  function flush() {
    if (!cfg || flushing) return flushing || Promise.resolve();
    if (!mem.queue.length) return Promise.resolve();
    var step = function () {
      var q = mem.queue[0]; if (!q || !cfg) return Promise.resolve();
      return putOne(q, 0).then(function () {
        mem.queue = mem.queue.filter(function (x) { return x !== q; });   // a newer save of the same record has already replaced q in the queue
        state.err = ''; state.offline = false; state.last = new Date().toISOString(); badge();
        return saveQueue().then(saveMeta).then(step);
      });
    };
    flushing = step().then(function () { flushing = null; badge(); redraw(); }, function (e) { flushing = null; state.offline = !!e.offline; state.err = e.offline ? '' : why(e); badge(); redraw(); return saveMeta(); });
    return flushing;
  }

  // ---- pull
  function pull() {
    if (!cfg) return Promise.resolve(false);
    if (state.busy) return state.busy;
    var changed = false;
    state.busy = gh(repoPath() + '/git/trees/' + encodeURIComponent(cfg.branch) + '?recursive=1').then(function (t) {
      var sha = {}; (t.tree || []).forEach(function (x) { if (x.type === 'blob') sha[x.path] = x.sha; });
      var blob = function (s) { return gh(repoPath() + '/git/blobs/' + s, { raw: true }); };
      var chain = Promise.resolve();
      DATA.forEach(function (name) {
        var s = sha['data/' + name]; if (!s || (mem.meta.data[name] && mem.meta.data[name].sha === s)) return;
        chain = chain.then(function () { return blob(s); }).then(function (txt) {
          var j = JSON.parse(txt); mem.data[name] = j; mem.meta.data[name] = { sha: s, at: new Date().toISOString() }; changed = true;
          if (name === 'roster.json') G.priv = j;
          if (name === 'i18n-el.json') G.el = j;
          return kvSet('data:' + name, j);
        });
      });
      Object.keys(sha).forEach(function (p) {
        var m = /^records\/(log|day|races|reports)\/(.+)\.json$/.exec(p); if (!m) return;
        var id; try { id = decodeURIComponent(m[2]); } catch (e) { return; }
        var key = m[1] + '/' + id, known = mem.meta.rec[key];
        if ((known && known.sha === sha[p]) || mem.queue.some(function (q) { return q.key === key; })) return;
        chain = chain.then(function () { return blob(sha[p]); }).then(function (txt) {
          var f = JSON.parse(txt); if (!f || (!f.deleted && !f.doc)) return;
          if (known && known.updatedAt && f.updatedAt && f.updatedAt < known.updatedAt) return;
          mem.meta.rec[key] = { sha: sha[p], updatedAt: f.updatedAt || '' };
          return applyRemote(m[1], id, f);
        }, function (e) { if (e instanceof SyntaxError) return; throw e; });
      });
      return chain;
    }).then(function () {
      state.busy = false; state.err = ''; state.offline = false; state.last = new Date().toISOString();
      return saveMeta().then(function () { if (changed && window.TSLApp) window.TSLApp.reload(); badge(); redraw(); return changed; });
    }, function (e) { state.busy = false; state.offline = !!e.offline; state.err = e.offline ? '' : why(e); badge(); redraw(); return saveMeta().then(function () { if (changed && window.TSLApp) window.TSLApp.reload(); return false; }); });
    return state.busy;
  }
  function uploadLocal() {   // first connection: records that already exist on this device and are not in the repository yet
    return COLS.reduce(function (p, col) {
      return p.then(function () { return Store.list(col); }).then(function (items) {
        (items || []).forEach(function (it) { var key = col + '/' + it.id; if (!mem.meta.rec[key] && !mem.queue.some(function (q) { return q.key === key; })) enqueue(col, it.id, it.doc || it.data, (it.doc && it.doc.at) || null); });
      });
    }, Promise.resolve()).catch(function () {});
  }
  function sync() { return pull().then(function () { return flush(); }); }

  // ---- start
  var started = null;
  G.ready = function () {
    if (started) return started;
    if (!cfg) { started = Promise.resolve(); return started; }
    started = openKv().then(function () { return Promise.all(DATA.map(function (n) { return kvGet('data:' + n).then(function (v) { if (v != null) mem.data[n] = v; }); }).concat([
      kvGet('meta').then(function (v) { if (v && v.data && v.rec) mem.meta = v; }), kvGet('queue').then(function (v) { if (Array.isArray(v)) mem.queue = v; })])); })
      .then(function () { G.priv = mem.data['roster.json'] || null; G.el = mem.data['i18n-el.json'] || null; badge(); setTimeout(function () { Store.init().then(sync, sync); }, 0); }, function () {});
    return started;
  };
  G.connected = function () { return !!cfg; };
  G.data = function (name) { var v = mem.data[name]; return Promise.resolve(v == null ? null : JSON.parse(JSON.stringify(v))); };
  G.status = function () { return { connected: !!cfg, pending: mem.queue.length, error: state.err, offline: state.offline, busy: !!(state.busy || flushing), last: state.last, planAt: planAt() }; };
  G.sync = sync;
  window.addEventListener('online', function () { if (cfg) sync(); });
  function planAt() { var d = mem.meta.data, a = null; Object.keys(d).forEach(function (k) { if (/^plan-/.test(k) && d[k].at && (!a || d[k].at > a)) a = d[k].at; }); return a; }

  // ---- the user interface: a card in Profile and a small status mark in the header
  var TXT = {
    en: { h: 'Data connection', intro: 'Without a connection the app shows a demo plan and keeps the records on this device only. Connected to a private GitHub repository it loads the real plan and stores the records there.', owner: 'Account (owner)', repo: 'Private repository', branch: 'Branch', token: 'Access token (fine-grained)', tokh: 'For the private repository only, permission Contents: Read and write. It stays on this device only.', go: 'Connect', wait: 'Checking…', adv: 'Advanced', paste: 'Paste', nonet: 'No internet connection. Try again when the phone is online.', okline: 'Connected — plan loaded', okwait: 'Connected — loading the plan…', need: 'Fill in the account, the repository and the token.', e401: 'Wrong token: GitHub did not accept it (401). Copy it again, or make a new one if it has expired.', e404: 'No access to this repository: check the account and repository names, and that the token was made for this repository (403/404).', eother: 'GitHub answered with an error. Try again.', offline: 'No network: it will sync when the device is online again.', on: 'Connected', tok: 'Token', tokv: 'stored on this device only', plan: 'Plan updated', never: 'not loaded yet', st: 'Records', ok: 'synced', pend: 'pending', busy: 'syncing…', refresh: 'Refresh', off: 'Disconnect', offq: 'Sure? This deletes the token and the private data from the device', offp: 'records not uploaded yet will stay here only', yes: 'Yes, disconnect', no: 'Cancel', last: 'Last sync', bad: 'error' }
  };
  function lang() { return window.TSLApp ? window.TSLApp.lang() : 'en'; }
  function txt(lg) { return lg === 'el' && G.el && G.el.gh ? Object.assign({}, TXT.en, G.el.gh) : TXT.en; }
  function guess() {   // the site address says where the data is: <owner>.github.io/<site>/ -> owner, <site>-data
    var m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname || ''), seg = (location.pathname || '').split('/').filter(Boolean)[0] || '';
    return m ? { owner: m[1], repo: seg && !/\.html?$/i.test(seg) ? seg + '-data' : '' } : { owner: '', repo: '' };
  }   // Greek texts of this card come with the locale file
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(isoT) { if (!isoT) return ''; var d = new Date(isoT), p = function (n) { return String(n).padStart(2, '0'); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function statusText(t) {
    var s = G.status();
    if (s.error) return t.bad + ': ' + t[s.error] + (s.pending ? ' (' + s.pending + ' ' + t.pend + ')' : '');
    if (s.offline) return t.offline + (s.pending ? ' (' + s.pending + ' ' + t.pend + ')' : '');
    if (s.busy) return t.busy + (s.pending ? ' ' + s.pending + ' ' + t.pend : '');
    return s.pending ? s.pending + ' ' + t.pend : t.ok;
  }
  G.card = function (lg) {
    var t = txt(lg), h = '<div class="card" id="ghcard"><h2>' + t.h + '</h2>';
    if (!cfg) {
      var f = state.form || guess(), canPaste = !!(navigator.clipboard && navigator.clipboard.readText);
      h += '<div class="calc">' + t.intro + '</div>';
      h += '<div class="grid2"><div class="fld"><label for="gh-owner">' + t.owner + '</label><input type="text" id="gh-owner" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(f.owner || '') + '"></div>';
      h += '<div class="fld"><label for="gh-repo">' + t.repo + '</label><input type="text" id="gh-repo" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(f.repo || '') + '"></div>';
      h += '</div><details class="calc adv"' + (state.adv ? ' open' : '') + '><summary>' + t.adv + '</summary><div class="fld"><label for="gh-branch">' + t.branch + '</label><input type="text" id="gh-branch" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + esc(f.branch || 'main') + '"></div></details>';
      h += '<div class="fld"><label for="gh-token">' + t.token + '</label><span class="tokrow"><input type="password" id="gh-token" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" value="">' + (canPaste ? '<button type="button" class="btn" data-gh="paste">' + t.paste + '</button>' : '') + '</span><span class="calc">' + t.tokh + '</span></div>';
      h += '<div class="row"><button type="button" class="btn pri" data-gh="connect"' + (state.checking ? ' disabled' : '') + '>' + (state.checking ? t.wait : t.go) + '</button></div>';
      h += '<div class="save' + (state.msg ? ' err' : '') + '" role="status">' + (state.msg ? esc(t[state.msg] || state.msg) : '') + '</div>';
    } else {
      var s = G.status();
      h += '<div class="note ok" id="ghok">' + (s.planAt ? t.okline + ' ' + when(s.planAt) : t.okwait) + '</div>';
      h += '<dl class="kv"><dt>' + t.on + '</dt><dd>' + esc(cfg.owner + '/' + cfg.repo + ' · ' + cfg.branch) + '</dd><dt>' + t.tok + '</dt><dd>•••••••• (' + t.tokv + ')</dd><dt>' + t.plan + '</dt><dd>' + (s.planAt ? when(s.planAt) : t.never) + '</dd><dt>' + t.st + '</dt><dd id="ghst" class="' + (s.error ? 'td' : s.pending || s.offline ? '' : 'tu') + '">' + esc(statusText(t)) + '</dd>' + (s.last ? '<dt>' + t.last + '</dt><dd>' + when(s.last) + '</dd>' : '') + '</dl>';
      if (state.ask) h += '<div class="note warn">' + t.offq + (s.pending ? ' · ' + s.pending + ' ' + t.offp : '') + '.</div><div class="row"><button type="button" class="btn danger" data-gh="off2">' + t.yes + '</button><button type="button" class="btn" data-gh="cancel">' + t.no + '</button></div>';
      else h += '<div class="row"><button type="button" class="btn pri" data-gh="refresh"' + (s.busy ? ' disabled' : '') + '>' + t.refresh + '</button><button type="button" class="btn" data-gh="off">' + t.off + '</button></div>';
    }
    return h + '</div>';
  };
  function redraw() { var c = document.getElementById('ghcard'); if (c && !(document.activeElement && c.contains(document.activeElement) && /INPUT/.test(document.activeElement.tagName))) { var d = document.createElement('div'); d.innerHTML = G.card(lang()); c.replaceWith(d.firstChild); } }
  function badge() {
    var host = document.querySelector('.hd-right'); if (!host) return;
    var b = document.getElementById('ghs');
    if (!cfg) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('a'); b.id = 'ghs'; b.href = '#profile'; host.insertBefore(b, host.firstChild); }
    var s = G.status(), t = txt(lang());
    b.className = 'ghs ' + (s.error ? 'bad' : s.pending || s.offline ? 'pend' : 'ok');
    b.textContent = s.error ? '!' : s.pending ? '↑' + s.pending : s.offline ? '⌁' : '✓';
    b.setAttribute('aria-label', t.h + ': ' + statusText(t)); b.title = statusText(t);
  }
  function connect() {
    var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
    var c = { owner: v('gh-owner').replace(/^@/, ''), repo: v('gh-repo'), branch: v('gh-branch') || 'main', token: v('gh-token').replace(/\s+/g, '') };   // a pasted token may carry spaces or line breaks
    state.form = { owner: c.owner, repo: c.repo, branch: c.branch };
    var m = /github\.com\/([^/\s]+)\/([^/\s#?]+)/.exec(c.repo); if (m) { c.owner = c.owner || m[1]; c.repo = m[2].replace(/\.git$/, ''); }
    if (!c.owner || !c.repo || !c.token) { state.msg = 'need'; redraw(); return; }
    state.checking = true; state.msg = ''; redraw();
    gh('/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/git/trees/' + encodeURIComponent(c.branch), {}, c).then(function () {
      cfg = c; try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {}
      state.checking = false; state.form = null; state.msg = ''; started = null;
      return openKv().then(function () { badge(); redraw(); return pull(); }).then(uploadLocal).then(flush);
    }, function (e) { state.checking = false; state.msg = e && e.offline ? 'nonet' : why(e); redraw(); });
  }
  function disconnect() {
    cfg = null; try { localStorage.removeItem(KEY); } catch (e) {}
    mem = { data: {}, meta: { data: {}, rec: {} }, queue: [] }; G.priv = null; G.el = null; state.ask = false; state.err = ''; state.offline = false; state.last = null; started = null;
    kvClear().then(function () { badge(); if (window.TSLApp) window.TSLApp.reload(); });
  }
  document.addEventListener('toggle', function (ev) { if (ev.target && ev.target.classList && ev.target.classList.contains('adv')) state.adv = ev.target.open; }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-gh]'); if (!t) return;
    var a = t.dataset.gh;
    if (a === 'connect') connect();
    else if (a === 'paste') { try { navigator.clipboard.readText().then(function (x) { var e = document.getElementById('gh-token'); if (e && x) { e.value = String(x).replace(/\s+/g, ''); e.focus(); } }, function () {}); } catch (e) {} }
    else if (a === 'refresh') { sync(); redraw(); }
    else if (a === 'off') { state.ask = true; redraw(); }
    else if (a === 'cancel') { state.ask = false; redraw(); }
    else if (a === 'off2') disconnect();
  });
  window.ThemisGitHub = G;
})();
