/* Themis Swim LAB – the page logic (plan, set swaps, logging, charts, reports, library, role switch, profile).
 * Storage goes through window.ThemisStore (store.js).
 * Assembled into both targets by ../build_site.py – edit here, never in the built index.html. */
(function () {
'use strict';
// ---------------------------------------------------------------- i18n
var S = {
 en: { day: 'Day', ath: 'Athletes', rep: 'Reports', lib: 'Library', today: 'Today', rest: 'Rest day.', nosess: 'No session on this day.',
  gAM: 'STROKE GROUP', gAX: 'DISTANCE GROUP', all: 'ALL TOGETHER', zones: 'zones', min: 'min',
  altbtn: 'Alternative sets from the library', hide: 'Close', use: 'Use this one', planset: 'Set of the plan', chosen: "Coach's choice", back: 'Back to the plan', loadalt: 'Loading…',
  record: 'RECORD', att: 'Attendance', yes: 'Present', part: 'Half', no: 'Absent', times: 'Times (space between, e.g. 34.8 35.1 1:12.4)', rpe: 'How hard it was (RPE 0-10)', feel: 'How the athlete felt (1 very bad – 5 excellent)', notes: 'Note on the athlete', nokey: 'No timed set in this session. Enter RPE and feeling.',
  extra: 'Any other time worth keeping (e.g. "100 breast 1:14.2")',
  cond: 'CONDITIONS', wx: 'Weather', sun: 'sun', cloud: 'cloudy', rain: 'rain', wind: 'wind', cold: 'cold', hot: 'heat', air: 'Air °C', water: 'Water °C', hit: 'Conditions affected performance', dnote: 'Note (pool, lanes, anything else)', trains_with: 'Trains with',
  saved: 'Saved', saving: 'Saving…', nosave: 'Not saved – you do not have write access to this page.', slow: 'Recorded data has not arrived yet – recent entries may be missing.',
  n: 'n', avg: 'avg', best: 'best', card: 'Card', born: 'born', pbs: 'Personal bests (50 m)', goals: 'Season goals', next: 'Next meet', indays: 'in {n} days',
  logged: 'Sessions logged', rpe28: 'RPE (28 days)', feel28: 'Feeling (28 days)', km: 'km', kmdone: 'metres swum',
  keyc: 'Times on the key sets', keyh: 'Average time per day for the same set. Lower = faster. Hollow dots are days when conditions affected performance.', pick: 'Set', nokeys: 'No times recorded yet. Open "Day", type the times in the RECORD box and the chart appears here.',
  rpec: 'RPE and feeling per session', loadc: 'Weekly load (RPE × minutes)', nolog: 'Nothing logged yet.', allent: 'All recorded times', date: 'Date', set: 'Set', raw: 'Times', wxs: 'Conditions',
  races: 'Races', ev: 'Event', meet: 'Meet', time: 'Time', add: 'Add', del: 'Delete', sure: 'Sure?', vsgoal: 'vs goal', vspb: 'vs PB', noraces: 'No races entered. Add the time after each race.', goal: 'goal', pb: 'PB',
  week: 'Week', month: 'Month', prev: 'Prev', nxt: 'Next', planned: 'Planned', sessions: 'sessions', load: 'Load', mono: 'Monotony', wxdays: 'Days with bad conditions',
  obs: 'What the numbers show', 
  keyt: 'Key sets of the period', vsprev: 'vs last time', first: 'first time',
  libh: 'Every set of the plan', search: 'Search (e.g. 800, threshold, kick)', used: 'times in the plan', nextuse: 'next', example: 'Example',
  i_none: 'Nothing was logged in this period – no data, no conclusion.', i_cov: '{a} of {b} sessions were logged.', i_covlow: 'Many sessions are missing: conclusions are weak.',
  i_rpehi: 'Average RPE {v}: a very heavy period. Put one clean white/pink day before the next hard set.', i_rpelo: 'Average RPE {v}: an easy period. Unless it is a taper, there is room to tighten the targets.',
  i_feello: 'Average feeling {v}/5: low. Ask about sleep, school, pain and keep the hard sets shorter for 2-3 days.', i_feelok: 'Average feeling {v}/5: good.',
  i_mono: 'Monotony {v}: every day carries the same load. Make the easy days really easy.', i_loadup: 'Load rose {v}% on the previous period: more than +30% raises the risk of injury or illness.', i_loaddn: 'Load fell {v}% on the previous period.',
  i_wx: '{n} sessions were swum in conditions that affected performance: do not judge the times of those days.', i_fast: '{t}: {d} s faster than last time ({p}).', i_slow: '{t}: {d} s slower than last time ({p}).', i_slowwx: ' Conditions affected that day.', i_slowtired: ' Together with a low feeling this points to fatigue, not lost form.',
  i_meet: '{m} in {n} days: from here freshness counts, not volume.', i_abs: '{n} absences in the period.' }
};
var EL = window.TSL_EL || null;   // the Greek locale (i18n-el.json): bundled by the build, or loaded with the private data
S.el = EL ? EL.S : {};
Object.assign(S.en, { quiz: 'Meet-weekend questionnaire', quizM: 'Questionnaire', quizS: 'Quiz', prof: 'Profile', libS: 'Sets', my: 'My results', myS: 'Results', coach: 'Coach', grp: 'GROUP', phase: 'Phase',
  who_q: 'Who is using the app?', who_p: 'Pick once; change it any time under "Profile".', coachbtn: 'I am the coach', coachsub: 'All athletes, logging, reports, set library', coachini: 'T', athbtn: 'I am an athlete', pickname: 'pick your name', athsub: "Today's session, the questionnaire, my results",
  gatenote: 'This only changes what you see. It is not a password and does not protect data.',
  s_dist: 'Distance', s_time: 'Time', s_target: 'Target', s_equip: 'Equipment', v_sets: 'Sets', v_stats: 'Stats', tg_lab: 'Targets', note_i: 'note', so2_lab: 'M·AM', more: 'more', less: 'less', gap_lab: 'rest', p_pin_opt: 'Coach PIN (optional)', pin_plain: 'Optional lock: when you hand the phone to a swimmer in athlete view, the PIN is needed to return to the coach view.', demo_line: 'Demo plan — connect your data', demo_btn: 'Connect', hard_set: 'hard set', easy_set: 'easy set', sw_rng: 'outside the volume range of the group', sw_tot: 'Session total with this swap', sw_warn: 'not a multiple of 100 m (50 m pool)', rec_open: 'open', rec_none: 'nothing recorded', rec_times: 'times', st_h: 'Stats', st_zone: 'By zone', st_stroke: 'By stroke', st_kind: 'By type', st_note: 'Computed from the set lines, with the coach\'s swaps applied.', st_nz: 'No zone', st_un: 'Not read', st_ns: 'Not stated', st_mixed: 'Combined', st_free: 'Free', st_back: 'Back', st_breast: 'Breast', st_fly: 'Fly', st_im: 'IM', st_ch: 'Choice', st_swim: 'Swim', st_kick: 'Kick', st_pull: 'Pull', st_drill: 'Drill', zW: 'White', zP: 'Pink', zR: 'Red', zB: 'Blue', zV: 'Purple', zG: 'Green', s_timed: 'We time', s_main: 'Main set', s_noeq: 'Just the basics: cap and goggles.',
  eq_fins: 'Fins', eq_snorkel: 'Snorkel', eq_paddles: 'Paddles', eq_pull: 'Pull-buoy', eq_board: 'Kickboard', eq_band: 'Knee band', eq_dryband: 'Band', eq_cord: 'Cord', eq_chute: 'Parachute', eq_suit: 'Racing suit',
  p_role: 'Who is using the app', p_lang: 'Language', p_data: 'My data', where_loc: 'Entries stay on this device only and are not uploaded anywhere. To send them to the coach or move them to another device, export them.', where_mem: 'This browser does not allow storage: entries will be lost when the page closes. Export before you close it.', where_none: 'Read only: there is no write access to the database of this page.',
  exp: 'Export', exph: 'Makes a copy of every entry as text. Send it any way you like, or keep it as a backup.', mkexp: 'Create a copy', copy: 'Copy', copied: 'Copied.', copyfail: 'Copying was not allowed: the text is selected, copy it by hand.', share: 'Send…', nodata: 'Nothing has been recorded yet.', nrec: '{n} entries',
  imp: 'Import', imph: 'Paste the text of a copy here, or choose its file.', impfile: 'Copy file', impmerge: 'Merge (the newer entry stays)', imprepl: 'Replace everything', impok: 'Imported: {n} entries.', imperr: 'This text is not a Themis Swim LAB copy.',
  wipe: 'Delete every entry from this device', wipeq: 'Sure? This cannot be undone.', wiped: 'The entries were deleted.', about: 'About', ver: 'Version', planrange: 'Plan', storage: 'Storage', st_idb: 'on this device (IndexedDB)', st_ls: 'on this device (localStorage)', st_mem: 'temporary memory', st_none: 'read only',
  privline: 'No ads, no tracking, no account.', 
  quizwait: 'The meet-weekend questionnaire is being prepared and will appear here.', quizerr: 'The questionnaire did not open. Close the app and open it again.' });
var DAYS = { el: EL ? EL.DAYS : [], en: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] };
var DSH = { el: EL ? EL.DSH : [], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] };
var DL = { el: EL ? EL.DL : [], en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] };
var DAYCOL = ['#1F4E78', '#C55A11', '#2E7D32', '#6A1B9A', '#B71C1C', '#00838F', '#616161'];
var BLK = { WU: '#1976D2', WD: '#607D8B' }, SETC = ['#B7791F', '#2F8F46', '#C2185B', '#5E35B1', '#00838F', '#8D6E63'];
// Personal details (names, years of birth, best times, goals, the club line) are NOT in this file. A private build injects
// window.TSL_PRIVATE = { subtitle, coachLine, names: {el: {id: name}, en: {...}}, profiles: {id: {...}} };
// the public web app gets the same object as roster.json from the connected private data repository.
var PRIV = window.TSL_PRIVATE || {};
function priv() { var g = window.ThemisGitHub && window.ThemisGitHub.priv; return g || PRIV; }
// ---------------------------------------------------------------- state
var BUILD = window.TSL_BUILD || { version: 'dev' }, Store = window.ThemisStore;
var st = { more: false, sv: {}, openRec: {}, altTab: {}, nbq: '', nbg: '', mn: '', lg: 'el', view: 'day', role: 'coach', me: null, cp: null, pn: 0, ea: 0, pin: null, date: null, who: 'AM', per: 'week', perKey: null, fam: {}, rev: {}, q: '', openAlt: {}, delAsk: null };
var PLAN = {}, ALT = {}, IDX = {}, ATHS = {}, db = false,   // db: true once the store is writable
    sample = null, ready = false, slow = false, saveMsg = '', saveErr = false, dirty = false;
var LOG = {}, DAY = {}, RACE = {}, REP = {};
try { var p = JSON.parse(localStorage.getItem('tsl') || '{}'); if (p.lg === 'el' || p.lg === 'en') st.lg = p.lg; if (p.lgx) { st.lgx = 1; st.want = st.lg; } if (p.who) st.who = p.who; if (p.ea) st.ea = 1; if (p.cp) st.cp = String(p.cp); if (p.pn) { st.pn = 1; if (!p.cp && p.role !== 'athlete') st.pin = { target: 'coach' }; }   // the app opens as the coach; a PIN is asked only where one was switched on
  if (p.role === 'athlete' && p.me) { st.role = 'athlete'; st.me = String(p.me); st.mn = String(p.mn || ''); st.who = st.me; st.ea = 1; } } catch (e) {}
if (!EL) st.lg = 'en';   // without the Greek locale (public web app before a data connection) the app is English only
function persist() { try { localStorage.setItem('tsl', JSON.stringify({ lg: st.want || st.lg, lgx: st.lgx || 0, who: st.who, role: st.role, me: st.me, mn: st.mn, cp: st.cp, pn: st.pn, ea: st.ea })); } catch (e) {} }
Object.assign(S.en, { pin_wait: 'Checking…', pin_set_h: 'Set the coach PIN', pin_set_p: 'Choose 4 to 6 digits and type them twice. It is asked for every time someone opens the coach view.', pin_enter_h: 'Coach PIN', pin_enter_p: 'Type the PIN to open the coach view.', pin_enter_ath: "Changing the athlete on this device needs the coach's PIN.",
  pin_1: 'PIN (4–6 digits)', pin_2: 'The same PIN again', pin_ok: 'Continue', pin_back: 'Back', pin_fmt: 'The PIN has 4 to 6 digits.', pin_nomatch: 'The two PINs are not the same.', pin_bad: 'Wrong PIN.', pin_lock: 'Too many wrong tries. Wait a minute.', pin_exists: 'A PIN already exists. Type it.',
  pin_ask_h: 'Ask your coach', pin_ask: 'An athlete has been chosen on this device and no coach PIN was ever set here, so the coach view cannot be opened from it.',
  pin_note: 'The PIN keeps curious eyes out; it is not real security: nothing is encrypted and anyone who knows computers can get round it.',
  pin_forgot: 'Forgot the PIN?', pin_forgot_app: "In the app: clear the app's storage in the phone settings, or uninstall and reinstall it. The entries on the device are lost too, so use Export regularly.",
  p_pin: 'Coach PIN', pin_change: 'Change PIN', pin_none: 'No PIN is set (saving is not available).', ownexp: 'As an athlete you export only your own entries.', lockdata: 'Import and delete are done by the coach only.', dateh: 'Date',
  who_p: 'Pick who you are. The coach view opens with a PIN.', gatenote: 'An athlete sees only their own entries. The coach PIN is a deterrent, not real security.' });
Object.assign(S.en, { nb_tab: "From Themis's notebook", lib_tab: 'Library', nb_note: 'As written in the notebook – not re-timed for this session.', nb_q: 'Search the notebook', nb_all: 'All groups', nb_nom: 'metres not noted', nb_none: 'No set found.', nb_more: 'Showing {n} of {t} – type something in the search.', nb_mark: '+ notebook set', nb_load: 'Loading the notebook…', nb_match: 'matches', swapbtn: 'Swap this set',
  roster_h: 'Rest of the squad (questionnaire only)', rostersub: 'The meet-weekend questionnaire' });
Object.assign(S.en, { p_role: 'View', coachbtn: 'Coach view', coachsub: 'All athletes, logging, reports, set library', athbtn: "Show an athlete's view", pickname: 'when you hand the phone to a swimmer', athsub: "The day's session and their own results",
  gatenote: "The athlete view shows only that athlete's entries. Come back to the coach view from here.", pin_on: 'Switch PIN on', pin_off: 'Switch PIN off', pin_enter_off: 'Type the PIN to switch it off.',
  pin_none: 'Optional. Without a PIN the app opens straight into the plan. With a PIN, going back from an athlete view to the coach view asks for it.', pin_set_p: 'Choose 4 to 6 digits and type them twice. It will be asked for to open the coach view.' });
