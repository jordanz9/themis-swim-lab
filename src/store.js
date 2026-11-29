/* Themis Swim LAB – storage adapter. One object, window.ThemisStore, used by the whole page and by the
 * questionnaire module (ctx.store).
 *
 *   Store.init()                      -> Promise<Store>   (safe to call more than once)
 *   Store.get(collection, id)         -> Promise<doc | null>
 *   Store.put(collection, id, doc)    -> Promise<void>     replaces the whole document
 *   Store.list(collection)            -> Promise<Array>    each item is {id, doc}: item.doc (alias item.data) is the stored
 *                                                          document; its fields are also copied onto the item itself
 *   Store.remove(collection, id)      -> Promise<void>
 *   Store.watch(collection, cb, err)  -> unsubscribe       cb([{id, data}], {fromCache}) now and after every change
 *   Store.exportAll() / importAll(obj, 'merge'|'replace') / wipe()
 *   Store.backend    where the documents are kept; 'local' = on this device
 *   Store.writable   boolean
 *   Store.durable    'idb' | 'ls' | 'memory' (local backend only: where the bytes really are)
 */
(function () {
  'use strict';
  var KNOWN = ['log', 'day', 'races', 'reports', 'quiz', 'quizroster'];
  var BUILD = window.TSL_BUILD || { target: 'hosted' };
  var Store = { backend: 'pending', writable: false, durable: null, collections: KNOWN };
  var clone = function (x) { return x == null ? x : JSON.parse(JSON.stringify(x)); };
  var initP = null, impl = null;

  function item(id, doc) {  // list() item: doc fields + id; .data = the plain doc
    var o = clone(doc) || {};
    Object.defineProperty(o, 'data', { value: clone(doc) || {}, enumerable: false });
    Object.defineProperty(o, 'doc', { value: o.data, enumerable: false });
    if (!('id' in o)) Object.defineProperty(o, 'id', { value: id, enumerable: true }); else Object.defineProperty(o, '_id', { value: id, enumerable: false });
    return o;
  }


  // ------------------------------------------------------------------ backend B: on-device
  var LSP = 'tsl.db:';
  function nativeCall(plugin, method, opts) {  // Capacitor plugin call without a bundler; rejects when not in the app
    var C = window.Capacitor;
    try {
      if (!C || !C.isNativePlatform || !C.isNativePlatform()) return Promise.reject(new Error('not native'));
      if (C.Plugins && C.Plugins[plugin] && typeof C.Plugins[plugin][method] === 'function') return Promise.resolve(C.Plugins[plugin][method](opts || {}));
      if (typeof C.nativePromise === 'function') return C.nativePromise(plugin, method, opts || {});
    } catch (e) { return Promise.reject(e); }
    return Promise.reject(new Error('no bridge'));
  }
  Store.native = nativeCall;
  Store.isNative = function () { try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } };

  function localImpl() {
    var mem = {}, subs = {}, idb = null, RS = window.ThemisRemoteSync || null;
    function emit(c) { (subs[c] || []).slice().forEach(function (cb) { try { cb(Object.keys(mem[c] || {}).map(function (id) { return { id: id, data: clone(mem[c][id]) }; }), { fromCache: false }); } catch (e) {} }); }
    function tx(mode, fn) {
      return new Promise(function (res, rej) {
        try { var t = idb.transaction('docs', mode), st = t.objectStore('docs'); fn(st); t.oncomplete = function () { res(); }; t.onerror = t.onabort = function () { rej(t.error); }; } catch (e) { rej(e); }
      });
    }
    function persist(c, id, doc) {  // doc === null: delete
      var k = c + '/' + id, p;
      if (Store.durable === 'idb') p = tx('readwrite', function (st) { if (doc === null) st.delete(k); else st.put({ k: k, c: c, id: id, d: doc }); });
      else if (Store.durable === 'ls') p = new Promise(function (res, rej) { try { if (doc === null) localStorage.removeItem(LSP + k); else localStorage.setItem(LSP + k, JSON.stringify(doc)); res(); } catch (e) { rej(e); } });
      else p = Promise.resolve();
      if (Store.isNative()) { (doc === null ? nativeCall('Preferences', 'remove', { key: LSP + k }) : nativeCall('Preferences', 'set', { key: LSP + k, value: JSON.stringify(doc) })).catch(function () {}); }
      return p;
    }
    function setMem(c, id, doc) { if (doc === null) { if (mem[c]) delete mem[c][id]; } else (mem[c] = mem[c] || {})[id] = doc; }
    function write(c, id, doc, fromRemote) {
      c = String(c); id = String(id); doc = doc === null ? null : clone(doc);
      setMem(c, id, doc); emit(c);
      if (!fromRemote && RS && RS.enabled) { try { Promise.resolve(RS.push({ collection: c, id: id, doc: clone(doc), at: (doc && doc.at) || new Date().toISOString() })).catch(function () {}); } catch (e) {} }
      return persist(c, id, doc);
    }
    function openIdb() {
      return new Promise(function (res, rej) {
        var done = false, t = setTimeout(function () { if (!done) { done = true; rej(new Error('idb timeout')); } }, 3000);
        try {
          var rq = indexedDB.open('themis-swim-lab', 1);
          rq.onupgradeneeded = function () { rq.result.createObjectStore('docs', { keyPath: 'k' }); };
          rq.onsuccess = function () { if (done) return; done = true; clearTimeout(t); idb = rq.result; res(); };
          rq.onerror = rq.onblocked = function () { if (done) return; done = true; clearTimeout(t); rej(rq.error || new Error('idb')); };
        } catch (e) { done = true; clearTimeout(t); rej(e); }
      });
    }
    function loadIdb() {
      return new Promise(function (res, rej) {
        try { var rq = idb.transaction('docs', 'readonly').objectStore('docs').getAll(); rq.onsuccess = function () { (rq.result || []).forEach(function (r) { setMem(r.c, r.id, r.d); }); res(); }; rq.onerror = function () { rej(rq.error); }; } catch (e) { rej(e); }
      });
    }
    function loadLs() {
      var probe = LSP + '__probe'; localStorage.setItem(probe, '1'); localStorage.removeItem(probe);
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(LSP) === 0) { var p = k.slice(LSP.length), j = p.indexOf('/'); try { setMem(p.slice(0, j), p.slice(j + 1), JSON.parse(localStorage.getItem(k))); } catch (e) {} } }
    }
    function restoreNative() {  // WebView storage came back empty but the Preferences mirror has data: put it back
      if (!Store.isNative()) return Promise.resolve();
      return nativeCall('Preferences', 'keys', {}).then(function (r) {
        var ks = ((r && r.keys) || []).filter(function (k) { return k.indexOf(LSP) === 0; });
        return Promise.all(ks.map(function (k) {
          var p = k.slice(LSP.length), j = p.indexOf('/'), c = p.slice(0, j), id = p.slice(j + 1);
          if (mem[c] && mem[c][id]) return null;
          return nativeCall('Preferences', 'get', { key: k }).then(function (v) { try { var d = JSON.parse(v.value); setMem(c, id, d); return persist(c, id, d).catch(function () {}); } catch (e) {} });
        }));
      }).catch(function () {});
    }
    var self = {
      start: function () {
        return openIdb().then(loadIdb).then(function () { Store.durable = 'idb'; }, function () {
          try { loadLs(); Store.durable = 'ls'; } catch (e) { Store.durable = 'memory'; }
        }).then(restoreNative).then(function () {
          try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
          if (RS && RS.enabled) { try { Promise.resolve(RS.init({
            apply: function (c, id, doc, at) { var cur = (mem[c] || {})[id]; if (cur && cur.at && at && cur.at >= at) return; write(c, id, doc, true); },
            all: function () { return clone(mem); } })).catch(function () {}); } catch (e) {} }
        });
      },
      get: function (c, id) { return Promise.resolve(clone((mem[c] || {})[id]) || null); },
      put: function (c, id, doc) { return write(c, id, doc || {}); },
      remove: function (c, id) { return write(c, id, null); },
      list: function (c) { return Promise.resolve(Object.keys(mem[c] || {}).map(function (id) { return item(id, mem[c][id]); })); },
      watch: function (c, cb) { (subs[c] = subs[c] || []).push(cb); Promise.resolve().then(function () { emit(c); }); return function () { subs[c] = (subs[c] || []).filter(function (x) { return x !== cb; }); }; },
      cols: function () { return Object.keys(mem); }
    };
    return self;
  }

  // ------------------------------------------------------------------ choose the backend
  Store.init = function () {
    if (initP) return initP;
    initP =Promise.resolve(null).then(function (cl) {
      var L = localImpl(); impl = L;
      return L.start().then(function () { Store.backend = 'local'; Store.writable = true; return Store; });
    });
    return initP;
  };
  var need = function () { return Store.init().then(function () { if (!impl) throw new Error('read-only'); return impl; }); };
  Store.get = function (c, id) { return Store.init().then(function () { return impl ? impl.get(c, id) : null; }); };
  Store.list = function (c) { return Store.init().then(function () { return impl ? impl.list(c) : []; }); };
  Store.put = function (c, id, doc) { return need().then(function (i) { return i.put(c, id, doc); }); };
  Store.remove = function (c, id) { return need().then(function (i) { return i.remove(c, id); }); };
  Store.watch = function (c, cb, err) {
    var off = null, dead = false;
    Store.init().then(function () { if (dead) return; if (!impl) { cb([], { fromCache: false }); return; } off = impl.watch(c, cb, err); });
    return function () { dead = true; if (off) off(); };
  };

  // ------------------------------------------------------------------ export / import / wipe
  Store.exportAll = function () {
    return Store.init().then(function () {
      var cols = impl && impl.cols ? impl.cols().concat(KNOWN).filter(function (c, i, a) { return a.indexOf(c) === i; }) : KNOWN, out = {};
      cols = cols.filter(function (c) { return c !== 'settings'; });   // the coach PIN and device flags never leave the store
      return Promise.all(cols.map(function (c) { return Store.list(c).then(function (l) { if (l.length) { out[c] = {}; l.forEach(function (x) { out[c][x._id || x.id] = x.data; }); } }, function () {}); }))
        .then(function () { return { app: 'themis-swim-lab', format: 1, exported: new Date().toISOString(), source: Store.backend, data: out }; });
    });
  };
  Store.importAll = function (obj, mode) {
    if (!obj || obj.app !== 'themis-swim-lab' || !obj.data || typeof obj.data !== 'object') return Promise.reject(new Error('format'));
    var n = 0, jobs = [];
    return (mode === 'replace' ? Store.wipe() : Promise.resolve()).then(function () {
      Object.keys(obj.data).forEach(function (c) {
        var docs = obj.data[c]; if (!docs || typeof docs !== 'object' || c === 'settings' || !/^[A-Za-z0-9_-]{1,40}$/.test(c)) return;
        Object.keys(docs).forEach(function (id) {
          var d = docs[id]; if (!d || typeof d !== 'object') return;
          jobs.push(Store.get(c, id).then(function (cur) {
            if (mode !== 'replace' && cur && cur.at && (!d.at || cur.at >= d.at)) return;   // merge: the newer entry stays
            n++; return Store.put(c, id, d);
          }));
        });
      });
      return Promise.all(jobs);
    }).then(function () { return n; });
  };
  Store.wipe = function () {
    return Store.init().then(function () {
      var cols = impl && impl.cols ? impl.cols().concat(KNOWN) : KNOWN;
      cols = cols.filter(function (c) { return c !== 'settings'; });
      return Promise.all(cols.map(function (c) { return Store.list(c).then(function (l) { return Promise.all(l.map(function (x) { return Store.remove(c, x._id || x.id); })); }); }));
    });
  };

  window.ThemisStore = Store;
})();