// Who trains is read from the plan, so groups / athletes added by the generator appear without touching this file.
// A GROUP is the unit the plan is written for (keys of session.ath, of set-group "w", of sec.whos); an ATHLETE is a person
// who logs. plan.groups = {groupId: {name, group, members: [athleteId…]}}. 
function scanAth(j, lg) {
  var R = { grps: [], people: [], gof: {}, mem: {}, names: {}, glab: {}, meta: {}, gname: {}, sur: {}, guest: [], full: {} };
  var addG = function (g) { g = String(g); if (R.grps.indexOf(g) < 0) { R.grps.push(g); R.mem[g] = []; } return g; };
  var addP = function (pid, g) { pid = String(pid); if (R.people.indexOf(pid) < 0) { R.people.push(pid); R.gof[pid] = g; R.mem[g].push(pid); } };
  var G = j.groups;
  if (G && typeof G === 'object') Object.keys(G).forEach(function (g) {
    var x = G[g] || {}, ms = Array.isArray(x.members) && x.members.length ? x.members.map(String) : [g]; addG(g);
    if (x.name) { R.names[g] = String(x.name); R.gname[g] = String(x.name); } if (x.group) R.glab[g] = String(x.group); var full = x.member_names || {};
    var parts = x.name ? String(x.name).split(/\s+\+\s+/) : [];
    ms.forEach(function (pid, i) { addP(pid, g); var nm = x.names && (Array.isArray(x.names) ? x.names[i] : x.names[pid]); if (!nm && ms.length === 1) nm = x.name; if (!nm && parts.length === ms.length) nm = parts[i]; if (nm) R.names[pid] = String(nm); var fn = full[pid] ? String(full[pid]).trim() : ''; R.sur[pid] = fn ? (/\(/.test(fn) ? fn : fn.split(/\s+/).pop()) : (nm ? String(nm) : pid); });
  });
  (j.days || []).forEach(function (d) { (d.ss || []).forEach(function (s) { Object.keys(s.ath || {}).forEach(function (g) { if (R.grps.indexOf(g) < 0) { addG(g); var ms = s.ath[g] && Array.isArray(s.ath[g].members) && s.ath[g].members.length ? s.ath[g].members : [g]; ms.forEach(function (pid) { addP(pid, g); }); } }); }); });
  var a = j.athletes;   // optional per-athlete details: [{id, name, born, ev, events, pb, goal, gtxt}] or {id: {...}}
  var am = function (id, m) { id = String(id); if (m && typeof m === 'object') { R.meta[id] = m; if (m.name) R.names[id] = String(m.name); } };
  if (Array.isArray(a)) a.forEach(function (x) { if (x && (x.id || x.w)) am(x.id || x.w, x); }); else if (a && typeof a === 'object') Object.keys(a).forEach(function (k) { am(k, typeof a[k] === 'string' ? { name: a[k] } : a[k]); });
  if (!R.grps.length) { ['AM', 'AX'].forEach(function (g) { addG(g); addP(g, g); }); }
  // roster entries [{id, name, full, group, profile}] from the plan file (j.roster) or the private details: a swimmer who logs but is not written into the plan.
  // She trains with one of the plan's groups (entry.group, changeable in Athletes); a further swimmer needs only a further entry.
  var tx = function (v) { return v == null ? '' : (typeof v === 'object' ? String(v[lg] || v.en || v.el || '') : String(v)); };
  (Array.isArray(j.roster) ? j.roster : []).concat(Array.isArray(priv().roster) ? priv().roster : []).forEach(function (x) {
    if (!x || x.id == null) return; var id = String(x.id); if (R.people.indexOf(id) >= 0 || R.grps.indexOf(id) >= 0) return;
    R.people.push(id); R.guest.push(id); R.gof[id] = R.grps.indexOf(String(x.group)) >= 0 ? String(x.group) : R.grps[0];
    R.names[id] = tx(x.name) || id; R.sur[id] = R.names[id]; R.full[id] = tx(x.full) || R.names[id]; if (x.profile && typeof x.profile === 'object') R.meta[id] = x.profile;
  });
  return R;
}
var NOATH = { grps: ['AM', 'AX'], people: ['AM', 'AX'], gof: {}, mem: {}, names: {}, glab: {}, meta: {}, gname: {}, sur: {}, guest: [], full: {} };
function AT() { return ATHS[st.lg] || NOATH; }
function WHO() { return AT().people; }                         // athletes (people who log)
function GRPS() { return AT().grps; }                          // training groups of the plan
function ROST() { return (DAY.roster && DAY.roster.groups) || {}; }   // the coach's choice of group for roster swimmers (document day/roster)
function G(w) { var a = AT(), o = a.guest.indexOf(w) >= 0 ? ROST()[w] : null; return o && a.grps.indexOf(o) >= 0 ? o : (a.gof[w] || w); }   // group of an athlete
function REC(g) { var a = AT(); return MEM(g).concat(a.guest.filter(function (p) { return G(p) === g; })); }   // everybody who logs with a group: its members + roster swimmers training with it
function MEM(g) { return AT().mem[g] || [g]; }                 // athletes of a group
function GN(g) { var a = AT(); return MEM(g).length > 1 ? (a.glab[g] || a.gname[g] || T(g)) : T(g); }   // a GROUP as named on tabs, pills and the summary: its title when it has several swimmers
function GL(g) { var a = AT(), ms = MEM(g); return ms.length > 1 ? (a.glab[g] || S[st.lg].grp) + ': ' + ms.map(function (p) { return a.sur[p] || T(p); }).join(' · ') : T('g' + g) + ' – ' + T(g); }   // long form: title + the swimmers
function ameta(w) { return AT().meta[w] || {}; }
function inMeet(m, w) { return m.who.indexOf(w) >= 0 || m.who.indexOf(G(w)) >= 0; }
function upper(x) { return String(x).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function dyn(k) {  // labels that are not in the dictionary: names of athletes / groups and group titles carried by the plan
  var a = AT(); if (a.names[k]) return a.names[k];
  if (k.charAt(0) === 'g') { var id = k.slice(1), g = a.glab[id] != null || a.grps.indexOf(id) >= 0 ? id : (a.gof[id] || null); if (g) return upper(a.glab[g] || S[st.lg].grp); }
  return k;
}
var DEF_EVENTS = ['50 FR', '100 FR', '200 FR', '400 FR', '800 FR', '1500 FR', '50 BK', '100 BK', '200 BK', '50 BR', '100 BR', '200 BR', '50 FL', '100 FL', '200 FL', '200 IM', '400 IM'];
function prof(w) {  // the athlete card: plan metadata first, the built-in profile second, safe empties last
  var m = ameta(w), p = (priv().profiles || {})[w] || {}, tx = function (v, lg) { return v == null ? '' : (typeof v === 'object' ? String(v[lg] || v.en || v.el || '') : String(v)); };
  var ev = m.ev || m.specialty || p.ev, gt = m.gtxt || m.goals || p.gtxt;
  return { born: m.born || p.born || null, ev: tx(ev, st.lg), evEn: tx(ev, 'en'), events: (Array.isArray(m.events) && m.events.length ? m.events : p.events) || DEF_EVENTS, pb: m.pb || p.pb || {}, goal: m.goal || p.goal || {}, gtxt: tx(gt, st.lg), gtxtEn: tx(gt, 'en') };
}
var NOA = { m: null, dur: null, extra: '' };
function A(s, g) { return (s.ath && s.ath[g]) || NOA; }             // the plan's entry of a GROUP in a session
function VW() { return st.role === 'athlete' ? [G(st.me)] : GRPS(); }   // groups shown on the day sheet
function vis(sec, g) { return st.role !== 'athlete' || targets(sec, g).indexOf(G(st.me)) >= 0; }
function nfmt(m) { return m.toLocaleString(st.lg === 'el' ? 'el-GR' : 'en-US'); }
function rosterName(k) { var p = priv(), r = (p.roster && p.roster[st.lg]) || null; return r && r[k] != null ? r[k] : null; }   // real display names live only in the private data
function T(k, o) { var s = rosterName(k); if (s == null) s = AT().names[k] != null ? AT().names[k] : S[st.lg][k]; if (s == null && priv().names && priv().names[st.lg]) s = priv().names[st.lg][k]; if (s == null) s = dyn(k); if (o) for (var a in o) s = s.replace('{' + a + '}', o[a]); return s; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function pd(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return iso(d); }
function wdi(s) { return (pd(s).getDay() + 6) % 7; }
function mon(s) { return addD(s, -wdi(s)); }
function dm(s) { var a = s.split('-'); return a[2] + '/' + a[1]; }
function dmy(s) { var a = s.split('-'); return a[2] + '/' + a[1] + '/' + a[0]; }
function fmtT(x) { if (x == null || isNaN(x)) return '–'; var m = Math.floor(x / 60), s = x - m * 60; return m ? m + ':' + (s < 10 ? '0' : '') + s.toFixed(2) : s.toFixed(2); }
function fmt1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
function parseTimes(raw) {
  var out = []; String(raw || '').split(/[\s;]+/).forEach(function (tok) {
    tok = tok.replace(/,/g, '.').replace(/[″"']+$/, ''); if (!tok) return;
    var m = tok.match(/^(\d{1,2})[:.](\d{2})\.(\d{1,2})$/) || tok.match(/^(\d{1,2}):(\d{2})()$/);
    if (m) { out.push(+m[1] * 60 + +m[2] + (m[3] ? +('0.' + m[3]) : 0)); return; }
    if (/^\d{1,3}(\.\d{1,2})?$/.test(tok)) out.push(+tok);
  }); return out;
}
function stats(raw) { var t = parseTimes(raw); if (!t.length) return null; var s = 0, b = Infinity; t.forEach(function (x) { s += x; if (x < b) b = x; }); return { n: t.length, avg: s / t.length, best: b }; }
function plan() { return PLAN[st.lg]; }
function dayOf(d) { return IDX[st.lg][d]; }
function logId(d, s, w) { return d + '_' + s + '_' + w; }
function getLog(d, s, w) { return LOG[logId(d, s, w)] || {}; }

// ---------------------------------------------------------------- storage
var use = function () { return Promise.resolve(null); };
var timers = {}, chain = {}, pending = 0;
function setSave(msg, err) { saveMsg = msg; saveErr = !!err; var e = document.getElementById('save'); if (e) { e.textContent = msg; e.className = 'save' + (err ? ' err' : ''); } }
function save(col, id, data) {
  if (!db) return;
  var k = col + '/' + id; clearTimeout(timers[k]); setSave(T('saving'));
  timers[k] = setTimeout(function () {
    var body = JSON.parse(JSON.stringify(data)); body.at = new Date().toISOString(); pending++;
    chain[k] = (chain[k] || Promise.resolve()).then(function () { return Store.put(col, id, body); })
      .then(function () { pending--; if (!pending) setSave(T('saved') + ' ✓'); }, function (e) { pending--; setSave(T('nosave'), true); });
  }, 700);
}
function sub(col, store) {
  Store.watch(col, function (docs, meta) {
    docs.forEach(function (d) { if (!timers[col + '/' + d.id] || !pendingKey(col + '/' + d.id)) store[d.id] = d.data || {}; });
    Object.keys(store).forEach(function (id) { if (!docs.some(function (d) { return d.id === id; }) && !pendingKey(col + '/' + id)) delete store[id]; });
    if (!meta || !meta.fromCache) { ready = true; slow = false; }
    softRender();
  }, function () { ready = true; softRender(); });
}
var editing = {};
function pendingKey(k) { return !!editing[k]; }
function touch(col, id, data) { var k = col + '/' + id; editing[k] = true; clearTimeout(editing['t' + k]); editing['t' + k] = setTimeout(function () { editing[k] = false; }, 4000); save(col, id, data); }
function softRender() { var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && document.getElementById('app').contains(a)) { dirty = true; return; } render(); }

// ---------------------------------------------------------------- set rendering
// ---------------------------------------------------------------- the coach's own notebook sets (notebook-sets.json, optional)
var NB = null, nbLoading = false;
function demoShift(name, j) {   // bundled demo data (BUILD.demo = its Monday): moved so that it is always the current week
  if (!BUILD.demo || !j) return j;
  var off = Math.round((pd(mon(iso(new Date()))) - pd(BUILD.demo)) / 864e5), sh = function (x) { return typeof x === 'string' && /^\d{4}-\d\d-\d\d/.test(x) ? addD(x.slice(0, 10), off) + x.slice(10) : x; };
  if (/^plan-/.test(name)) { j.days.forEach(function (d) { d.d = sh(d.d); }); (j.meets || []).forEach(function (m) { m.a = sh(m.a); m.b = sh(m.b); }); (j.phases || []).forEach(function (p) { p.a = sh(p.a); }); j.freeze = sh(j.freeze); return j; }
  if (name === 'alt-index.json') return j.map(sh);
  if (/^alt-/.test(name)) { var o = {}; Object.keys(j).forEach(function (k) { o[sh(k)] = j[k]; }); return o; }
  return j;
}
function getJson(name) { var g = window.ThemisGitHub; return (g && g.connected() ? g.data(name) : Promise.resolve(null)).then(function (j) { return j != null ? j : fetch(name).then(function (r) { return r.json(); }).then(function (d) { return demoShift(name, d); }); }); }
function nbHas() { return !!BUILD.notebook; }
function loadNb() { if (NB || nbLoading || !nbHas()) return; nbLoading = true; getJson('notebook-sets.json').then(function (j) { NB = (j && j.sets) || []; nbLoading = false; render(); }, function () { NB = []; nbLoading = false; render(); }); }
function nbKind(h) { h = String(h || '').toLowerCase(); return RX().nbwd.test(h) ? 'WD' : RX().nbwu.test(h) ? 'WU' : 'S'; }
function nbTitle(x) { return (st.lg === 'el' ? x.tl || x.te : x.te || x.tl) || x.id; }
function nbRows(x) {  // notebook lines -> the row format of the plan ("» " note, "· " breakdown, { } = one group)
  var ls = (st.lg === 'el' ? x.ll : (x.le && x.le.length ? x.le : x.ll)) || [], dep = 0, out = [];
  ls.forEach(function (l) { l = String(l).trim(); if (!l) return; if (l.charAt(0) === '{') { dep = 1; l = l.slice(1).trim(); if (!l) return; } if (l.charAt(0) === '}') { if (l.length > 1) out.push(['L', 1, l, '', '', '']); dep = 0; return; }
    if (l.indexOf('» ') === 0) out.push(['N', dep, l.slice(2)]); else if (l.indexOf('· ') === 0) out.push(['L', dep + 1, l.slice(2), '', '', '']); else out.push(['L', dep, l, '', '', '']); });
  return out;
}
function nbHtml(id, b) {
  if (!NB) return '<div class="calc">' + T('nb_load') + '</div>';
  var want = b.k === 'WU' || b.k === 'WD' ? b.k : 'S', q = (st.nbq || '').toLowerCase().trim(), grp = st.nbg || '', groups = [];
  NB.forEach(function (x) { if (x.g && groups.indexOf(x.g) < 0) groups.push(x.g); });
  var list = NB.filter(function (x) { if (grp && x.g !== grp) return false; if (!q) return true; return [x.tl, x.te, x.g, x.w, x.d].concat(x.ll || [], x.le || []).join(' ').toLowerCase().indexOf(q) >= 0; });
  list = list.map(function (x, i) { return [nbKind(x.k) === want ? 0 : 1, i, x]; }).sort(function (a, c) { return a[0] - c[0] || a[1] - c[1]; });
  var h = '<div class="row nbf"><input type="text" id="nbq" autocomplete="off" placeholder="' + esc(T('nb_q')) + '" aria-label="' + esc(T('nb_q')) + '" value="' + esc(st.nbq || '') + '"><select id="nbg" aria-label="' + esc(T('nb_all')) + '"><option value="">' + T('nb_all') + '</option>' + groups.map(function (g) { return '<option' + (g === grp ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select></div>';
  h += '<div class="note">' + T('nb_note') + '</div>';
  if (!list.length) return h + '<div class="calc">' + T('nb_none') + '</div>';
  list.slice(0, 30).forEach(function (r) { var x = r[2];
    h += '<div class="alt nb"><div class="alt-h"><span>' + esc(nbTitle(x)) + ' · ' + (x.m != null ? nfmt(x.m) + ' m' : '<i>' + T('nb_nom') + '</i>') + '</span>' + (r[0] === 0 ? '<span class="tag">' + T('nb_match') + '</span>' : '') + '<button class="btn sm pri" data-act="swapnb" data-id="' + id + '" data-nb="' + esc(x.id) + '"' + (db ? '' : ' disabled') + '>' + T('use') + '</button></div>';
    h += '<div class="calc">' + [x.d ? dmy(x.d) : '', x.g, x.w, (x.eq || []).join(', ')].filter(Boolean).map(esc).join(' · ') + '</div>' + rowsHtml(nbRows(x)) + '</div>'; });
  if (list.length > 30) h += '<div class="calc">' + T('nb_more', { n: 30, t: list.length }) + '</div>';
  return h;
}
function NM(w) { return WHO().indexOf(w) >= 0 ? T(w) : (w === st.me && st.mn) || w; }
function planAth() { return st.role !== 'athlete' || WHO().indexOf(st.me) >= 0; }   // false: a squad member without a training plan (questionnaire only)
function so2Html(v) {   // second send-off of a line for the two younger distance swimmers: a string, or {athlete id: send-off}
  if (v == null || v === '') return '';
  if (typeof v !== 'object') return '<span class="chip s2">' + T('so2_lab') + ' @' + esc(v) + '</span>';
  var ids = Object.keys(v).filter(function (k) { return v[k] != null && v[k] !== ''; }); if (!ids.length) return '';
  if (ids.every(function (k) { return String(v[k]) === String(v[ids[0]]); })) return '<span class="chip s2">' + T('so2_lab') + ' @' + esc(v[ids[0]]) + '</span>';
  return ids.map(function (k) { return '<span class="chip s2" title="' + esc(NM(k)) + '">' + esc(String(NM(k)).split(/\s+/).map(function (x) { return x.charAt(0); }).join('')) + ' @' + esc(v[k]) + '</span>'; }).join('');   // initials
}
function rowsHtml(rows, tg, so2, em) {   // tg: {row index: {athlete id: target time}}; so2: {row index: second send-off}; em: the day sheet (reps x distance bold, notes behind an "i")
  return '<table class="set' + (em ? ' em' : '') + '">' + rows.map(function (r, ri) {
    var pad = 'style="padding-left:' + (r[1] * 16) + 'px"';
    if (r[0] === 'R') return '<tr class="R"><td colspan="3" ' + pad + '>' + esc(r[2]) + '</td></tr>';
    if (r[0] === 'N') return '<tr class="N"><td colspan="3" ' + pad + '>' + (em ? '<details class="nt"><summary aria-label="' + T('note_i') + '"></summary>» ' + esc(r[2]) + '</details>' : '» ' + esc(r[2])) + '</td></tr>';
    var t = tg && tg[ri], txt = r[2], extra = '';
    if (t && typeof t === 'object') {
      var ids = Object.keys(t).filter(function (k) { return t[k] != null && t[k] !== ''; });
      if (ids.length) {
        txt = txt.replace(/\s*\[([^\]]*)\]/g, function (m, inner) {
          if (!ids.every(function (k) { return inner.indexOf(String(t[k])) >= 0; })) return m;
          var first = inner.split(/\s*·\s*/)[0], c = first.lastIndexOf(', '), keep = c >= 0 ? first.slice(0, c) : (RX().lead.exec(first) || ['', ''])[1];   // what the bracket says besides the names and times ("hold", "pace = 400 pace")
          keep = keep.trim(); return keep ? ' [' + keep + ']' : '';
        });
        extra = '<tr class="TG"><td colspan="3" ' + pad + '><span class="tgs" aria-label="' + T('tg_lab') + '">' + ids.map(function (k) { return '<span class="tgc' + (st.role === 'athlete' && k === st.me ? ' me' : '') + '"><i>' + esc(NM(k)) + '</i><b>' + esc(t[k]) + '</b></span>'; }).join('') + '</span></td></tr>';
      }
    }
    var cell = esc(txt), lead = em && r[0] === 'L' ? /^(\s*\d+\s*[x×]\s*\d[\d.,]*|\s*\d[\d.,]*)([\s\S]*)$/.exec(txt) : null;
    if (lead) cell = '<b class="rd">' + esc(lead[1]) + '</b>' + esc(lead[2]);
    return '<tr><td ' + pad + '>' + cell + '</td><td class="iv">' + (r[3] ? '<span class="chip">@' + esc(r[3]) + '</span>' : '') + (so2 ? so2Html(so2[ri]) : '') + '</td><td class="pu">' + (r[4] ? '<span class="z ' + esc(r[5] || 'W') + '">' + esc(r[4]) + '</span>' : '') + '</td></tr>' + extra;
  }).join('') + '</table>';
}
function targets(sec, g) { return g.w ? [g.w] : sec.whos; }
// ---- what the lines of a set add up to (metres per zone, per stroke, per type). Nothing here is typed: it is read from the rows.
var NUMRE = /^\s*(\d+)\s*[x×]\s*(\d[\d.,]*)/, ONERE = /^\s*(\d[\d.,]*)/;
// Regular expressions that read plan text. The English part is here; the Greek part comes from the locale (EL.re).
var RXC = null;
function elr(k) { return EL && EL.re && EL.re[k] ? '|' + EL.re[k] : ''; }
function RX() {
  if (RXC) return RXC;
  var z = (EL && EL.re && EL.re.zone) || {}, g = (EL && EL.re && EL.re.gear) || {}, up = 'A-Z' + ((EL && EL.re && EL.re.upper) || ''), or = function (a, b) { return b ? a + '|' + b : a; };
  RXC = { nbwd: new RegExp('^wd$|warm.?down|cool' + elr('nb_wd')), nbwu: new RegExp('^wu$|warm.?up' + elr('nb_wu')), lead: new RegExp('^([^' + up + ']*?)\\s*[' + up + ']'),
    rd: new RegExp('^\\s*(\\d+)\\s*(?:RD|x|×' + elr('rd') + ')', 'i'), dist: new RegExp('DISTANCE' + elr('dist'), 'i'),
    zw: [['white', 'W'], ['pink', 'P'], ['red', 'R'], ['blue', 'B'], ['purple', 'V'], ['green', 'G']].map(function (a) { return [new RegExp(or('\\b' + a[0] + '\\b', z[a[1]]), 'gi'), a[1]]; }),
    gear: [['fins', '\\bfins\\b'], ['snorkel', 'snork'], ['paddles', '\\bpadds?\\b|\\bpaddles\\b'], ['pull', 'pull-?\\s?buoy'], ['board', '\\bboard\\b'], ['band', 'knee band'], ['dryband', 'w/ band|resistance band'], ['cord', '\\bcord\\b|tether'], ['chute', 'parachute'], ['suit', 'racing suit']].map(function (a) { return [a[0], new RegExp(or(a[1], g[a[0]]), 'i')]; }) };
  return RXC;
}
function setEL(o) { EL = o || null; S.el = EL ? EL.S : {}; DAYS.el = EL ? EL.DAYS : []; DSH.el = EL ? EL.DSH : []; DL.el = EL ? EL.DL : []; RXC = null; WRE = null; }
function numOf(x) { return parseInt(String(x).replace(/[.,]/g, ''), 10) || 0; }
function lineMetres(rows) {   // [{m, z, t}] for the swum lines; "N RD" rows multiply the lines indented under them
  var out = [], stack = [];
  rows.forEach(function (r) {
    var dep = r[1] || 0, mult = 1, a, d = 0;
    while (stack.length && stack[stack.length - 1][0] >= dep) stack.pop();
    stack.forEach(function (x) { mult *= x[1]; });
    if (r[0] === 'R') { a = RX().rd.exec(r[2]); stack.push([dep, a ? +a[1] : 1]); return; }
    if (r[0] !== 'L') return;
    a = NUMRE.exec(r[2]); if (a) d = +a[1] * numOf(a[2]); else { a = ONERE.exec(r[2]); if (a) d = numOf(a[1]); }
    out.push({ m: d * mult, z: r[5] || '', t: r[2] });
  });
  return out;
}
var WRE = null;
function wre(a) { return new RegExp('(?:^|[^\\p{L}])(?:' + a + ')(?![\\p{L}])', 'iu'); }
function wordRes() {
  if (WRE) return WRE;
  try { WRE = { ok: true,
    stroke: [['im', wre('im|imo' + elr('im'))], ['fly', wre('fly' + elr('fly'))], ['back', wre('back|bk' + elr('back'))], ['breast', wre('breast|br' + elr('breast'))], ['free', wre('free|fr' + elr('free'))], ['ch', wre('ch|choice')]],
    kind: [['kick', wre('kick|uwk|dk' + elr('kick'))], ['pull', wre('pull')], ['drill', wre('dr|drill|scull' + elr('drill'))]] }; }
  catch (e) { WRE = { ok: false, stroke: [], kind: [] }; }
  return WRE;
}
function strokeOf(t) { var m = wordRes().stroke.filter(function (x) { return x[1].test(t); }); return m.length === 1 ? m[0][0] : m.length ? 'mixed' : 'ns'; }
function kindOf(t) { var m = wordRes().kind.filter(function (x) { return x[1].test(t); }); return m.length ? m[0][0] : 'swim'; }
function tally(lines, total) {   // {z: {W: m, ...}, s: {...}, k: {...}, sum}
  var r = { z: {}, s: {}, k: {}, sum: 0 }, add = function (o, k, m) { o[k] = (o[k] || 0) + m; };
  lines.forEach(function (l) { if (!l.m) return; r.sum += l.m; add(r.z, l.z || 'nz', l.m); add(r.s, strokeOf(l.t), l.m); add(r.k, kindOf(l.t), l.m); });
  if (total != null && total > r.sum) { var u = total - r.sum; add(r.z, 'un', u); add(r.s, 'un', u); add(r.k, 'un', u); r.sum = total; }
  return r;
}
function topKey(o, skip) { var b = null; Object.keys(o).forEach(function (k) { if (skip.indexOf(k) < 0 && (b == null || o[k] > o[b])) b = k; }); return b; }
function sessStats(d, s, w) {   // the whole session of group w
  var all = { z: {}, s: {}, k: {}, sum: 0 };
  s.secs.forEach(function (sec) { if (sec.whos.indexOf(w) < 0) return; sec.blocks.forEach(function (b) { b.g.forEach(function (g) {
    if (targets(sec, g).indexOf(w) < 0) return;
    var e = effective(d, s, sec, b, g), t = tally(lineMetres(e.r), e.m);
    ['z', 's', 'k'].forEach(function (f) { Object.keys(t[f]).forEach(function (k) { all[f][k] = (all[f][k] || 0) + t[f][k]; }); }); all.sum += t.sum;
  }); }); });
  return all;
}
var ZORD = ['W', 'P', 'R', 'B', 'V', 'G', 'nz', 'un'], SORD = ['free', 'back', 'breast', 'fly', 'im', 'ch', 'mixed', 'ns', 'un'], KORD = ['swim', 'kick', 'pull', 'drill', 'un'];
function barsHtml(title, o, ord, sum, zone) {
  var h = '<div class="st-g"><div class="st-t">' + title + '</div>';
  ord.forEach(function (k) {
    if (!o[k]) return; var pc = sum ? o[k] / sum * 100 : 0;
    h += '<div class="st-r" data-k="' + k + '" data-m="' + o[k] + '"><span class="st-l">' + T(zone && k.length === 1 ? 'z' + k : 'st_' + k) + '</span><span class="st-b"><i class="' + (zone ? 'zb ' + k : '') + '" style="width:' + pc.toFixed(1) + '%"></i></span><span class="st-v"><b>' + Math.round(pc) + '%</b> ' + nfmt(o[k]) + ' m</span></div>';
  });
  return h + '</div>';
}
function statsHtml(d, s) {
  var groups = [], h = '';
  VW().forEach(function (w) { if (A(s, w).m == null) return; var t = sessStats(d, s, w), key = JSON.stringify(t), g = groups.filter(function (x) { return x.key === key; })[0]; if (g) g.ws.push(w); else groups.push({ key: key, t: t, ws: [w] }); });
  if (!groups.length) return '<div class="empty">' + T('nosess') + '</div>';
  groups.forEach(function (g) {
    h += '<section class="stats"><div class="st-h">' + T('st_h') + ' · ' + g.ws.map(function (w) { return esc(GL(w)); }).join(' + ') + '<b>' + nfmt(g.t.sum) + ' m</b></div>' + barsHtml(T('st_zone'), g.t.z, ZORD, g.t.sum, true) + (wordRes().ok ? barsHtml(T('st_stroke'), g.t.s, SORD, g.t.sum) + barsHtml(T('st_kind'), g.t.k, KORD, g.t.sum) : '') + '</section>';
  });
  return '<div class="statsw">' + h + '</div>';
}

function altKey(d, s, w, bi) { return d + '|' + s + '|' + w + '|' + bi; }
function effective(d, s, sec, b, g) {  // the set actually swum: the plan's, or the alternative the coach chose
  var w = targets(sec, g)[0], sw = (getLog(d, s.s, w).swap || {})[b.bi];
  if (sw && sw.r && sw.nb && sw.lg !== st.lg) { if (!NB) loadNb(); var nx = (NB || []).filter(function (x) { return x.id === sw.fn; })[0]; if (nx) sw = { fn: sw.fn, t: nbTitle(nx), m: sw.m, mu: sw.mu, nb: 1, key: '', r: nbRows(nx) }; }   // notebook set chosen in the other language: show this language's rendering
  if (sw && sw.r) return { fn: sw.fn, t: sw.t, m: sw.mu ? g.m : sw.m, r: sw.r, key: sw.key || '', swapped: true, nb: !!sw.nb, mu: !!sw.mu, tg: sw.tg || null, so2: sw.so2 || null };   // mu: notebook set without metres -> the planned metres stay
  return { fn: g.fn, t: g.t, m: g.m, r: g.r, key: g.key, swapped: false, tg: g.targets || null, so2: g.sendoff2 || g.so2 || null };
}
function volRange(s, w) {   // [min, max] metres the session of group w should stay in (the coach's volume rule), or null
  var a = A(s, w), lab = String(AT().glab[w] || '') + ' ' + w, dist = RX().dist.test(lab), am = s.s === 'MO' || /^0[4-9]|^1[01]/.test(String(s.time || ''));
  var r = am ? [3200, 4000] : dist ? [5000, 6000] : [4500, 5500], f = am && a.dur >= 90 ? 1.2 : 1;
  return [r[0] * f, r[1] * f];
}
function swapWarn(d, s, w) {   // after a swap: is the new total still a multiple of 100 m and inside the range it was planned in?
  var tot = sessM(d, s, w), pl = A(s, w).m, r = volRange(s, w), out = [];
  if (tot % 100 !== 0) out.push(T('sw_warn'));
  if (pl != null && pl >= r[0] && pl <= r[1] && (tot < r[0] || tot > r[1])) out.push(T('sw_rng') + ' (' + nfmt(r[0]) + '–' + nfmt(r[1]) + ' m)');
  return { tot: tot, msg: out };
}
// intensity mark of a set card. hard (shark): at least half of the swum metres, and at least 400 m, are in red, blue, purple or green;
// easy (zebrafish): white and pink only; anything in between (e.g. a warm-up with a few fast 50s) gets no mark.
var FISH = {
  hard: '<svg viewBox="0 0 48 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M1 13C6 9.5 11 7.6 17 7L22.5.6C23 3.5 24.5 6 27 7.6 31 8.6 35 9.8 39 11L47 2C46.5 6.5 45 10 43 12.5 44.5 14.5 45.6 16.6 46 19L39 14C37.5 14.6 36.5 15 36 15.2L34.6 18 33 15.8C30 16.6 27 17 24 17.1L21 23.4 17 17C13 16.8 9 16 6 14.8ZM7.6 10.4a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8ZM12.3 9.8h.8v4.2h-.8ZM14.1 9.6h.8v4.6h-.8ZM15.9 9.6h.8v4.6h-.8Z"/></svg>',
  easy: '<svg viewBox="0 0 48 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2 11.4C6 8 14 7 22 7.2L27 4.6 30.5 7.6C34 8.2 36.5 9.2 38.5 10.2L46 4.5C45 8 44.3 10 43 12 44.3 14 45 16 46 19.5L38.5 13.8C36.5 14.8 34 15.6 31 16L28 19 24.5 16.4C16 17 7 16 2 11.4ZM6.2 9.5a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6ZM12 8.4h19v.9H12ZM9.6 10.2h32v.9h-32ZM9.6 12h32v.9h-32ZM12 13.8h19v.9H12Z"/></svg>'
};
function intens(list) {
  var tot = 0, hard = 0, easy = 0;
  list.forEach(function (rows) { lineMetres(rows || []).forEach(function (l) { if (!l.m) return; tot += l.m; if (l.z && 'RBVG'.indexOf(l.z) >= 0) hard += l.m; else if (l.z === 'W' || l.z === 'P') easy += l.m; }); });
  return hard >= 400 && hard * 2 >= tot ? 'hard' : !hard && easy ? 'easy' : '';
}
function fishHtml(k) { return k ? '<span class="fish ' + k + '" role="img" aria-label="' + T(k + '_set') + '" title="' + T(k + '_set') + '">' + FISH[k] + '</span>' : ''; }
function duShort(du) {   // at most two meets: the next one of each group, or the next two when there is one list
  var gs = String(du || '').split(/\s[|\/]\s/);
  return gs.length > 1 ? gs.slice(0, 2).map(function (g) { return g.split(' · ')[0]; }).join(' | ') : gs[0].split(' · ').slice(0, 2).join(' · ');
}
function blockHtml(d, s, sec, b, si) {   // one set = one closed card: header strip (name · metres · clock · swap), the lines inside
  var body = '', hb = '', ers = [], gears = [], vg = b.g.filter(function (g) { return vis(sec, g); }), ms = vg.map(function (g) { return effective(d, s, sec, b, g).m; });
  b.g.forEach(function (g, gi) {
    if (!vis(sec, g)) return;
    var e = effective(d, s, sec, b, g), tw = targets(sec, g), ak = altKey(d, s.s, tw[0], b.bi), id = [d, s.s, si, b.bi, gi].join('~'), h = '';
    var hasLib = b.k !== 'WU' && b.k !== 'WD' && st.hasAlt && st.hasAlt[ak], can = st.role !== 'athlete' && (hasLib || nbHas()), open = can && st.openAlt[id];
    var btn = can ? '<button type="button" class="ib' + (open ? ' on' : '') + '" data-act="alt" data-id="' + id + '" aria-label="' + (open ? T('hide') : T(nbHas() ? 'swapbtn' : 'altbtn')) + '" title="' + (open ? T('hide') : T(nbHas() ? 'swapbtn' : 'altbtn')) + '" aria-expanded="' + !!open + '">' + (open ? '×' : '⇄') + '</button>' : '';
    ers.push(e.r); var gr = gearOf(b, g, e); gears.push(gr.join('|'));
    if (g.w) h += '<div class="gw"><span>' + esc(GL(g.w)) + '</span><b>' + nfmt(e.m) + ' m</b>' + btn + '<!--gear' + (gears.length - 1) + '-->' + '</div>'; else hb = btn;
    if (e.swapped) h += '<div class="row"><span class="tag">' + T('chosen') + '</span> <b>' + esc(e.t) + '</b><button class="btn sm" data-act="unswap" data-id="' + id + '">' + T('back') + '</button></div>';
    h += rowsHtml(e.r, e.tg, e.so2, true);
    if (e.swapped && e.nb) h += '<div class="calc">' + T('nb_note') + '</div>';
    if (e.swapped) { var sw = swapWarn(d, s, tw[0]); h += '<div class="swt' + (sw.msg.length ? ' warn' : '') + '">' + T('sw_tot') + ': <b>' + nfmt(sw.tot) + ' m</b>' + (sw.msg.length ? ' – ' + sw.msg.join(' · ') : '') + '</div>'; }
    if (open) {
      var tab = !hasLib ? 'nb' : !nbHas() ? 'lib' : (st.altTab[id] || 'lib');
      if (hasLib && nbHas()) h += '<div><span class="seg">' + ['lib', 'nb'].map(function (k) { return '<button type="button" data-act="alttab" data-id="' + id + '" data-v="' + k + '" class="' + (tab === k ? 'on' : '') + '">' + T(k + '_tab') + '</button>'; }).join('') + '</span></div>';
      if (tab === 'nb') h += '<div class="alts">' + (e.swapped ? '<div class="alt"><div class="alt-h"><span>' + T('planset') + ': ' + esc(g.t) + ' · ' + g.m + ' m</span></div>' + rowsHtml(g.r, g.targets, g.sendoff2 || g.so2, true) + '</div>' : '') + nbHtml(id, b) + '</div>';
      else {
        var list = (ALT[st.lg] || {})[ak];
        if (!list) h += '<div class="calc">' + T('loadalt') + '</div>';
        else {
          h += '<div class="alts">';
          if (e.swapped) h += '<div class="alt"><div class="alt-h"><span>' + T('planset') + ': ' + esc(g.t) + ' · ' + g.m + ' m</span></div>' + rowsHtml(g.r, g.targets, g.sendoff2 || g.so2, true) + '</div>';
          list.forEach(function (a, ai) {
            if (e.swapped && a.fn === e.fn) return;
            h += '<div class="alt"><div class="alt-h"><span>' + esc(a.t) + ' · ' + a.m + ' m</span><button class="btn sm pri" data-act="swap" data-id="' + id + '" data-ai="' + ai + '"' + (db ? '' : ' disabled') + '>' + T('use') + '</button></div>' + rowsHtml(a.r, a.targets, a.sendoff2 || a.so2, true) + '</div>';
          });
          h += '</div>';
        }
      }
    }
    body += h;
  });
  if (b.gap == null && b.g && b.g[0] && b.g[0].gap != null) b = Object.assign({}, b, { gap: b.g[0].gap });
  var gap = b.gap != null && b.gap !== '' && !isNaN(+b.gap) && +b.gap > 0 ? '<span class="gap" title="' + T('gap_lab') + '">+' + (+b.gap) + '″</span>' : '';
  var sameGear = gears.every(function (x) { return x === gears[0]; }), toList = function (x) { return x ? x.split('|') : []; };   // one list in the strip; per group (in the group line) when the groups differ
  body = body.replace(/<!--gear(\d+)-->/g, function (m, k) { return sameGear ? '' : gearChips(toList(gears[+k])); });
  return '<div class="blk"><div class="blk-h">' + fishHtml(intens(ers)) + '<span class="blk-n">' + esc(b.t) + '</span><span class="blk-m">' + ms.map(function (m) { return nfmt(m); }).join(' / ') + ' m</span>' + hb + '<span class="blk-x"><span class="ck">' + esc(b.c) + '</span>' + gap + (sameGear ? gearChips(toList(gears[0] || '')) : '') + '</span></div><div class="blk-b">' + body + '</div></div>';
}
function keyBlocks(d, s, w) {  // timed sets of this athlete in this session
  var out = [];
  var gid = G(w);
  s.secs.forEach(function (sec) { if (sec.whos.indexOf(gid) < 0) return; sec.blocks.forEach(function (b) { b.g.forEach(function (g) {
    if (targets(sec, g).indexOf(gid) < 0) return;
    var lg = getLog(d, s.s, gid), sw = (lg.swap || {})[b.bi], e = sw && sw.r ? sw : g;
    var key = e.key;
    if (!key && e === g) { var sib = b.g.filter(function (x) { return x !== g && x.fn === g.fn && x.key; })[0]; if (sib) key = sib.key; }   // same set written for another group: time it the same way
    if (key) out.push({ bi: b.bi, fn: e.fn, t: e.t, key: key, bt: b.t });
  }); }); });
  return out;
}
function seg(name, vals, cur, labels) { return '<span class="seg">' + vals.map(function (v, i) { return '<button type="button" data-act="seg" data-name="' + name + '" data-v="' + v + '" class="' + (String(cur) === String(v) ? 'on' : '') + '"' + (db ? '' : ' disabled') + '>' + esc(labels ? labels[i] : v) + '</button>'; }).join('') + '</span>'; }
function recHtml(d, s, w) {
  var lg = getLog(d, s.s, w), ks = keyBlocks(d, s, w), base = d + '~' + s.s + '~' + w, dis = db ? '' : ' disabled';
  if (!(st.openRec[base] != null ? st.openRec[base] : st.role === 'athlete')) {   // shut: name + what has been entered; tap to open
    var bits = [], nt = Object.keys(lg.sets || {}).filter(function (k) { return lg.sets[k] && lg.sets[k].raw; }).length;
    if (lg.att) bits.push(T(lg.att)); if (nt) bits.push(nt + ' ' + T('rec_times')); if (lg.rpe != null) bits.push('RPE ' + lg.rpe);
    return '<button type="button" class="recs" data-act="rec" data-id="' + base + '" aria-expanded="false"><span class="recs-n">' + T('record') + ' — <b>' + T(w) + '</b></span><span class="recs-s' + (bits.length ? ' has' : '') + '">' + (bits.length ? esc(bits.join(' · ')) : T('rec_none')) + '</span><span class="recs-o">' + (ks.length ? ks.length + ' ' + T('rec_times') + ' · ' : '') + T('rec_open') + ' ▾</span></button>';
  }
  var h = '<div class="rec"><h3>► ' + T('record') + ' — <b>' + T(w) + '</b></h3>';
  h += '<div class="fld"><span class="lab">' + T('att') + '</span>' + seg(base + '~att', ['yes', 'part', 'no'], lg.att || '', [T('yes'), T('part'), T('no')]) + '</div>';
  if (!ks.length) h += '<div class="calc">' + T('nokey') + '</div>';
  ks.forEach(function (k) {
    var v = ((lg.sets || {})[k.bi] || {}).raw || '', sx = stats(v);
    h += '<div class="fld"><label for="k_' + base + '_' + k.bi + '"><b>' + esc(k.bt) + ' · ' + esc(k.t) + '</b> — ' + esc(k.key) + '</label><input type="text" inputmode="text" autocomplete="off" id="k_' + base + '_' + k.bi + '" data-in="set" data-base="' + base + '" data-bi="' + k.bi + '" placeholder="' + esc(T('times')) + '" value="' + esc(v) + '"' + dis + '><span class="calc" id="c_' + base + '_' + k.bi + '">' + calcTxt(sx) + '</span></div>';
  });
  h += '<div class="fld"><label for="x_' + base + '">' + T('extra') + '</label><input type="text" autocomplete="off" id="x_' + base + '" data-in="extra" data-base="' + base + '" value="' + esc(lg.extra || '') + '"' + dis + '></div>';
  h += '<div class="grid2"><div class="fld"><span class="lab">' + T('rpe') + '</span>' + seg(base + '~rpe', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], lg.rpe == null ? '' : lg.rpe) + '</div>';
  h += '<div class="fld"><span class="lab">' + T('feel') + '</span>' + seg(base + '~feel', [1, 2, 3, 4, 5], lg.feel == null ? '' : lg.feel) + '</div></div>';
  h += '<div class="fld"><label for="n_' + base + '">' + T('notes') + '</label><textarea id="n_' + base + '" data-in="note" data-base="' + base + '"' + dis + '>' + esc(lg.note || '') + '</textarea></div>';
  return h + '</div>';
}
function calcTxt(sx) { return sx ? T('n') + ' = ' + sx.n + ' · ' + T('avg') + ' ' + fmtT(sx.avg) + ' · ' + T('best') + ' ' + fmtT(sx.best) : ''; }
function cid(d, ss) { return d + '_' + ss; }
function cond(d, ss) { return DAY[cid(d, ss)] || DAY[d] || {}; }
function condDoc(d, ss) {
  var id = cid(d, ss); if (!DAY[id]) { var o = DAY[d] || {}, n = DAY[id] = { d: d, s: ss }; ['wx', 'air', 'water', 'hit', 'note'].forEach(function (k) { if (o[k] != null) n[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); }
  return DAY[id];
}
function condLine(c) {
  var b = (c.wx || []).map(function (k) { return T(k); });
  if (c.air != null) b.push(T('air').replace(/\s*°C/, '') + ' ' + c.air + ' °C'); if (c.water != null) b.push(T('water').replace(/\s*°C/, '') + ' ' + c.water + ' °C'); if (c.hit) b.push('⚠'); if (c.note) b.push(c.note);
  return b.join(' · ');
}
function condHtml(d, s) {
  var c = cond(d, s.s), wx = c.wx || [], dis = db ? '' : ' disabled', base = d + '~' + s.s, line = condLine(c);
  if (!st.openRec['c~' + base]) return '<button type="button" class="recs cnd" data-act="cnd" data-id="' + base + '" aria-expanded="false"><span class="recs-n">' + T('cond') + '</span><span class="recs-s' + (line ? ' has' : '') + '">' + (line ? esc(line) : T('rec_none')) + '</span><span class="recs-o">' + T('rec_open') + ' ▾</span></button>';
  var h = '<div class="rec cnd"><h3 data-act="cnd" data-id="' + base + '">' + T('cond') + '</h3><div class="fld"><span class="lab">' + T('wx') + '</span><span class="seg">' + ['sun', 'cloud', 'rain', 'wind', 'cold', 'hot'].map(function (k) { return '<button type="button" data-act="wx" data-id="' + base + '" data-v="' + k + '" class="' + (wx.indexOf(k) >= 0 ? 'on' : '') + '"' + dis + '>' + T(k) + '</button>'; }).join('') + '</span></div>';
  h += '<div class="row"><div class="fld"><label for="air_' + base + '">' + T('air') + '</label><input type="number" id="air_' + base + '" data-in="air" data-cs="' + base + '" style="width:90px" value="' + esc(c.air == null ? '' : c.air) + '"' + dis + '></div><div class="fld"><label for="water_' + base + '">' + T('water') + '</label><input type="number" step="0.5" id="water_' + base + '" data-in="water" data-cs="' + base + '" style="width:90px" value="' + esc(c.water == null ? '' : c.water) + '"' + dis + '></div>';
  h += '<label class="row" style="gap:6px"><input type="checkbox" data-in="hit" data-cs="' + base + '"' + (c.hit ? ' checked' : '') + dis + '> <b>' + T('hit') + '</b></label></div>';
  h += '<div class="fld"><label for="dnote_' + base + '">' + T('dnote') + '</label><textarea id="dnote_' + base + '" data-in="dnote" data-cs="' + base + '"' + dis + '>' + esc(c.note || '') + '</textarea></div>';
  return h + '</div>';
}
function boldNames(s) { var h = esc(s); WHO().concat(GRPS().filter(function (g) { return WHO().indexOf(g) < 0; })).forEach(function (w) { h = h.split(esc(T(w))).join('<b>' + esc(T(w)) + '</b>'); }); return h; }
function banner() {
  var h = '';
  if (!db && st.noDb) h += '<div class="note warn">' + T('ro') + '</div>';
  else if (db && slow) h += '<div class="note warn">' + T('slow') + '</div>';
  else if (Store.backend === 'local' && Store.durable === 'memory') h += '<div class="note warn">' + T('where_mem') + '</div>';
  return h;
}
// ---- the summary that opens every practice sheet: distance, target, equipment
function zoneChips(s) { var h = esc(s); RX().zw.forEach(function (z) { h = h.replace(z[0], function (m) { return '<span class="z ' + z[1] + '">' + m + '</span>'; }); }); return h; }
function hdr(d, s) {  // what the plan says about the session: {target, equip}. Frozen (past) sessions carry it in plan.hdr_past
  var hp = (plan().hdr_past || {})[d + '|' + s.s] || {}, pick = function (a, b) { return a != null && a !== '' ? a : (b != null && b !== '' ? b : null); };
  return { target: pick(pick(s.target, s.focus), hp.target), equip: pick(pick(s.equip, s.gear), hp.equip) };
}
function targetHtml(d, s, ws) {
  var h = '<div class="tg-z">' + zoneChips(s.zones) + '</div>', ex = hdr(d, s).target, given = false;
  if (typeof ex === 'string') { h += '<div class="tg-g"><b>' + esc(ex) + '</b></div>'; given = true; }
  else if (Array.isArray(ex)) {   // [{w: group, t: target, main: main set}] – identical entries are shown once
    var items = ex.filter(function (x) { return x && (typeof x === 'string' || !x.w || ws.indexOf(x.w) >= 0); }).map(function (x) { return typeof x === 'string' ? { t: x } : x; }), uniq = [];
    items.forEach(function (x) { var u = uniq.filter(function (y) { return y.t === x.t && y.main === x.main; })[0]; if (u) { if (x.w) u.ws.push(x.w); } else uniq.push({ t: x.t, main: x.main, ws: x.w ? [x.w] : [] }); });
    uniq.forEach(function (u) {
      if (!u.t && !u.main) return; given = true;
      h += '<div class="tg-g">' + (uniq.length > 1 && u.ws.length ? '<span class="tg-n">' + u.ws.map(function (w) { return esc(GN(w)); }).join(' · ') + '</span>' : '') + (u.t ? '<b>' + esc(u.t) + '</b>' : '') + (u.main ? '<small>' + T('s_main') + ': ' + esc(u.main) + '</small>' : '') + '</div>';
    });
  }
  else if (ex && typeof ex === 'object') { if (ex.all) { h += '<div class="tg-g"><b>' + esc(ex.all) + '</b></div>'; given = true; } ws.forEach(function (w) { if (ex[w]) { h += '<div class="tg-g"><span class="tg-n">' + esc(GN(w)) + '</span><b>' + esc(ex[w]) + '</b></div>'; given = true; } }); }
  var rows = [], byT = {};   // the sets of the session, in order, without warm up / warm down
  s.secs.forEach(function (sec) { sec.blocks.forEach(function (b) {
    if (b.k === 'WU' || b.k === 'WD') return;
    b.g.forEach(function (g) {
      var tw = targets(sec, g).filter(function (w) { return ws.indexOf(w) >= 0; }); if (!tw.length) return;
      var e = effective(d, s, sec, b, g); if (!e.t || e.t === e.fn) return;
      if (!byT[b.t]) rows.push(byT[b.t] = { bt: b.t, per: [] });
      var same = byT[b.t].per.filter(function (p) { return p.t === e.t; })[0];
      if (same) tw.forEach(function (w) { if (same.tw.indexOf(w) < 0) same.tw.push(w); }); else byT[b.t].per.push({ tw: tw.slice(), t: e.t });
    });
  }); });
  if (rows.length && !given) h += '<ul class="tg-l">' + rows.map(function (r) { return '<li><span>' + esc(r.bt) + '</span><span>' + (r.per.length === 1 ? esc(r.per[0].t) : r.per.map(function (p) { return '<b>' + p.tw.map(function (w) { return esc(GN(w)); }).join(', ') + ':</b> ' + esc(p.t); }).join(' · ')) + '</span></li>'; }).join('') + '</ul>';
  var keys = []; ws.forEach(function (w) { if (A(s, w).m == null) return; keyBlocks(d, s, MEM(w)[0]).forEach(function (k) { if (keys.indexOf(k.key) < 0) keys.push(k.key); }); });
  if (keys.length) h += '<div class="tg-t"><b>' + T('s_timed') + ':</b> ' + keys.map(esc).join(' · ') + '</div>';
  return h;
}
// ---- equipment of ONE set, read from its own lines (or from block.equip / group.equip when the plan gives it)
var GNEG = null;
function gearOf(b, g, e) {
  var given = (g && (g.equip || g.gear)) || (b && (b.equip || b.gear));
  if (given != null) return (Array.isArray(given) ? given : String(given).split(/\s*[,;·]\s*/)).map(function (x) { return String(x).replace(/\s*\([^)]*\)\s*$/, '').trim(); }).filter(Boolean);
  if (!GNEG || GNEG.el !== EL) { try { GNEG = { el: EL, re: new RegExp('(?:without|w/o|take off(?: the)?|remove(?: the)?' + elr('neg') + ')\\s+(?:the\\s+)?[\\p{L}-]+', 'giu'), col: new RegExp('(black|grey|gray|red' + elr('chute_col') + ')\\s+(?:parachute' + elr('chute_word') + ')', 'i') }; } catch (x) { GNEG = { el: EL, re: null, col: null }; } }
  var txt = (e.r || []).map(function (r) { return r[2]; }).join('\n'), out = [];
  if (GNEG.re) txt = txt.replace(GNEG.re, ' ');   // "without board", "take off the parachute" are not equipment of the set
  RX().gear.forEach(function (G) {
    if (!G[1].test(txt)) return;
    var name = S[st.lg]['eq_' + G[0]] || S.en['eq_' + G[0]] || G[0], c = G[0] === 'chute' && GNEG.col ? GNEG.col.exec(txt) : null;
    out.push(c ? name + ' (' + c[1].toLowerCase() + ')' : name);
  });
  return out;
}
function gearChips(list) { return list.length ? '<span class="bg">' + list.map(esc).join(' · ') + '</span>' : ''; }
function sumHtml(d, s) {
  var ws = VW(), h = '<div class="sum"><div class="sum-r1"><div class="sum-km">', durs = [];
  ws.forEach(function (w) {
    var a = s.ath && s.ath[w]; if (!a) return;
    if (a.m != null) {
      var m = sessM(d, s, w), sw = m !== a.m ? swapWarn(d, s, w).msg : [], x = (sessNb(d, s, w) ? ' <span class="tag">' + T('nb_mark') + '</span>' : '') + (sw.length ? ' <span class="swt warn">' + sw.join(' · ') + '</span>' : m % 100 !== 0 ? ' <span class="swt warn">' + T('sw_warn') + '</span>' : '') + (a.extra ? ' <i>' + esc(a.extra) + '</i>' : '');
      durs.push([w, a.dur]);
      h += '<div class="km' + (m % 100 !== 0 || sw.length ? ' odd' : '') + '"><span class="kn">' + esc(GN(w)) + '</span><b>' + nfmt(m) + ' m</b>' + (x ? '<span class="kd">' + x + '</span>' : '') + '</div>';
    }
    else h += '<div class="km off"><span class="kn">' + esc(GN(w)) + '</span><b>–</b><span class="kd"><i>' + esc(a.extra) + '</i></span></div>';
  });
  var same = durs.every(function (x) { return x[1] === durs[0][1]; });
  h += '</div><div class="sum-t">' + (same ? durs.slice(0, 1) : durs).map(function (x) { return '<span class="dur">' + (same ? '' : '<small>' + esc(GN(x[0])) + '</small> ') + '<b>' + x[1] + '′</b></span>'; }).join('') + '</div></div>';
  return h + '<div class="sum-tg">' + targetHtml(d, s, ws) + '</div></div>';
}
function phaseOf(day) { var p = (plan().phases || []).filter(function (x) { return x.code === day.ph; })[0]; return p ? p.code + ' · ' + p.n : (day.ph || ''); }
function viewDay() {
  var d = st.date, day = dayOf(d), w0 = mon(d), h = banner(), col = DAYCOL[wdi(d)], ath = st.role === 'athlete', ph = phaseOf(day);
  h += '<div class="row"><button class="btn" data-act="go" data-n="-1" aria-label="' + T('prev') + '">◀</button><label class="dp"><span class="dp-t">' + dmy(d) + '</span>' + ICON.day + '<input type="date" id="datepick" aria-label="' + T('dateh') + '" value="' + d + '" min="' + plan().days[0].d + '" max="' + plan().days[plan().days.length - 1].d + '"></label><button class="btn" data-act="go" data-n="1" aria-label="' + T('nxt') + '">▶</button><button class="btn" data-act="today">' + T('today') + '</button><span class="save' + (saveErr ? ' err' : '') + '" id="save">' + esc(saveMsg) + '</span></div>';
  h += '<div class="week">';
  for (var i = 0; i < 7; i++) {
    var x = addD(w0, i), has = Object.keys(LOG).some(function (k) { return k.indexOf(x + '_') === 0 && (!ath || LOG[k].w === st.me); });
    h += '<button class="wd' + (x === d ? ' on' : '') + (has ? ' log' : '') + '" style="--dc:' + DAYCOL[i] + '" data-act="date" data-d="' + x + '"' + (IDX[st.lg][x] ? '' : ' disabled') + '><b>' + DL[st.lg][i] + '</b><span>' + dm(x) + '</span><i></i></button>';
  }
  h += '</div><div class="day' + (st.more ? '' : ' less') + '" style="--dc:' + col + '"><div class="daybar">' + (st.more && ph ? '<span class="ph">' + esc(ph) + '</span>' : '') + '<span class="dn">' + DAYS[st.lg][wdi(d)] + '</span><span class="dd">' + dmy(d) + '</span>' + (st.more ? '<span class="du">' + esc(day.du) + '</span><span class="lgd">' + fishHtml('hard') + ' ' + T('hard_set') + ' · ' + fishHtml('easy') + ' ' + T('easy_set') + '</span>' : '<span class="du1">' + esc(duShort(day.du)) + '</span>') + '<button type="button" class="mo" data-act="more" aria-expanded="' + st.more + '">' + T(st.more ? 'less' : 'more') + (st.more ? ' ▴' : ' ▾') + '</button></div>';
  var others = day.other.filter(function (o) { return !ath || o.indexOf(T(st.me)) >= 0 || !WHO().some(function (w) { return o.indexOf(T(w)) >= 0; }); });
  others.forEach(function (o) { h += '<div class="other">' + boldNames(o) + '</div>'; });
  var sess = day.ss.filter(function (s) { return !ath || (s.ath && s.ath[G(st.me)]); });
  if (!sess.length && !others.length) h += '<div class="empty">' + (wdi(d) === 6 ? T('rest') : T('nosess')) + '</div>';
  day.ss.forEach(function (s, si) {
    if (sess.indexOf(s) < 0) return;
    var sk = d + '|' + s.s, sv = st.sv[sk] === 'stats' ? 'stats' : 'sets';
    h += '<article class="sheet"><div class="sess-h"><span class="sess-t">' + DSH[st.lg][wdi(d)] + ' ' + (+d.slice(8)) + '/' + (+d.slice(5, 7)) + ' · ' + esc(s.time) + '</span><small>' + esc(s.pool) + '</small><span class="seg tgl">' + ['sets', 'stats'].map(function (k) { return '<button type="button" data-act="sview" data-id="' + sk + '" data-v="' + k + '" class="' + (sv === k ? 'on' : '') + '" aria-pressed="' + (sv === k) + '">' + T('v_' + k) + '</button>'; }).join('') + '</span></div>' + sumHtml(d, s);
    if (sv === 'stats') h += statsHtml(d, s);
    else s.secs.forEach(function (sec) {
      if (ath && sec.whos.indexOf(G(st.me)) < 0) return;
      if (sec.who) h += '<div><span class="grp">' + esc(GL(sec.who)) + '</span></div>';
      sec.blocks.forEach(function (b) { if (b.g.some(function (g) { return vis(sec, g); })) h += blockHtml(d, s, sec, b, si); });
    });
    VW().forEach(function (g) { if (A(s, g).m != null) REC(g).forEach(function (w) { if (!ath || w === st.me) h += recHtml(d, s, w); }); });
    if (!ath) h += condHtml(d, s);
    h += '</article>';
  });
  if (day.gym) h += '<div class="gym">' + boldNames(day.gym) + '</div>';
  h += '<div class="motto">“' + esc(day.motto) + '”</div></div>';
  var demoB = window.ThemisGitHub && !window.ThemisGitHub.connected() && st.role !== 'athlete' ? '<div class="demo-b"><span>' + T('demo_line') + '</span><a class="btn sm pri" href="#connect">' + T('demo_btn') + '</a></div>' : '';
  return demoB + h;
}
function sessM(d, s, w) {  // metres of the session with the coach's swaps applied
  var m = A(s, w).m; var sw = getLog(d, s.s, w).swap || {};
  s.secs.forEach(function (sec) { if (sec.whos.indexOf(w) < 0) return; sec.blocks.forEach(function (b) { b.g.forEach(function (g) { if (targets(sec, g).indexOf(w) >= 0 && sw[b.bi] && sw[b.bi].r && !sw[b.bi].mu) m += sw[b.bi].m - g.m; }); }); });
  return m;
}
function sessNb(d, s, w) { var sw = getLog(d, s.s, w).swap || {}; return Object.keys(sw).some(function (k) { return sw[k] && sw[k].mu; }); }   // a notebook set without metres is in: the total is the planned one

// ---------------------------------------------------------------- derived data
function planSessions(w, a, b) {  // sessions planned for athlete w between dates a..b
  var out = []; plan().days.forEach(function (day) { if (day.d < a || day.d > b) return; day.ss.forEach(function (s) { if (A(s, G(w)).m != null) out.push({ d: day.d, s: s }); }); }); return out;
}
function logsOf(w, a, b) { return Object.keys(LOG).map(function (k) { return LOG[k]; }).filter(function (l) { return l.w === w && l.d >= a && l.d <= b; }).sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : (x.s < y.s ? -1 : 1); }); }
function entries(w) {  // every recorded key-set time of athlete w
  var out = []; logsOf(w, '0', '9').forEach(function (l) { Object.keys(l.sets || {}).forEach(function (bi) { var e = l.sets[bi], sx = stats(e.raw); if (sx) out.push({ d: l.d, s: l.s, fn: e.fn, t: e.t || e.fn, key: e.key || '', raw: e.raw, n: sx.n, avg: sx.avg, best: sx.best, hit: !!cond(l.d, l.s).hit, feel: l.feel, rpe: l.rpe }); }); });
  return out;
}
function durOf(l) { var day = IDX[st.lg][l.d]; if (!day) return 0; var s = day.ss.filter(function (x) { return x.s === l.s; })[0]; if (!s || A(s, G(l.w)).dur == null) return 0; return A(s, G(l.w)).dur * (l.att === 'part' ? 0.5 : l.att === 'no' ? 0 : 1); }
function mOf(l) { var day = IDX[st.lg][l.d]; if (!day) return 0; var s = day.ss.filter(function (x) { return x.s === l.s; })[0]; if (!s || A(s, G(l.w)).m == null) return 0; return sessM(l.d, s, G(l.w)) * (l.att === 'part' ? 0.5 : l.att === 'no' ? 0 : 1); }
function summary(w, a, b) {
  var ls = logsOf(w, a, b), pl = planSessions(w, a, b), r = { planned: pl.length, logged: ls.length, plannedKm: 0, km: 0, load: 0, rpeN: 0, rpe: 0, feelN: 0, feel: 0, abs: 0, wx: 0, daily: {} };
  pl.forEach(function (p) { r.plannedKm += A(p.s, G(w)).m / 1000; });
  ls.forEach(function (l) {
    if (l.att === 'no') r.abs++; r.km += mOf(l) / 1000;
    if (l.rpe != null && l.att !== 'no') { r.rpe += l.rpe; r.rpeN++; var ld = l.rpe * durOf(l); r.load += ld; r.daily[l.d] = (r.daily[l.d] || 0) + ld; }
    if (l.feel != null && l.att !== 'no') { r.feel += l.feel; r.feelN++; }
    if (cond(l.d, l.s).hit) r.wx++;
  });
  r.rpe = r.rpeN ? r.rpe / r.rpeN : null; r.feel = r.feelN ? r.feel / r.feelN : null;
  var n = Math.round((pd(b) - pd(a)) / 864e5) + 1, vals = []; for (var i = 0; i < n; i++) vals.push(r.daily[addD(a, i)] || 0);
  var mean = vals.reduce(function (x, y) { return x + y; }, 0) / n, sd = Math.sqrt(vals.reduce(function (x, y) { return x + (y - mean) * (y - mean); }, 0) / n);
  r.mono = (r.rpeN >= 3 && sd > 0) ? mean / sd : null;
  return r;
}
function nextMeet(w, d) { return plan().meets.filter(function (m) { return inMeet(m, w) && m.a >= d; })[0]; }

// ---------------------------------------------------------------- charts
var chartSeq = 0, CH = {};
function lineChart(pts, o) {  // pts: [{x: iso date, y, hollow, tip}]
  o = o || {}; var id = 'ch' + (++chartSeq), W = 640, H = 210, L = 52, R = 14, Tp = 12, B = 26;
  var ys = pts.map(function (p) { return p.y; }).concat((o.refs || []).map(function (r) { return r.y; }));
  var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys); if (o.min != null) lo = Math.min(lo, o.min); if (o.max != null) hi = Math.max(hi, o.max);
  if (hi === lo) { hi += 1; lo -= 1; } var padY = (hi - lo) * 0.12; if (o.min == null) lo -= padY; if (o.max == null) hi += padY;
  var t0 = +pd(pts[0].x), t1 = +pd(pts[pts.length - 1].x); if (t1 === t0) { t0 -= 864e5 * 3; t1 += 864e5 * 3; }
  var X = function (d) { return L + (+pd(d) - t0) / (t1 - t0) * (W - L - R); }, Y = function (v) { return Tp + (hi - v) / (hi - lo) * (H - Tp - B); };
  var f = o.fmt || fmt1, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">';
  for (var i = 0; i <= 4; i++) { var v = lo + (hi - lo) * i / 4, y = Y(v); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--grid)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + f(v) + '</text>'; }
  var seen = {}, nt = Math.min(6, pts.length);
  for (var j = 0; j < nt; j++) { var p = pts[Math.round(j * (pts.length - 1) / Math.max(1, nt - 1))]; if (seen[p.x]) continue; seen[p.x] = 1; s += '<text x="' + X(p.x) + '" y="' + (H - 7) + '" text-anchor="middle">' + dm(p.x) + '</text>'; }
  (o.refs || []).forEach(function (r) { var y = Y(r.y); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--axis)" stroke-width="1.5" stroke-dasharray="5 4"/><text x="' + (W - R) + '" y="' + (y - 4) + '" text-anchor="end" style="fill:var(--ink2);font-weight:600">' + esc(r.label) + ' ' + f(r.y) + '</text>'; });
  if (pts.length > 1) s += '<polyline fill="none" stroke="var(--' + (o.c || 's1') + ')" stroke-width="2" stroke-linejoin="round" points="' + pts.map(function (p) { return X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1); }).join(' ') + '"/>';
  pts.forEach(function (p, i) { s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (i === pts.length - 1 ? 5 : 4) + '" fill="' + (p.hollow ? 'var(--surface)' : 'var(--' + (o.c || 's1') + ')') + '" stroke="var(--' + (o.c || 's1') + ')" stroke-width="2"/>'; });
  var last = pts[pts.length - 1]; s += '<text x="' + Math.min(W - R - 2, X(last.x)) + '" y="' + Math.max(11, Y(last.y) - 9) + '" text-anchor="end" style="fill:var(--ink);font-weight:700">' + f(last.y) + '</text>';
  CH[id] = pts.map(function (p) { return { px: X(p.x) / W, py: Y(p.y) / H, tip: dm(p.x) + ' · ' + (p.tip || f(p.y)) }; });
  return '<div class="chart" data-ch="' + id + '">' + s + '</svg></div>';
}
function barChart(bars, o) {  // bars: [{x: iso monday, y, tip}]
  o = o || {}; var id = 'ch' + (++chartSeq), W = 640, H = 190, L = 52, R = 10, Tp = 12, B = 26, hi = Math.max.apply(null, bars.map(function (b) { return b.y; })) || 1;
  var bw = Math.min(26, (W - L - R) / bars.length - 3), step = (W - L - R) / bars.length, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">';
  for (var i = 0; i <= 3; i++) { var v = hi * i / 3, y = Tp + (hi - v) / hi * (H - Tp - B); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--grid)" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; }
  CH[id] = [];
  bars.forEach(function (b, i) { var cx = L + step * (i + 0.5), hgt = b.y / hi * (H - Tp - B), y = H - B - hgt; s += '<rect x="' + (cx - bw / 2) + '" y="' + y + '" width="' + bw + '" height="' + Math.max(hgt, 0.5) + '" rx="3" fill="var(--s1)"/>'; if (bars.length <= 12 || i % Math.ceil(bars.length / 10) === 0) s += '<text x="' + cx + '" y="' + (H - 7) + '" text-anchor="middle">' + dm(b.x) + '</text>'; CH[id].push({ px: cx / W, py: y / H, tip: dm(b.x) + ' · ' + (b.tip || Math.round(b.y)) }); });
  return '<div class="chart" data-ch="' + id + '">' + s + '</svg></div>';
}

// ---------------------------------------------------------------- athletes
function whoSeg() { return '<span class="seg">' + WHO().map(function (w) { return '<button type="button" data-act="who" data-v="' + w + '" class="' + (st.who === w ? 'on' : '') + '">' + T(w) + '</button>'; }).join('') + '</span>'; }
function viewAth() {
  var w = st.who, P = prof(w), today = iso(new Date()), h = banner() + (st.role === 'athlete' ? '' : '<div class="row">' + whoSeg() + '</div>');
  var ls = logsOf(w, '0', '9'), s28 = summary(w, addD(today, -27), today), nm = nextMeet(w, today), en = entries(w);
  h += '<div class="card"><div class="hero-n">' + esc((AT().full[w] || T(w)).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) + '</div>' + (P.born || P.ev ? '<div>' + [P.born ? T('born') + ' ' + P.born : '', P.ev].filter(Boolean).join(' · ') + '</div>' : '');
  if (Object.keys(P.pb).length) h += '<div><span class="lab">' + T('pbs') + ':</span> <b>' + Object.keys(P.pb).map(function (e) { return esc(e) + ' ' + fmtT(P.pb[e]); }).join(' · ') + '</b></div>';
  if (P.gtxt) h += '<div><span class="lab">' + T('goals') + ':</span> <b>' + esc(P.gtxt) + '</b></div>';
  if (nm) h += '<div><span class="lab">' + T('next') + ':</span> <b>' + esc(nm.n) + '</b>, ' + dm(nm.a) + ' — ' + T('indays', { n: Math.round((pd(nm.a) - pd(today)) / 864e5) }) + '</div>';
  if (AT().guest.indexOf(w) >= 0) h += '<div class="fld"><span class="lab">' + T('trains_with') + '</span><span class="seg">' + GRPS().map(function (g) { return '<button type="button" data-act="rgrp" data-w="' + esc(w) + '" data-v="' + esc(g) + '" class="' + (G(w) === g ? 'on' : '') + '"' + (db && st.role !== 'athlete' ? '' : ' disabled') + '>' + esc(T('g' + g)) + '</button>'; }).join('') + '</span></div>';
  h += '<div class="tiles"><div class="tile"><b>' + ls.length + '</b><span>' + T('logged') + '</span></div><div class="tile"><b>' + (s28.rpe == null ? '–' : fmt1(s28.rpe)) + '</b><span>' + T('rpe28') + '</span></div><div class="tile"><b>' + (s28.feel == null ? '–' : fmt1(s28.feel)) + '</b><span>' + T('feel28') + '</span></div><div class="tile"><b>' + en.length + '</b><span>' + T('keyc') + '</span></div></div></div>';
  // key sets
  h += '<div class="card"><h2>' + T('keyc') + '</h2>';
  if (!en.length) h += '<div class="empty">' + T('nokeys') + '</div>';
  else {
    var fams = {}; en.forEach(function (e) { (fams[e.fn] = fams[e.fn] || { t: e.t, a: [] }).a.push(e); });
    var keys = Object.keys(fams).sort(function (a, b) { return fams[b].a.length - fams[a].a.length; }), cur = fams[st.fam[w]] ? st.fam[w] : keys[0], f = fams[cur];
    h += '<div class="fld"><label for="fam">' + T('pick') + '</label><select id="fam">' + keys.map(function (k) { return '<option value="' + esc(k) + '"' + (k === cur ? ' selected' : '') + '>' + esc(fams[k].t) + ' (' + fams[k].a.length + ')</option>'; }).join('') + '</select></div>';
    h += '<div class="calc">' + esc(f.a[f.a.length - 1].key) + '</div>';
    h += lineChart(f.a.map(function (e) { return { x: e.d, y: e.avg, hollow: e.hit, tip: T('avg') + ' ' + fmtT(e.avg) + ' · ' + T('best') + ' ' + fmtT(e.best) + ' (n=' + e.n + ')' }; }), { fmt: fmtT, label: f.t }) + '<div class="calc">' + T('keyh') + '</div>';
    h += '<h2>' + T('allent') + '</h2><div class="tw"><table class="t"><tr><th>' + T('date') + '</th><th>' + T('set') + '</th><th>' + T('avg') + '</th><th>' + T('best') + '</th><th>' + T('raw') + '</th><th>RPE</th><th>' + T('feel').split(' (')[0] + '</th><th>' + T('wxs') + '</th></tr>';
    en.slice().reverse().forEach(function (e) { var c = cond(e.d, e.s); h += '<tr><td>' + dm(e.d) + '</td><td>' + esc(e.t) + '</td><td><b>' + fmtT(e.avg) + '</b></td><td>' + fmtT(e.best) + '</td><td>' + esc(e.raw) + '</td><td>' + (e.rpe == null ? '' : e.rpe) + '</td><td>' + (e.feel == null ? '' : e.feel) + '</td><td>' + esc(condLine(c)) + '</td></tr>'; });
    h += '</table></div>';
  }
  h += '</div>';
  // rpe / feel / load
  var lr = ls.filter(function (l) { return l.rpe != null && l.att !== 'no'; }), lf = ls.filter(function (l) { return l.feel != null && l.att !== 'no'; });
  h += '<div class="card"><h2>' + T('rpec') + '</h2>';
  if (!lr.length && !lf.length) h += '<div class="empty">' + T('nolog') + '</div>';
  else {
    if (lr.length) h += '<div class="lab">RPE 0-10</div>' + lineChart(lr.map(function (l) { return { x: l.d, y: l.rpe, hollow: !!cond(l.d, l.s).hit }; }), { min: 0, max: 10, fmt: function (v) { return String(Math.round(v)); }, label: 'RPE' });
    if (lf.length) h += '<div class="lab">' + T('feel') + '</div>' + lineChart(lf.map(function (l) { return { x: l.d, y: l.feel, hollow: !!cond(l.d, l.s).hit }; }), { min: 1, max: 5, c: 's2', fmt: function (v) { return String(Math.round(v)); }, label: T('feel') });
  }
  h += '</div><div class="card"><h2>' + T('loadc') + '</h2>';
  if (!lr.length) h += '<div class="empty">' + T('nolog') + '</div>';
  else { var wk = {}; lr.forEach(function (l) { var m = mon(l.d); wk[m] = (wk[m] || 0) + l.rpe * durOf(l); }); h += barChart(Object.keys(wk).sort().map(function (m) { return { x: m, y: wk[m] }; }), { label: T('loadc') }); }
  h += '</div>' + racesHtml(w);
  return h;
}
function racesHtml(w) {
  var P = prof(w), rs = Object.keys(RACE).map(function (k) { var r = RACE[k]; r._id = k; return r; }).filter(function (r) { return r.w === w; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }), dis = db ? '' : ' disabled';
  var h = '<div class="card"><h2>' + T('races') + '</h2>';
  h += '<div class="row"><input type="date" id="r_d" value="' + iso(new Date()) + '"' + dis + '><select id="r_ev"' + dis + '>' + P.events.map(function (e) { return '<option>' + esc(e) + '</option>'; }).join('') + '</select><select id="r_meet"' + dis + '>' + plan().meets.filter(function (m) { return inMeet(m, w); }).map(function (m) { return '<option>' + esc(m.n) + '</option>'; }).join('') + '<option value="">—</option></select><input type="text" id="r_t" placeholder="' + T('time') + ' m:ss.cc" style="width:120px"' + dis + '><button class="btn pri" data-act="addrace"' + dis + '>' + T('add') + '</button></div>';
  if (!rs.length) return h + '<div class="empty">' + T('noraces') + '</div></div>';
  var evs = {}; rs.forEach(function (r) { (evs[r.ev] = evs[r.ev] || []).push(r); });
  Object.keys(evs).forEach(function (ev) { var refs = []; if (P.goal[ev]) refs.push({ y: P.goal[ev], label: T('goal') }); if (P.pb[ev]) refs.push({ y: P.pb[ev], label: T('pb') }); h += '<div class="lab">' + ev + '</div>' + lineChart(evs[ev].map(function (r) { return { x: r.d, y: r.sec, tip: fmtT(r.sec) + ' ' + (r.meet || '') }; }), { fmt: fmtT, refs: refs, label: ev }); });
  h += '<div class="tw"><table class="t"><tr><th>' + T('date') + '</th><th>' + T('meet') + '</th><th>' + T('ev') + '</th><th>' + T('time') + '</th><th>' + T('vsgoal') + '</th><th>' + T('vspb') + '</th><th></th></tr>';
  rs.slice().reverse().forEach(function (r) { var g = P.goal[r.ev], pb = P.pb[r.ev], dl = function (x) { if (x == null) return ''; var v = r.sec - x; return '<span class="' + (v <= 0 ? 'tu' : 'td') + '">' + (v > 0 ? '+' : '−') + Math.abs(v).toFixed(2) + '</span>'; };
    h += '<tr><td>' + dmy(r.d) + '</td><td>' + esc(r.meet || '') + '</td><td>' + esc(r.ev) + '</td><td><b>' + fmtT(r.sec) + '</b></td><td>' + dl(g) + '</td><td>' + dl(pb) + '</td><td>' + (db ? '<button class="btn sm" data-act="delrace" data-id="' + r._id + '">' + (st.delAsk === r._id ? T('sure') : T('del')) + '</button>' : '') + '</td></tr>'; });
  return h + '</table></div></div>';
}

// ---------------------------------------------------------------- reports
function period() {
  var today = iso(new Date()), k = st.perKey || today, a, b, label;
  if (st.per === 'week') { a = mon(k); b = addD(a, 6); label = T('week') + ' ' + dm(a) + '–' + dmy(b); }
  else { var d = pd(k); a = iso(new Date(d.getFullYear(), d.getMonth(), 1)); b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); label = T('month') + ' ' + a.slice(5, 7) + '/' + a.slice(0, 4); }
  var pa = st.per === 'week' ? addD(a, -7) : iso(new Date(pd(a).getFullYear(), pd(a).getMonth() - 1, 1)), pb = addD(a, -1);
  return { a: a, b: b, pa: pa, pb: pb, label: label, id: st.who + '_' + st.per + '_' + a };
}
function keyCompare(w, a, b) {
  var all = entries(w), out = [];
  all.forEach(function (e) { if (e.d < a || e.d > b) return; var prev = all.filter(function (x) { return x.fn === e.fn && x.d < e.d; }).pop(); out.push({ e: e, prev: prev, d: prev ? e.avg - prev.avg : null }); });
  return out;
}
function insights(w, P, s, sp, kc) {
  var o = []; if (!s.logged) return [T('i_none')];
  o.push(T('i_cov', { a: s.logged, b: s.planned }) + (s.planned && s.logged / s.planned < 0.6 ? ' ' + T('i_covlow') : ''));
  if (s.abs) o.push(T('i_abs', { n: s.abs }));
  if (s.rpe != null) { if (s.rpe >= 7.5) o.push(T('i_rpehi', { v: fmt1(s.rpe) })); else if (s.rpe <= 3.5) o.push(T('i_rpelo', { v: fmt1(s.rpe) })); }
  if (s.feel != null) o.push(T(s.feel <= 2.6 ? 'i_feello' : 'i_feelok', { v: fmt1(s.feel) }));
  if (s.mono != null && s.mono > 2) o.push(T('i_mono', { v: fmt1(s.mono) }));
  if (sp.load > 0 && s.load > 0) { var ch = Math.round((s.load / sp.load - 1) * 100); if (ch >= 30) o.push(T('i_loadup', { v: '+' + ch })); else if (ch <= -30) o.push(T('i_loaddn', { v: ch })); }
  if (s.wx) o.push(T('i_wx', { n: s.wx }));
  kc.forEach(function (k) { if (k.d == null || Math.abs(k.d) < 0.05) return; var txt = T(k.d < 0 ? 'i_fast' : 'i_slow', { t: k.e.t + ' ' + dm(k.e.d), d: Math.abs(k.d).toFixed(2), p: dm(k.prev.d) + ' ' + fmtT(k.prev.avg) }); if (k.d > 0 && k.e.hit) txt += T('i_slowwx'); else if (k.d > 0 && k.e.feel != null && k.e.feel <= 2) txt += T('i_slowtired'); o.push(txt); });
  var nm = nextMeet(w, P.b); if (nm) { var n = Math.round((pd(nm.a) - pd(P.b)) / 864e5); if (n <= 14) o.push(T('i_meet', { m: nm.n, n: n })); }
  return o;
}
function viewRep() {
  var w = st.who, P = period(), s = summary(w, P.a, P.b), sp = summary(w, P.pa, P.pb), kc = keyCompare(w, P.a, P.b), h = banner();
  h += '<div class="row">' + (st.role === 'athlete' ? '' : whoSeg()) + '<span class="seg">' + ['week', 'month'].map(function (k) { return '<button type="button" data-act="per" data-v="' + k + '" class="' + (st.per === k ? 'on' : '') + '">' + T(k) + '</button>'; }).join('') + '</span><button class="btn" data-act="pgo" data-n="-1">◀ ' + T('prev') + '</button><button class="btn" data-act="pgo" data-n="1">' + T('nxt') + ' ▶</button></div>';
  h += '<div class="card"><h2><b>' + T(w) + '</b> · ' + esc(P.label) + '</h2><div class="tiles">';
  var tile = function (v, l) { return '<div class="tile"><b>' + v + '</b><span>' + l + '</span></div>'; };
  h += tile(s.logged + ' / ' + s.planned, T('logged')) + tile('<b>' + nfmt(Math.round(s.km * 1000)) + '</b> / ' + nfmt(Math.round(s.plannedKm * 1000)) + ' m', T('kmdone') + ' / ' + T('planned').toLowerCase()) + tile(s.rpe == null ? '–' : fmt1(s.rpe), 'RPE') + tile(s.feel == null ? '–' : fmt1(s.feel) + ' / 5', T('feel').split(' (')[0]) + tile(Math.round(s.load) || '–', T('load')) + tile(s.mono == null ? '–' : fmt1(s.mono), T('mono')) + tile(s.wx, T('wxdays'));
  h += '</div><h2>' + T('obs') + '</h2><ul class="ins">' + insights(w, P, s, sp, kc).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  h += '<div class="card"><h2>' + T('keyt') + '</h2>';
  if (!kc.length) h += '<div class="empty">' + T('nokeys') + '</div>';
  else { h += '<div class="tw"><table class="t"><tr><th>' + T('date') + '</th><th>' + T('set') + '</th><th>' + T('avg') + '</th><th>' + T('best') + '</th><th>' + T('vsprev') + '</th><th>RPE</th><th>' + T('feel').split(' (')[0] + '</th><th>' + T('wxs') + '</th></tr>';
    kc.forEach(function (k) { h += '<tr><td>' + dm(k.e.d) + '</td><td>' + esc(k.e.t) + '</td><td><b>' + fmtT(k.e.avg) + '</b></td><td>' + fmtT(k.e.best) + '</td><td>' + (k.d == null ? T('first') : '<span class="' + (k.d <= 0 ? 'tu' : 'td') + '">' + (k.d > 0 ? '+' : '−') + Math.abs(k.d).toFixed(2) + '</span>') + (k.e.hit ? ' ⚠' : '') + '</td><td>' + (k.e.rpe == null ? '' : k.e.rpe) + '</td><td>' + (k.e.feel == null ? '' : k.e.feel) + '</td><td>' + esc(condLine(cond(k.e.d, k.e.s))) + '</td></tr>'; }); h += '</table></div>'; }
  var lr = logsOf(w, P.a, P.b).filter(function (l) { return l.rpe != null && l.att !== 'no'; });
  if (lr.length > 1) h += '<div class="lab">RPE 0-10</div>' + lineChart(lr.map(function (l) { return { x: l.d, y: l.rpe, hollow: !!cond(l.d, l.s).hit }; }), { min: 0, max: 10, fmt: function (v) { return String(Math.round(v)); }, label: 'RPE' });
  h += '</div>';
  return h;
}

// ---------------------------------------------------------------- library
var LIBC = {};
function lib() {
  if (LIBC[st.lg]) return LIBC[st.lg]; var m = {};
  plan().days.forEach(function (day) { day.ss.forEach(function (s) { s.secs.forEach(function (sec) { sec.blocks.forEach(function (b) { if (b.k === 'WU' || b.k === 'WD') return; b.g.forEach(function (g) {
    var k = g.fn.replace(/^lac_/, ''), e = m[k] = m[k] || { fn: k, t: g.t, n: 0, dates: [], r: g.r, m: g.m, who: {}, ex: day.d }; e.n++; e.dates.push(day.d); targets(sec, g).forEach(function (w) { e.who[w] = 1; });
  }); }); }); }); });
  return LIBC[st.lg] = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.t.localeCompare(b.t); });
}
function viewLib() {
  var q = st.q.toLowerCase(), today = iso(new Date()), L = lib().filter(function (e) { return !q || (e.t + ' ' + e.r.map(function (r) { return r[2]; }).join(' ')).toLowerCase().indexOf(q) >= 0; });
  var h = '<div class="card"><h2>' + T('libh') + '<small>' + L.length + '</small></h2><input type="text" id="q" placeholder="' + esc(T('search')) + '" value="' + esc(st.q) + '">';
  L.forEach(function (e) { var nx = e.dates.filter(function (d) { return d >= today; })[0];
    h += '<details class="lib-i"><summary>' + esc(e.t) + '<small>' + Object.keys(e.who).map(function (w) { return esc(GN(w)); }).join(' + ') + ' · ' + e.n + ' ' + T('used') + (nx ? ' · ' + T('nextuse') + ' ' + dm(nx) : '') + '</small></summary><div class="calc">' + T('example') + ' ' + dmy(e.ex) + ' · ' + e.m + ' m</div>' + rowsHtml(e.r) + (nx ? '<div><button class="btn sm" data-act="date" data-d="' + nx + '" data-view="day">' + T('day') + ' ' + dm(nx) + ' →</button></div>' : '') + '</details>'; });
  return h + '</div>';
}

// ---------------------------------------------------------------- render + events
var ICON = {
  day: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  athletes: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>',
  reports: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5h18M6 20V11M12 20V4M18 20v-6"/></svg>',
  library: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13.5H8a3 3 0 0 1-3-3V4z"/><path d="M5 17.5a3 3 0 0 1 3-3h11"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3h6v3H9zM9 13l2 2 4-4"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/></svg>'
};
function navItems() {  // [route, label key (top bar), short label key (phone bar)]
  if (!st.role) return [];
  return st.role === 'athlete' ? [['day', 'today', 'today'], ['athletes', 'my', 'myS'], ['profile', 'prof', 'prof']]
    : [['day', 'day', 'day'], ['athletes', 'ath', 'ath'], ['reports', 'rep', 'rep'], ['library', 'lib', 'libS'], ['profile', 'prof', 'prof']];
}
function drawNav() {
  var it = navItems(), bn = document.getElementById('bnav'), wb = document.getElementById('whobtn');
  document.getElementById('tabs').innerHTML = it.filter(function (t) { return t[0] !== 'profile'; }).map(function (t) {   // on wide screens the name chip at the right opens the profile
    return '<a href="#' + t[0] + '" class="' + (st.view === t[0] ? 'on' : '') + '" title="' + esc(T(t[1])) + '">' + T(t[1]) + '</a>'; }).join('');
  bn.hidden = !it.length;
  bn.innerHTML = it.map(function (t) { return '<a href="#' + t[0] + '" class="' + (st.view === t[0] ? 'on' : '') + '" aria-label="' + esc(T(t[1])) + '"' + (st.view === t[0] ? ' aria-current="page"' : '') + '>' + ICON[t[0]] + '<span>' + T(t[2]) + '</span></a>'; }).join('');
  var lb = document.getElementById('lgbtn'); lb.hidden = !EL; lb.textContent = st.lg === 'el' ? 'EN' : (EL ? EL.lgbtn : '');
  wb.hidden = !st.role; wb.textContent = st.role === 'athlete' ? NM(st.me) : T('coach');
  document.documentElement.lang = st.lg;
}
// ---------------------------------------------------------------- coach PIN (a deterrent, not security – see README_BUILD.md)
// settings/coach = { v, algo: 'SHA-256', salt, hash, at }: hash = SHA-256(salt + ':' + pin) in hex, salt random per install.
var PINDOC, pinFails = 0, pinLockUntil = 0;
function pinSet() { return !!(PINDOC && PINDOC.hash && PINDOC.salt); }
function pinMode() {   // what happens when somebody asks for the coach view
  if (PINDOC === undefined) return 'wait';
  return pinSet() ? 'enter' : 'open';   // the PIN is optional: without one the coach view simply opens
}
function hexOf(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
function sha256js(bytes) {   // used only where crypto.subtle is missing (page not served over https)
  var K = [], H = [], i, j, isP = function (n) { for (var f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; }, frac = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
  for (i = 2, j = 0; j < 64; i++) if (isP(i)) { if (j < 8) H[j] = frac(Math.pow(i, 1 / 2)); K[j++] = frac(Math.pow(i, 1 / 3)); }
  var l = bytes.length, n = ((l + 8) >> 6) + 1, w = new Int32Array(n * 16), rr = function (x, k) { return (x >>> k) | (x << (32 - k)); };
  for (i = 0; i < l; i++) w[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
  w[l >> 2] |= 0x80 << (24 - (l % 4) * 8); w[n * 16 - 1] = l * 8;
  for (var b = 0; b < n; b++) {
    var W = new Int32Array(64), a = H.slice();
    for (i = 0; i < 64; i++) {
      if (i < 16) W[i] = w[b * 16 + i]; else { var s0 = rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10); W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0; }
      var S1 = rr(a[4], 6) ^ rr(a[4], 11) ^ rr(a[4], 25), ch = (a[4] & a[5]) ^ (~a[4] & a[6]), t1 = (a[7] + S1 + ch + K[i] + W[i]) | 0, S0 = rr(a[0], 2) ^ rr(a[0], 13) ^ rr(a[0], 22), mj = (a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]), t2 = (S0 + mj) | 0;
      a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
    }
    for (i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0;
  }
  return H.map(function (x) { return ('0000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
}
function sha256(str) {
  var bytes = new TextEncoder().encode(str);
  try { if (window.crypto && crypto.subtle && crypto.subtle.digest) return crypto.subtle.digest('SHA-256', bytes).then(hexOf).catch(function () { return sha256js(bytes); }); } catch (e) {}
  return Promise.resolve(sha256js(bytes));
}
function newSalt() { var a = new Uint8Array(16); try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256); } return hexOf(a); }
function markEver() { if (st.ea) return; st.ea = 1; if (Store.backend === 'local' && Store.writable) Store.put('settings', 'device', { everAthlete: true, at: new Date().toISOString() }).catch(function () {}); }
function enterCoach() { st.role = 'coach'; st.me = null; st.cp = pinSet() ? PINDOC.hash.slice(0, 16) : null; st.pin = null; st.exp = ''; persist(); if (st.view !== 'profile') { st.view = 'day'; window.scrollTo(0, 0); } route(); }
function enterAth(w) { st.role = 'athlete'; st.me = w; st.mn = NM(w); if (WHO().indexOf(w) >= 0) st.who = w; st.cp = null; st.pin = null; st.exp = ''; markEver(); persist(); if (st.view !== 'profile') { st.view = 'day'; window.scrollTo(0, 0); } route(); }
function pinTarget() { return st.pin ? st.pin.target : null; }
function pinCur() { var t = pinTarget(); return t === 'change' ? 'set' : t === 'coach' ? pinMode() : (PINDOC === undefined ? 'wait' : 'enter'); }
function pinHtml() {
  var m = pinCur(), inp = function (id, k) { return '<div class="fld"><label for="' + id + '">' + T(k) + '</label><input class="pin" id="' + id + '" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"></div>'; };
  var locked = st.role === 'coach' && pinTarget() === 'coach', back = locked ? '' : '<button class="btn" data-act="pinback">' + T('pin_back') + '</button>', msg = '<div class="save err" id="pinmsg" role="alert">' + esc(st.pin.msg || '') + '</div>';
  if (m === 'wait') return '<div class="gate"><p>' + T('pin_wait') + '</p><div class="row">' + back + '</div></div>';
  if (m === 'blocked') return '<div class="gate"><h1>' + T('pin_ask_h') + '</h1><p>' + T('pin_ask') + '</p><div class="row">' + back + '</div><p class="calc">' + T('pin_note') + '</p></div>';
  if (m === 'set') return '<div class="gate"><h1>' + T('pin_set_h') + '</h1><p>' + T('pin_set_p') + '</p>' + inp('pin1', 'pin_1') + inp('pin2', 'pin_2') + msg + '<div class="row"><button class="btn pri" data-act="pinok">' + T('pin_ok') + '</button>' + back + '</div><p class="calc">' + T('pin_note') + '</p></div>';
  return '<div class="gate"><h1>' + T('pin_enter_h') + '</h1><p>' + T(pinTarget() === 'coach' ? 'pin_enter_p' : pinTarget() === 'off' ? 'pin_enter_off' : 'pin_enter_ath') + '</p>' + inp('pin1', 'pin_1') + msg + '<div class="row"><button class="btn pri" data-act="pinok">' + T('pin_ok') + '</button>' + back + '</div><details class="calc"><summary>' + T('pin_forgot') + '</summary><p>' + T(Store.backend === 'hosted' ? 'pin_forgot_art' : 'pin_forgot_app') + '</p></details><p class="calc">' + T('pin_note') + '</p></div>';
}
function pinMsg(k) { if (!st.pin) return; st.pin.msg = T(k); var e = document.getElementById('pinmsg'); if (e) e.textContent = st.pin.msg; var i = document.getElementById('pin1'); if (i) { i.value = ''; var j = document.getElementById('pin2'); if (j) j.value = ''; i.focus(); } }
function pinGrant() {
  var t = pinTarget();
  if (t === 'off') { Store.remove('settings', 'coach').then(function () { PINDOC = null; st.pn = 0; enterCoach(); }, function () { pinMsg('nosave'); }); return; }
  st.pn = pinSet() ? 1 : 0;
  if (t && t.indexOf('ath:') === 0) enterAth(t.slice(4)); else enterCoach();
}
function pinOk() {
  var m = pinCur(), e1 = document.getElementById('pin1'), e2 = document.getElementById('pin2'), p1 = e1 ? e1.value : '';
  if (m !== 'set' && m !== 'enter') return;
  if (!/^[0-9]{4,6}$/.test(p1)) { pinMsg('pin_fmt'); return; }
  if (m === 'enter') {
    if (Date.now() < pinLockUntil) { pinMsg('pin_lock'); return; }
    sha256(PINDOC.salt + ':' + p1).then(function (h) { if (pinSet() && h === PINDOC.hash) { pinFails = 0; pinGrant(); } else { if (++pinFails >= 5) { pinFails = 0; pinLockUntil = Date.now() + 60000; } pinMsg('pin_bad'); } });
    return;
  }
  if (!e2 || e2.value !== p1) { pinMsg('pin_nomatch'); return; }
  var change = pinTarget() === 'change';
  Store.get('settings', 'coach').then(function (cur) {   // somebody else may have set one meanwhile (shared database)
    if (!change && cur && cur.hash && cur.salt) { PINDOC = cur; pinMsg('pin_exists'); render(); return; }
    var salt = newSalt();
    return sha256(salt + ':' + p1).then(function (h) { var doc = { v: 1, algo: 'SHA-256', salt: salt, hash: h, at: new Date().toISOString() }; return Store.put('settings', 'coach', doc).then(function () { PINDOC = doc; pinGrant(); }); });
  }).catch(function () { pinMsg('nosave'); });
}
function checkCoach() {   // a remembered coach role is only kept while it matches the PIN in the store
  if (st.pin && pinTarget() === 'coach' && pinMode() === 'open') { enterCoach(); return; }
  if (st.pin && pinTarget() !== 'change' && !pinSet()) st.pin = null;   // nothing to ask for
  if (st.role === 'coach' && pinSet() && st.cp !== PINDOC.hash.slice(0, 16) && !st.pin) st.pin = { target: 'coach' };
  var pn = pinSet() ? 1 : 0; if (pn !== st.pn) { st.pn = pn; persist(); }
  if (plan()) route();
}
function loadSettings() {
  var g = function (id) { try { return Store.get('settings', id).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } };
  g('coach').then(function (d) {
    return (Store.backend === 'local' ? g('device') : Promise.resolve(null)).then(function (dev) {
      if (dev && dev.everAthlete) { st.ea = 1; persist(); } else if (st.ea && Store.backend === 'local' && Store.writable) Store.put('settings', 'device', { everAthlete: true, at: new Date().toISOString() }).catch(function () {});
      PINDOC = d || null; checkCoach();
    });
  });
}
function canManage() { return st.role === 'coach' || (Store.backend === 'local' && !pinSet()); }   // import / delete-all
function ownOnly(o) {   // an athlete's export holds that athlete's entries only
  var out = {}; ['log', 'races', 'quiz'].forEach(function (c) { var src = o.data[c] || {}; Object.keys(src).forEach(function (id) { var d = src[id] || {}; if ((c === 'quiz' ? d.athleteId : d.w) === st.me) { out[c] = out[c] || {}; out[c][id] = d; } }); });
  o.data = out; o.athlete = st.me; return o;
}
function athMay(a, t) {   // what a click may do in athlete mode: nothing that reads or changes somebody else's entries
  if (a === 'who' || a === 'swap' || a === 'unswap' || a === 'swapnb' || a === 'alttab' || a === 'alt' || a === 'wx' || a === 'cnd' || a === 'rgrp' || a === 'ask' || a === 'per' || a === 'pgo') return a === 'per' || a === 'pgo' ? st.view === 'athletes' : false;
  if (a === 'seg') return t.dataset.name.split('~')[2] === st.me;
  if (a === 'rec') return t.dataset.id.split('~')[2] === st.me;
  if (a === 'delrace') return !!RACE[t.dataset.id] && RACE[t.dataset.id].w === st.me;
  if (a === 'imp' || a === 'wipe') return canManage();
  return true;
}
function roleBtns() {
  var h = '<button type="button" data-act="role" data-v="coach" class="' + (st.role === 'coach' ? 'on' : '') + '"><span class="ini">' + T('coachini') + '</span><span>' + T('coachbtn') + '<small>' + T('coachsub') + '</small></span></button>';
  h += '<div class="pick-h">' + T('athbtn') + ' – ' + T('pickname') + '</div>';
  var one = function (w, sub) { h += '<button type="button" data-act="role" data-v="ath:' + esc(w) + '" class="' + (st.role === 'athlete' && st.me === w ? 'on' : '') + '"><span class="ini">' + esc(upper(NM(w)).charAt(0)) + '</span><span>' + esc(NM(w)) + '<small>' + T(sub) + '</small></span></button>'; };
  WHO().forEach(function (w) { one(w, 'athsub'); });
  return h;
}
function viewGate() { return '<div class="gate"><h1>' + T('who_q') + '</h1><p>' + T('who_p') + '</p><div class="pick">' + roleBtns() + '</div><p class="calc">' + T('gatenote') + '</p></div>'; }
function canShare() { return Store.backend === 'local' && (Store.isNative() || typeof navigator.share === 'function'); }
function viewProfile() {
  var loc = Store.backend === 'local', where = Store.backend === 'hosted' ? 'where_art' : loc ? (Store.durable === 'memory' ? 'where_mem' : 'where_loc') : 'where_none', dis = db ? '' : ' disabled';
  var h = (window.ThemisGitHub && st.role === 'coach' ? window.ThemisGitHub.card(st.lg) : '') + '<div class="card"><h2>' + T('p_role') + '</h2><div class="pick">' + roleBtns() + '</div><div class="calc">' + T('gatenote') + '</div></div>', pinCard = '';
  if (st.role === 'coach') pinCard = '<details class="card pinbox"' + (st.pinOpen ? ' open' : '') + '><summary><h2>' + T('p_pin_opt') + '</h2></summary><div class="calc">' + T('pin_plain') + '</div><div class="calc">' + T('pin_note') + '</div>' + '<div class="calc">' + T('pin_none') + '</div>' + (pinSet() ? '<div class="row"><button class="btn" data-act="pinchg">' + T('pin_change') + '</button><button class="btn" data-act="pinoff">' + T('pin_off') + '</button></div>' : Store.writable ? '<div class="row"><button class="btn" data-act="pinchg">' + T('pin_on') + '</button></div>' : '') + '<details class="calc"><summary>' + T('pin_forgot') + '</summary><p>' + T(Store.backend === 'hosted' ? 'pin_forgot_art' : 'pin_forgot_app') + '</p></details></details>';
  if (EL) h += '<div class="card"><h2>' + T('p_lang') + '</h2><div><span class="seg"><button type="button" data-act="lang" data-v="el" class="' + (st.lg === 'el' ? 'on' : '') + '">' + esc(EL.langname) + '</button><button type="button" data-act="lang" data-v="en" class="' + (st.lg === 'en' ? 'on' : '') + '">English</button></span></div></div>';
  h += '<div class="card"><h2>' + T('p_data') + '</h2><div class="note' + (where === 'where_mem' ? ' warn' : '') + '">' + T(where) + '</div>';
  h += '<div class="fld"><span class="lab">' + T('exp') + '</span><span class="calc">' + T(st.role === 'athlete' ? 'ownexp' : 'exph') + '</span></div><div class="row"><button class="btn pri" data-act="mkexp">' + T('mkexp') + '</button>';
  if (st.exp) h += '<button class="btn" data-act="copyexp">' + T('copy') + '</button>' + (canShare() ? '<button class="btn" data-act="shareexp">' + T('share') + '</button>' : '') + '<span class="calc">' + T('nrec', { n: st.expN }) + '</span>';
  h += '</div>';
  if (st.exp) h += '<textarea class="io" id="exptext" readonly aria-label="' + T('exp') + '">' + esc(st.exp) + '</textarea>';
  if (!canManage()) h += '<div class="calc">' + T('lockdata') + '</div>'; else {
  h += '<div class="fld"><label for="imptext">' + T('imp') + '</label><span class="calc">' + T('imph') + '</span><textarea class="io" id="imptext" spellcheck="false" autocomplete="off"' + dis + '>' + esc(st.imp || '') + '</textarea></div>';
  h += '<div class="row"><label class="btn" for="impfile">' + T('impfile') + '</label><input type="file" id="impfile" accept=".json,.txt,application/json,text/plain" hidden' + dis + '><button class="btn pri" data-act="imp" data-mode="merge"' + dis + '>' + T('impmerge') + '</button><button class="btn danger" data-act="imp" data-mode="replace"' + dis + '>' + (st.ask === 'replace' ? T('wipeq') : T('imprepl')) + '</button></div>';
  if (loc) h += '<div class="row"><button class="btn danger" data-act="wipe">' + (st.ask === 'wipe' ? T('wipeq') : T('wipe')) + '</button></div>';
  }
  h += '<div class="save' + (st.ioErr ? ' err' : '') + '" id="iomsg" role="status">' + esc(st.ioMsg || '') + '</div></div>';
  h += pinCard;
  var ds = plan().days, stn = Store.backend === 'hosted' ? 'st_art' : loc ? (Store.durable === 'idb' ? 'st_idb' : Store.durable === 'ls' ? 'st_ls' : 'st_mem') : 'st_none';
  h += '<div class="card"><h2>' + T('about') + '</h2><dl class="kv"><dt>Themis Swim LAB</dt><dd>' + T('ver') + ' ' + esc(BUILD.version || '') + '</dd><dt>' + T('planrange') + '</dt><dd>' + dmy(ds[0].d) + ' – ' + dmy(ds[ds.length - 1].d) + '</dd><dt>' + T('storage') + '</dt><dd>' + T(stn) + '</dd></dl><div class="calc">' + T('privline') + '</div></div>';
  return h;
}
function render() {
  dirty = false; chartSeq = 0; CH = {};
  if (!plan()) return;
  drawNav();
  var app = document.getElementById('app'), y = window.scrollY, ae = document.activeElement, aid = ae && ae.id;
  if (st.pin) { app.innerHTML = pinHtml(); var p1 = document.getElementById('pin1'); if (p1) p1.focus(); return; }
  if (!st.role) { app.innerHTML = viewGate(); return; }
  app.innerHTML = st.view === 'athletes' ? viewAth() : st.view === 'reports' ? viewRep() : st.view === 'library' ? viewLib() : st.view === 'profile' ? viewProfile() : viewDay();
  if (aid === 'q' || aid === 'nbq') { var e = document.getElementById(aid); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }
  window.scrollTo(0, y);
}
function ioMsg(m, err) { st.ioMsg = m; st.ioErr = !!err; var e = document.getElementById('iomsg'); if (e) { e.textContent = m; e.className = 'save' + (err ? ' err' : ''); } }
function selectExp() { var ta = document.getElementById('exptext'); if (!ta) return false; try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); return true; } catch (e) { return false; } }
function logDoc(d, s, w) { var id = logId(d, s, w); if (!LOG[id]) LOG[id] = { d: d, s: s, w: w }; var l = LOG[id]; l.d = d; l.s = s; l.w = w; return l; }
function loadAlt() { if (ALT[st.lg] || st.altLoading) return; st.altLoading = true; getJson('alt-' + st.lg + '.json').then(function (j) { ALT[st.lg] = j; st.altLoading = false; render(); }, function () { st.altLoading = false; }); }
document.addEventListener('click', function (ev) {
  if (ev.target.id === 'datepick') { try { ev.target.showPicker(); } catch (e) {} return; }
  var rh = ev.target.closest('.rec > h3'); if (rh) { if (rh.dataset.act === 'cnd') { st.openRec['c~' + rh.dataset.id] = false; render(); return; } var rn = rh.parentNode.querySelector('[data-name]'); if (rn) { st.openRec[rn.dataset.name.split('~').slice(0, 3).join('~')] = false; render(); } return; }   // tap the title of an open record box to shut it
  var t = ev.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act;
  if (st.role === 'athlete' && !athMay(a, t)) return;
  if (a === 'pinok') { pinOk(); return; }
  if (a === 'pinback') { if (st.role === 'coach' && pinSet() && st.cp !== PINDOC.hash.slice(0, 16)) return; st.pin = null; route(); return; }
  if (a === 'pinoff') { if (st.role === 'coach' && pinSet()) { st.pin = { target: 'off' }; render(); window.scrollTo(0, 0); } return; }
  if (a === 'pinchg') { if (st.role === 'coach' && Store.writable) { st.pin = { target: 'change' }; render(); window.scrollTo(0, 0); } return; }
  if (a !== 'delrace') st.delAsk = null;
  if (a !== 'imp' && a !== 'wipe') st.ask = null;
  if (a === 'go') { var i = plan().days.indexOf(dayOf(st.date)) + +t.dataset.n; if (plan().days[i]) st.date = plan().days[i].d; }
  else if (a === 'today') st.date = clampDate(iso(new Date()));
  else if (a === 'date') { st.date = t.dataset.d; if (t.dataset.view) location.hash = t.dataset.view; }
  else if (a === 'who') { st.who = t.dataset.v; persist(); }
  else if (a === 'rgrp') { var rd = DAY.roster = DAY.roster || {}; rd.groups = rd.groups || {}; rd.groups[t.dataset.w] = t.dataset.v; touch('day', 'roster', rd); }
  else if (a === 'cnd') { st.openRec['c~' + t.dataset.id] = !st.openRec['c~' + t.dataset.id]; }
  else if (a === 'per') { st.per = t.dataset.v; }
  else if (a === 'pgo') { var P = period(); st.perKey = st.per === 'week' ? addD(P.a, 7 * +t.dataset.n) : iso(new Date(pd(P.a).getFullYear(), pd(P.a).getMonth() + +t.dataset.n, 1)); }
  else if (a === 'alt') { st.openAlt[t.dataset.id] = !st.openAlt[t.dataset.id]; loadAlt(); loadNb(); }
  else if (a === 'more') { st.more = !st.more; }
  else if (a === 'rec') { st.openRec[t.dataset.id] = true; }
  else if (a === 'sview') { st.sv[t.dataset.id] = t.dataset.v; }
  else if (a === 'alttab') { st.altTab[t.dataset.id] = t.dataset.v; loadAlt(); loadNb(); }
  else if (a === 'swap' || a === 'unswap' || a === 'swapnb') {
    var id = t.dataset.id, parts = id.split('~'), day = dayOf(parts[0]), s = day.ss[+parts[2]], hit = null;
    s.secs.forEach(function (sec) { sec.blocks.forEach(function (b) { if (b.bi === +parts[3] && b.g[+parts[4]] && !hit) { var g = b.g[+parts[4]]; var ak = altKey(parts[0], s.s, targets(sec, g)[0], b.bi); if (st.hasAlt[ak] || a !== 'swap') hit = { sec: sec, b: b, g: g, ak: ak }; } }); });
    if (!hit) return;
    var alt = a === 'swap' ? ALT[st.lg][hit.ak][+t.dataset.ai] : null;
    if (a === 'swapnb') { var nx = (NB || []).filter(function (x) { return x.id === t.dataset.nb; })[0]; if (!nx) return; alt = { fn: nx.id, t: nbTitle(nx), m: nx.m != null ? nx.m : 0, key: '', r: nbRows(nx), nb: 1, mu: nx.m == null ? 1 : 0 }; }
    targets(hit.sec, hit.g).forEach(function (w) { var l = logDoc(parts[0], s.s, w); l.swap = l.swap || {}; if (alt) { l.swap[hit.b.bi] = { fn: alt.fn, t: alt.t, m: alt.m, key: alt.key, r: alt.r, lg: st.lg }; if (alt.targets) l.swap[hit.b.bi].tg = alt.targets; if (alt.sendoff2 || alt.so2) l.swap[hit.b.bi].so2 = alt.sendoff2 || alt.so2; if (alt.nb) { l.swap[hit.b.bi].nb = 1; if (alt.mu) l.swap[hit.b.bi].mu = 1; } } else delete l.swap[hit.b.bi]; if (l.sets) delete l.sets[hit.b.bi]; touch('log', logId(parts[0], s.s, w), l);
      REC(w).forEach(function (m) { var ml = LOG[logId(parts[0], s.s, m)]; if (m !== w && ml && ml.sets && ml.sets[hit.b.bi]) { delete ml.sets[hit.b.bi]; touch('log', logId(parts[0], s.s, m), ml); } }); });
    st.openAlt[id] = false;
  }
  else if (a === 'seg') { var n = t.dataset.name.split('~'), l = logDoc(n[0], n[1], n[2]), f = n[3], v = f === 'att' ? t.dataset.v : +t.dataset.v; if (l[f] === v) delete l[f]; else l[f] = v; touch('log', logId(n[0], n[1], n[2]), l); }
  else if (a === 'wx') { var cs = t.dataset.id.split('~'), c = condDoc(cs[0], cs[1]); c.wx = c.wx || []; var k = c.wx.indexOf(t.dataset.v); if (k >= 0) c.wx.splice(k, 1); else c.wx.push(t.dataset.v); touch('day', cid(cs[0], cs[1]), c); }
  else if (a === 'addrace') { var sec = parseTimes(document.getElementById('r_t').value)[0]; if (!sec) { document.getElementById('r_t').focus(); return; } var rid = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); RACE[rid] = { w: st.who, d: document.getElementById('r_d').value, ev: document.getElementById('r_ev').value, meet: document.getElementById('r_meet').value, sec: sec }; touch('races', rid, RACE[rid]); }
  else if (a === 'delrace') { if (st.delAsk !== t.dataset.id) st.delAsk = t.dataset.id; else { var did = t.dataset.id; delete RACE[did]; st.delAsk = null; if (db) Store.remove('races', did).catch(function () { setSave(T('nosave'), true); }); } }
  else if (a === 'role') {
    var rv = t.dataset.v;
    if (rv === 'coach') { if (st.role === 'coach') return; if (pinMode() === 'open') enterCoach(); else { st.pin = { target: 'coach' }; render(); window.scrollTo(0, 0); } }
    else if (WHO().indexOf(rv.slice(4)) >= 0 && !(st.role === 'athlete' && st.me === rv.slice(4))) { if (st.role === 'athlete' && pinSet()) { st.pin = { target: rv }; render(); window.scrollTo(0, 0); } else enterAth(rv.slice(4)); }
    return;
  }
  else if (a === 'lang') { if (st.lg !== t.dataset.v) { st.lg = t.dataset.v; st.want = st.lg; st.lgx = 1; persist(); loadPlan(); } return; }
  else if (a === 'mkexp') { Store.exportAll().then(function (o) { if (st.role === 'athlete') o = ownOnly(o); var n = 0; Object.keys(o.data).forEach(function (c) { n += Object.keys(o.data[c]).length; }); st.exp = JSON.stringify(o); st.expN = n; ioMsg(n ? '' : T('nodata')); render(); }, function () { ioMsg(T('nosave'), true); }); return; }
  else if (a === 'copyexp') {
    var fb = function () { var ok = false; if (selectExp()) { try { ok = document.execCommand('copy'); } catch (e) {} } ioMsg(T(ok ? 'copied' : 'copyfail'), !ok); };
    try { navigator.clipboard.writeText(st.exp).then(function () { ioMsg(T('copied')); }, fb); } catch (e) { fb(); }
    return;
  }
  else if (a === 'shareexp') {
    var pay = { title: 'Themis Swim LAB', text: st.exp };
    try { (Store.isNative() ? Store.native('Share', 'share', { title: pay.title, text: pay.text, dialogTitle: T('share') }) : navigator.share(pay)).catch(function () {}); } catch (e) { selectExp(); }
    return;
  }
  else if (a === 'imp') {
    var mode = t.dataset.mode, obj = null; try { obj = JSON.parse(st.imp || ''); } catch (e) {}
    if (!obj || obj.app !== 'themis-swim-lab') { st.ask = null; ioMsg(T('imperr'), true); render(); return; }
    if (mode === 'replace' && st.ask !== 'replace') { st.ask = 'replace'; render(); return; }
    st.ask = null;
    Store.importAll(obj, mode).then(function (n) { st.imp = ''; st.exp = ''; ioMsg(T('impok', { n: n })); render(); }, function () { ioMsg(T('imperr'), true); render(); });
    return;
  }
  else if (a === 'wipe') { if (st.ask !== 'wipe') st.ask = 'wipe'; else { st.ask = null; Store.wipe().then(function () { st.exp = ''; ioMsg(T('wiped')); render(); }, function () { ioMsg(T('nosave'), true); }); return; } }
  render();
});
document.addEventListener('input', function (ev) {
  var t = ev.target, k = t.dataset && t.dataset.in; if (t.id === 'q') { st.q = t.value; render(); return; } if (t.id === 'nbq') { st.nbq = t.value; render(); return; } if (t.id === 'imptext') { st.imp = t.value; return; } if (!k) return;
  if (st.role === 'athlete' && !((k === 'set' || k === 'note' || k === 'extra') && t.dataset.base.split('~')[2] === st.me)) return;
  if (k === 'set' || k === 'note' || k === 'extra') {
    var n = t.dataset.base.split('~'), l = logDoc(n[0], n[1], n[2]);
    if (k === 'note') l.note = t.value; else if (k === 'extra') l.extra = t.value;
    else { var bi = t.dataset.bi, kb = keyBlocks(n[0], dayOf(n[0]).ss.filter(function (s) { return s.s === n[1]; })[0], n[2]).filter(function (x) { return String(x.bi) === bi; })[0]; l.sets = l.sets || {}; if (t.value.trim()) l.sets[bi] = { raw: t.value, fn: kb.fn, t: kb.t, key: kb.key }; else delete l.sets[bi]; var c = document.getElementById('c_' + t.dataset.base + '_' + bi); if (c) c.textContent = calcTxt(stats(t.value)); }
    touch('log', logId(n[0], n[1], n[2]), l);
  } else if (t.dataset.cs) { var cs = t.dataset.cs.split('~'), c2 = condDoc(cs[0], cs[1]); if (k === 'air' || k === 'water') { if (t.value === '') delete c2[k]; else c2[k] = +t.value; } else if (k === 'hit') c2.hit = t.checked; else if (k === 'dnote') c2.note = t.value; touch('day', cid(cs[0], cs[1]), c2); }
});
document.addEventListener('change', function (ev) {
  var t = ev.target; if (t.id === 'datepick' && t.value) { st.date = clampDate(t.value); render(); } else if (t.id === 'fam') { st.fam[st.who] = t.value; render(); } else if (t.id === 'nbg') { st.nbg = t.value; render(); }
  else if (t.id === 'impfile' && canManage() && t.files && t.files[0]) { var fr = new FileReader(); fr.onload = function () { st.imp = String(fr.result || ''); render(); }; fr.readAsText(t.files[0]); }
});
document.addEventListener('focusout', function () { setTimeout(function () { if (dirty) softRender(); }, 50); });
document.getElementById('lgbtn').addEventListener('click', function () { if (!EL) return; st.lg = st.lg === 'el' ? 'en' : 'el'; st.want = st.lg; st.lgx = 1; persist(); loadPlan(); });
var tipEl = null;
document.addEventListener('pointermove', function (ev) {
  var c = ev.target.closest && ev.target.closest('.chart'); if (tipEl && (!c || tipEl.parentNode !== c)) { tipEl.remove(); tipEl = null; } if (!c) return;
  var pts = CH[c.dataset.ch], sv = c.querySelector('svg'); if (!pts || !pts.length || !sv) return; var r = sv.getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width, best = pts[0];   // measured on the drawing: the box may scroll sideways on phones
  pts.forEach(function (p) { if (Math.abs(p.px - fx) < Math.abs(best.px - fx)) best = p; });
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; c.appendChild(tipEl); }
  tipEl.textContent = best.tip; tipEl.style.left = (Math.min(Math.max(best.px * 100, 12), 88) / 100 * r.width) + 'px'; tipEl.style.top = (Math.max(best.py * 100, 16) / 100 * r.height) + 'px';
});
function clampDate(d) { var ds = plan().days; if (d < ds[0].d) return ds[0].d; if (d > ds[ds.length - 1].d) return ds[ds.length - 1].d; return d; }
function route() {
  var h = (location.hash || '').replace('#', ''), toConn = h === 'connect' && !!window.ThemisGitHub; if (toConn) h = 'profile';
  var ok = st.role === 'athlete' ? ['day', 'athletes', 'profile'] : ['day', 'athletes', 'reports', 'library', 'profile'], v = ok.indexOf(h) >= 0 ? h : 'day';
  if (st.role === 'athlete') st.who = st.me;
  if (v !== st.view) { st.view = v; var hb = document.getElementById('hdbig'); window.scrollTo(0, Math.min(window.scrollY, hb ? hb.offsetHeight : 0)); }   // new section starts at its top, header stays collapsed
  render();
  if (toConn) setTimeout(function () { var c = document.getElementById('ghcard'), hd = document.getElementById('hd'); if (c) { window.scrollTo(0, Math.max(0, c.getBoundingClientRect().top + window.scrollY - (hd ? hd.offsetHeight : 0) - 8)); var t = document.getElementById('gh-token'); if (t) try { t.focus({ preventScroll: true }); } catch (e) {} } }, 60);
}
window.addEventListener('hashchange', route);
document.addEventListener('toggle', function (ev) { if (ev.target && ev.target.classList && ev.target.classList.contains('pinbox')) st.pinOpen = ev.target.open; }, true);
function loadPlan() {
  var lg = st.lg; if (PLAN[lg]) { route(); return; }
  getJson('plan-' + lg + '.json').then(function (j) {
    var sb = document.getElementById('hdsub'), pv = priv(); if (sb) sb.textContent = j.demo ? 'Demo' : (pv.subtitle || sb.textContent);
    PLAN[lg] = j; IDX[lg] = {}; j.days.forEach(function (d) { IDX[lg][d.d] = d; }); ATHS[lg] = scanAth(j, lg);
    if (WHO().indexOf(st.who) < 0) st.who = WHO()[0]; if (st.role === 'athlete' && WHO().indexOf(st.me) < 0) { st.role = 'coach'; st.me = null; }
    if (!st.date) st.date = clampDate(iso(new Date()));
    route();
  }, function () { document.getElementById('app').innerHTML = '<div class="note warn">The plan could not be loaded. Reload the page.</div>'; });
}
function loadAltIndex() { getJson('alt-index.json').then(function (j) { st.hasAlt = {}; j.forEach(function (k) { st.hasAlt[k] = 1; }); if (plan()) render(); }, function () { st.hasAlt = {}; }); }
// the data connection (github-sync.js, public web app only) calls these after it pulled new data or new records
function syncLocale() {   // public web app: the Greek locale arrives with (and leaves with) the private data
  var g = window.ThemisGitHub; if (!g) return;
  if ((g.el || null) !== EL) setEL(g.el || null);
  st.lg = EL ? (st.want || ((g.priv || {}).lang === 'en' ? 'en' : 'el')) : 'en';
}
window.TSLApp = { reload: function () { syncLocale(); PLAN = {}; ALT = {}; IDX = {}; ATHS = {}; NB = null; nbLoading = false; st.altLoading = false; loadAltIndex(); loadPlan(); }, render: function () { if (plan()) softRender(); },
  remote: function (col, id, doc) { var m = { log: LOG, day: DAY, races: RACE, reports: REP }[col]; if (!m) return; editing[col + '/' + id] = false; if (doc == null) delete m[id]; else m[id] = doc; if (plan()) softRender(); },   // a newer copy of a record arrived from the repository
  lang: function () { return st.lg; }, esc: esc };
(window.ThemisGitHub ? window.ThemisGitHub.ready() : Promise.resolve()).then(function () { syncLocale(); loadAltIndex(); loadPlan(); });
Store.init().then(function () {
  db = Store.writable; loadSettings(); if (!db) { st.noDb = true; if (plan()) render(); return; }
  if (Store.backend === 'hosted') setTimeout(function () { if (!ready) { slow = true; softRender(); } }, 10000);
  sub('log', LOG); sub('day', DAY); sub('races', RACE); sub('reports', REP);
  if (plan()) render();
}, function () { st.noDb = true; PINDOC = null; checkCoach(); });
(function () {  // the tall brand band scrolls away; mark the header as "stuck" so the compact lockup fades in
  var hd = document.getElementById('hd'), big = document.getElementById('hdbig');
  if (!hd || !big || !('IntersectionObserver' in window)) { if (hd) hd.classList.add('stuck'); return; }
  new IntersectionObserver(function (es) { hd.classList.toggle('stuck', !es[es.length - 1].isIntersecting); }, { threshold: 0, rootMargin: '-2px 0px 0px 0px' }).observe(big);
})();
})();
