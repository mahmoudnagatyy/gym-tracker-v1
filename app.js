// app.js: home, logging and the finish. The data layer is core.js, the motion is fx.js, the files are media.js,
// every other page is screens.js, and boot.js starts it all.
// Two rules on the logging screen: a set that matches last time costs one tap, always in the same place,
// and today's numbers are written once, in the set you are on. Everything else on the screen stays quiet.
const $ = q => document.querySelector(q);
const app = $('#app'), sheetEl = $('#sheet'), live = $('#live');
const DRAFT = 'kinetic_axis_draft';
const S = { view: COACH ? 'clients' : 'home', arg: null, back: null, seg: 'lifts', range: 30, client: null, find: '', pick: null, sheet: null, done: null, at: 0, pal: BRAND.key, q: '', txt: '', flip: false, keep: false, hold: null, note: '', del: null };
let D = null;                                   // the workout in progress, saved on every change

const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { train: svg('<path d="M3 12h18M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5"/>'), chart: svg('<path d="M5 20v-6M12 20V5M19 20v-9"/>'), drop: svg('<path d="M12 3.5c4 4.6 6 7.6 6 10.3A6 6 0 0 1 6 13.8c0-2.7 2-5.7 6-10.3z"/>'), ppl: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c0-4 2.4-6 6-6s6 2 6 6M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.6c2 .8 3 2.6 3 5.4"/>'), me: svg('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c.6-4.2 3.4-6.3 7.5-6.3s6.9 2.1 7.5 6.3"/>'), up: svg('<path d="M5 15l7-7 7 7"/>'), note: svg('<path d="M5 4h14v12l-4 4H5zM9 9h6M9 13h4"/>'), send: svg('<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v8h14v-8"/>'), body: svg('<circle cx="12" cy="5.5" r="2.5"/><path d="M5 9.5h14M9 9.5v11M15 9.5v11M9 15h6"/>'), minus: svg('<path d="M5 12h14"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), l: svg('<path d="M15 5l-7 7 7 7"/>'), r: svg('<path d="M9 5l7 7-7 7"/>'), d: svg('<path d="M5 9l7 7 7-7"/>'), ok: svg('<path d="M5 13l4.5 4.5L19 7"/>'), dots: svg('<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), pen: svg('<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.8z"/><path d="M13 20h7"/>'), swap: svg('<path d="M7 4L3.5 7.5 7 11M4 7.5h13M17 13l3.5 3.5L17 20M20 16.5H7"/>'), list: svg('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'), pause: svg('<path d="M9 6v12M15 6v12"/>'), clock: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'), down: svg('<path d="M12 4v14M6 12.5l6 6 6-6"/>'), slow: svg('<path d="M4 15c2.5-8 5.5-8 8 0s5.5 8 8 0"/>'), half: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M12 8l5 0M12 12h8M12 16h5"/>'), name: svg('<path d="M5 6h14M12 6v13M9 19h6"/>'), undo: svg('<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9"/>'), cam: svg('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>'), play: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', bin: svg('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>'), link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3L11.8 6.5M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>') };
// A button that can't be used right now says why when it is tapped, instead of doing nothing.
const off = (is, why) => is ? ` aria-disabled="true" data-why="${esc(why)}"` : '';
const plural = (n, w, m) => `${n} ${n === 1 ? w : m || w + 's'}`;
const clock = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const nice = s => { const t = parseYmd(s); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); };
const ago = s => { const n = Math.round((parseYmd(ymd(new Date())) - parseYmd(s)) / 864e5); return n === 0 ? 'today' : n === 1 ? 'yesterday' : n > 1 && n < 14 ? n + ' days ago' : dayOf(s); };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

// --- helpers on the draft --------------------------------------------------------------
const planned = ex => Math.max(1, num(ex.sets && !Array.isArray(ex.sets) ? ex.sets : 0) || num(ex.maxSets) || (ex.base || []).length || 3);
const cur = () => D.exercises[D.active];
const prevOf = ex => Data.last(ex.name, Data.workout(D.type), D.editing ? D.id : null) || { sets: [], date: null };
// An exercise added while training has no plan: there is always one more set to log while you are on it, and none is ever missing.
const target = ex => ex.free ? Math.max(1, ex.sets.length + (ex === cur() ? 1 : 0)) : Math.max(num(ex.maxSets) || 1, ex.sets.length);
const plan = ex => ex.free ? Math.max(full(ex), ex === cur() ? 0 : 1) : target(ex);
const full = ex => doneSets(ex).filter(s => !s.open).length;                 // sets with every part done
const openIdx = ex => { for (let i = 0; i < target(ex); i++) if (!isDone(ex.sets[i]) || ex.sets[i].open) return i; return -1; };
const mates = ex => ex.ss ? D.exercises.filter(e => e.ss === ex.ss) : [ex];
const total = () => D.exercises.reduce((n, e) => n + plan(e), 0), logged = () => D.exercises.reduce((n, e) => n + full(e), 0);
const save = () => { if (D) { D.savedAt = Date.now(); if (!Store.set(DRAFT, D) && Vault.state !== 'on' && !S.warned) { S.warned = true; setTimeout(() => toast('This browser isn’t saving. Keep the page open until you finish'), 50); } } else Store.del(DRAFT); };   // on this phone, on every change
const step = x => { const q = { w: num(x.w), r: x.r == null ? null : x.r }; if (num(x.sec)) q.sec = num(x.sec); if (x.side) q.side = x.side; if (x.slow) q.slow = true; if (x.b != null) q.b = num(x.b); return q; };

// What changed against the same set last time, in the fewest words.
// Up or down is decided by the volume of the whole set (see cmpSet), and the words say by how much.
const volText = v => few(Math.round(v * 10) / 10), unknown = s => stepsOf(s).some(x => x.r == null && !num(x.sec));
function gain(c, p) {
  if (!p || !isDone(c) || !num(c.sec) !== !num(p.sec)) return null; if (unknown(p) || unknown(c)) return null;       // a number that was never written down: nothing fair to compare
  const d = cmpSet(c, p); if (Math.abs(d) < .004) return { same: true, text: 'Same' };
  const a = scoreOf(c), b = scoreOf(p), up = d > 0, tag = (n, u) => ({ up, by: Math.abs(n), u, text: `${up ? '+' : '−'}${u === 'vol' ? volText(Math.abs(n)) + ' kg volume' : u === 'rep' ? plural(Math.abs(n), 'rep') : u === 's' ? Math.abs(n) + ' s' : kg(Math.abs(n)) + ' kg'}` });
  const dv = a.v - b.v, ds = total1(c, x => x.sec) - total1(p, x => x.sec), dw = Math.max(...stepsOf(c).map(x => num(x.w))) - Math.max(...stepsOf(p).map(x => num(x.w)));
  if (a.k !== b.k) return tag(dw || ds, dw ? 'kg' : 's'); if (Math.abs(dv) < .004) return tag(ds, 's'); if (a.k === 4) return tag(dv, 'vol'); if (a.k === 3) return tag(dv, 'rep');
  return ds && ds > 0 === up ? tag(ds, 's') : dw ? tag(dw, 'kg') : tag(ds, 's');
}
const wins = ex => { const p = prevOf(ex).sets; return ex.sets.filter((s, i) => { const g = gain(s, p[i]); return g && g.up; }).length; };

// --- the flow ----------------------------------------------------------------------------
let AC = null, lock = null, lastTap = 0;
function wake() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function beep() {
  try { navigator.vibrate && navigator.vibrate([180, 90, 180]); } catch (e) {}
  if (!AC || !Data.settings.sound) return;
  try { [0, .22].forEach((t, i) => { const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + t; o.frequency.value = i ? 990 : 740; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.3, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .18); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + .2); }); } catch (e) {}
}
async function awake(on) { try { if (on && !lock && navigator.wakeLock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } else if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; } }

function start(id) {
  const t = Data.workout(id); if (!t) return; wake(); gone = null;
  D = { id: 's' + Date.now(), type: t.id, typeLabel: t.label, date: ymd(new Date()), time: new Date().toTimeString().slice(0, 5), startMs: Date.now(), bw: null, active: 0,
    exercises: t.exercises.map(e => { const m = metaOf(e.name) || {}; return { name: e.name, primary: e.primary || m.primary || 'Other', secondary: e.secondary || m.secondary || 'General', ss: e.ss || null, reps: e.reps || '8-12', maxSets: planned(e), sets: [], notes: '', ...(e.kg ? { kg: e.kg } : {}), ...(e.rest ? { rest: e.rest } : {}), ...(e.tip ? { tip: e.tip } : {}) }; }) };
  if (D.exercises.length) fill(); else { S.sheet = 'add'; S.q = ''; S.keep = true; } S.view = 'log'; awake(true); save(); render(); if (!D.exercises.length) focusQ();
}
const focusQ = () => { const q = $('#q'); if (q) q.focus({ preventScroll: true }); };
// The next set starts as the same set last time; with no last time, as the set just done.
// A pad step carries d (done today) and x (skipped today); a set with parts still to come keeps them in `open`.
function fill(at) {
  const ex = cur(); if (!ex) { D.pad = null; return; } let i = at != null ? at : openIdx(ex); const all = i < 0; if (all) i = target(ex) - 1; S.hold = null;
  const now = ex.sets[i], done = isDone(now), half = done && now.open, p = prevOf(ex).sets, ref = done ? now : p[i] || ex.sets[i - 1] || p[p.length - 1];
  let steps = ref ? stepsOf(ref).map(step) : [{ w: num(ex.kg), r: parseInt(ex.reps) || 10 }]; if (done) steps.forEach(x => { x.d = true; });
  steps = Two.next(ex.name, steps); if (half) steps = steps.concat(now.open.map(x => Object.assign(step(x), x.x ? { x: true } : {})));
  D.pad = { i, k: 0, steps, edit: done && !half && !all, rest: all, rpe: done ? now.rpe || null : null }; if (half) D.pad.k = Math.max(0, nextPart(D.pad));
}
const nextPart = (p, from) => { const n = p.steps.length; for (let j = 0; j < n; j++) { const k = ((from || 0) + j) % n; if (!p.steps[k].d && !p.steps[k].x) return k; } return -1; };
// Put one set in its place. Used by the button, the keyboard and the writing box alike.
function put(ex, i, steps, rpe, edit, now, open) {
  const old = ex.sets[i], more = old && old.open, m = steps[0], s = Object.assign(step(m), { r: m.sec ? 0 : num(m.r), rpe: rpe || null, at: edit || more ? (old || {}).at || null : D.editing ? null : new Date().toISOString() });
  if (steps.length > 1) s.drops = steps.slice(1).map(x => Object.assign(step(x), x.sec ? { r: 0 } : {}));
  if (edit || more) { if (old && old.restMs) s.restMs = old.restMs; if (old && old.gp) s.gp = old.gp; if (old && old.rd) s.rd = old.rd; } else if (!D.editing && D.lastLogAt && now - D.lastLogAt < 9e5) s.restMs = now - D.lastLogAt;
  if (open && open.length && !more && !edit && s.restMs) s.gp = steps.length;
  if (open && open.length) s.open = open.map(x => Object.assign(step(x), x.x ? { x: true } : {}));
  while (ex.sets.length < i) ex.sets.push({ w: 0, r: 0, rpe: null });
  ex.sets[i] = s; ex.maxSets = Math.max(ex.maxSets, i + 1); return s;
}
const valid = x => num(x.r) > 0 || num(x.sec) > 0;
const drop = () => { const a = document.activeElement; if (a && a.blur && a !== document.body) a.blur(); };
// The main button: this part, with its own numbers. Rest starts when the last part is in.
function log(all) {
  const now = Date.now(); if (now - lastTap < 350) return; lastTap = now; wake(); if (S.hold) return stopHold();
  const ex = cur(), p = D.pad, m = p.steps[p.k];
  if (all === true ? !valid(p.steps[0]) : !valid(m)) return typeIn(m.sec != null ? 'sec' : 'r');
  drop();
  if (p.edit) { if (!valid(p.steps[0])) { p.k = 0; render(); return typeIn('r'); } put(ex, p.i, p.steps, p.rpe, true, now); return after(ex, [p.i], true, now); }
  if (all === true) p.steps.forEach(x => { if (!x.x) x.d = true; }); else { m.d = true; delete m.x; }
  settle(ex, p, p.k, now);
}
function settle(ex, p, k, now) {
  const got = p.steps.filter(x => x.d), left = p.steps.filter(x => !x.d);
  if (!left.some(x => !x.x)) { if (!got.length) { fill(); return render(); } put(ex, p.i, got, p.rpe, false, now); return after(ex, [p.i], false, now); }
  const m = p.steps[k], was = m && m.d, ref = stepsOf(prevOf(ex).sets[p.i] || {})[k], g = was && ref ? gain(m, Object.assign({}, ref, { drops: null })) : null;
  if (got.length) { const s = put(ex, p.i, got, p.rpe, false, now, left); s.open = left.map(x => Object.assign(step(x), x.x ? { x: true } : {})); } else if (ex.sets[p.i]) ex.sets[p.i] = { w: 0, r: 0, rpe: null };
  if (was) D.rest = null; p.k = Math.max(0, nextPart(p, k + 1)); save(); live.textContent = was ? `Part ${k + 1} saved. Next: ${stepText(p.steps[p.k])}` : `Next: ${stepText(p.steps[p.k])}`;
  render(() => { const row = document.querySelector(`.row[data-k="${k}"]`); if (!row || !was) return; Fx.settle(row); if (g && g.up) Fx.pop(row.querySelector('.res'), 160); });
}
function skip() { const p = D.pad, m = p.steps[p.k]; drop(); if (p.steps.filter(x => !x.x).length < 2) return; m.x = true; delete m.d; settle(cur(), p, p.k, Date.now()); }
function undoPart(k) { const p = D.pad, m = p.steps[k]; delete m.d; delete m.x; if (p.edit) { p.edit = false; } const now = Date.now(), got = p.steps.filter(x => x.d); if (got.length) put(cur(), p.i, got, p.rpe, false, now, p.steps.filter(x => !x.d)); else cur().sets[p.i] = { w: 0, r: 0, rpe: null }; p.k = k; save(); render(); }
// A hold counts its own seconds; the count lands in the box, ready to log or correct.
function startHold() { const st = D.pad.steps[D.pad.k]; wake(); drop(); S.hold = { t0: Date.now(), goal: num(st.sec), rang: false }; D.rest = null; render(() => Fx.pop($('.stop'))); }
function stopHold() { const h = S.hold; S.hold = null; if (!h) return; D.pad.steps[D.pad.k].sec = Math.max(1, Math.round((Date.now() - h.t0) / 1000)); save(); render(() => Fx.nudge($('#main'))); }
// Everything that follows a logged set: rest starts, the next set or exercise comes up, and the motion that shows it.
function after(ex, idx, edit, now) {
  const last = idx[idx.length - 1], prev = prevOf(ex).sets, gs = idx.map(i => gain(ex.sets[i], prev[i])), best = gs.find(g => g && g.up) || null, g = gs[gs.length - 1], was = D.active;
  live.textContent = `${idx.length > 1 ? plural(idx.length, 'set') : 'Set ' + (last + 1)} saved. ${g ? (g.same ? 'Same as last time' : g.text + (g.up ? ', better than last time' : '')) : ''}`;
  if (!edit) {
    D.lastLogAt = now; const ms = mates(ex), at = ms.indexOf(ex); let to = null;
    for (let j = 1; j <= ms.length; j++) { const e = ms[(at + j) % ms.length]; if (openIdx(e) >= 0) { to = e; break; } }
    const round = ms.length > 1 && to && ms.indexOf(to) > at;
    const rst = num(ex.rest) || Data.settings.rest; if (!round && !D.editing && rst) D.rest = { end: now + rst * 1000, len: rst, rang: false };
    if (!to) { const n = nextEx(); if (n >= 0) to = D.exercises[n]; }
    if (to && to !== ex) D.active = D.exercises.indexOf(to);
  }
  fill(); save();
  render(() => {
    const stay = D.active === was, row = stay && document.querySelector(`.row[data-i="${last}"]`), seg = document.querySelectorAll('.segs i')[was];
    if (row) Fx.settle(row); if (!edit && $('.rest')) Fx.rise($('.rest'), 14);
    if (best && !edit) Fx.win({ x: innerWidth / 2, y: Fx.mid($('.sets')).y }, best.text, row ? Fx.mid(row.querySelector('.res')) : seg ? Fx.mid(seg) : null);
    if (seg && !stay) Fx.move(seg, [{ transform: 'none' }, { transform: 'scaleY(3)', offset: .4 }, { transform: 'none' }], { duration: 520, delay: 200 });
  });
}
function nextEx() { for (let j = 1; j < D.exercises.length; j++) { const i = (D.active + j) % D.exercises.length; if (openIdx(D.exercises[i]) >= 0) return i; } return -1; }
function go(i) { if (i < 0 || i >= D.exercises.length) return; drop(); D.active = i; S.sheet = null; fill(); save(); render(); }
const differ = (c, p) => { const a = stepsOf(c), b = stepsOf(p), k = a.findIndex((x, i) => !b[i] || num(x.w) !== num(b[i].w) || num(x.r) !== num(b[i].r) || num(x.sec) !== num(b[i].sec)); return k < 0 || !b[k] ? [short(b[0]), a.map(short).join(' • ')] : [short(b[k]), short(a[k])]; };
function finish() {
  if (D.editing) { const d = clone(D); Data.finish(d); D = null; S.sheet = null; S.view = 'progress'; S.seg = 'history'; save(); render(); return toast('Changes saved'); }
  const wn = []; let rec = null, hv = null, diff = 0, known = 0, best = null; const list = [], mus = {};
  D.exercises.forEach(e => {
    const p = prevOf(e).sets, m = muscleOf(e), was = Data.best(e.name), top = topSet(doneSets(e).filter(x => !x.sec)), rows = [], r = top && was && !was.sec ? gain(top, was) : null, h0 = was ? Data.heaviest(e.name) : 0, h1 = Math.max(0, ...doneSets(e).flatMap(stepsOf).filter(x => num(x.r) && !x.sec).map(x => num(x.w))), one = x => clone(Object.assign(step(x), x.drops ? { drops: x.drops } : {})), sz = g => g.u === 'vol' ? g.by : g.by / 1000;
    e.sets.forEach((x, i) => { if (!isDone(x)) return; const g = gain(x, p[i]); rows.push({ x: clone(x), g }); mus[m] = (mus[m] || 0) + 1; if (g && g.up) { const [o, c] = differ(x, p[i]); wn.push({ name: e.name, i, old: o, now: c, text: g.text, kg: g.u === 'vol' ? g.by : 0 }); } if (p.length) { known++; diff += setVolume(x) - (p[i] ? setVolume(p[i]) : 0); } });
    if (rows.length) list.push({ name: e.name, muscle: m, ss: e.ss, notes: e.notes, rows }); if (r && r.up && (!rec || sz(r) > rec.by)) rec = { name: e.name, x: one(top), by: sz(r), text: r.text }; if (h0 && h1 > h0 && (!hv || h1 - h0 > hv.by)) hv = { name: e.name, w: h1, by: h1 - h0 }; if (top && (!best || better(top, best.x))) best = { name: e.name, x: one(top) };
  });
  const idle = D.lastLogAt && Date.now() - D.lastLogAt > 18e5, kept = Data.keepAdded(D); D.type = kept.id; if (kept.names) D.added = kept.names; wn.sort((a, b) => b.kg - a.kg);
  const rs = mid(D.exercises.flatMap(e => e.ss ? [] : restsOf(doneSets(e))));
  S.end = { rest: rs, type: D.type, label: title(D), wins: wn, rec, hv, best, list, kept: kept.n, mus: Object.entries(mus).sort((a, b) => b[1] - a[1]), diff: known ? Math.round(diff) : null, plan: total(), sets: list.reduce((n, e) => n + e.rows.length, 0), kg: Math.round(D.exercises.reduce((n, e) => n + exVolume(e), 0)), min: Math.max(1, Math.round(((idle ? D.lastLogAt : Date.now()) - D.startMs) / 6e4)) };
  D.duration = S.end.min; const out = Data.finish(clone(D)); S.end.id = out.session.id; S.end.lost = !out.saved; D = null; save(); Vault.flush(); S.hold = null; S.sheet = null; S.pick = null; S.view = 'done'; awake(false);
  render(() => { const b = $('.moment b'); Fx.count(b, +b.dataset.n, 900); Fx.move($('.fin .hw'), [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620 }); if (wn.length || S.end.rec) Fx.win(Fx.mid(b), '', null); document.querySelectorAll('.fin .up3').forEach((e, i) => Fx.rise(e, 22, 520 + i * 110)); });
}

// --- change the exercise while training ----------------------------------------------------------
const inPlay = (name, but) => D.exercises.some(e => e !== but && norm(e.name) === norm(name));
// The library, same muscle first, the ones with numbers on top. Anything typed that isn't there becomes a new exercise.
const SPLIT = { push: ['Chest', 'Shoulders', 'Triceps'], pull: ['Back', 'Upper Back', 'Biceps', 'Forearms', 'Traps'], legs: ['Quads', 'Hamstrings', 'Glutes', 'Calves'], leg: ['Quads', 'Hamstrings', 'Glutes', 'Calves'], chest: ['Chest'], back: ['Back', 'Upper Back', 'Traps'], shoulders: ['Shoulders'], shoulder: ['Shoulders'], arms: ['Biceps', 'Triceps', 'Forearms'], arm: ['Biceps', 'Triceps', 'Forearms'] };
const trains = t => { const w = norm((t.day || '') + ' ' + title(t)).split(' ').flatMap(k => SPLIT[k] || []); return new Set(w.length ? w : t.exercises.map(muscleOf).filter(m => m !== 'Other')); };
function picks(q, near, taken, lastOf) {
  const names = Data.settings.names || {}, seen = {}, out = [];
  const add = (name, aka) => { const k = norm(name); if (!k || seen[k] || names[name] || taken(name)) return; seen[k] = 1; const primary = Data.muscle(name); out.push({ name, primary, hay: norm([name, primary].concat(aka || []).join(' ')), last: lastOf(name) }); };
  Data.customs.concat(Data.starter().workouts).forEach(t => t.exercises.forEach(e => add(e.name, (metaOf(e.name) || {}).aka))); Data.byDate(true).forEach(s => s.exercises.forEach(e => add(e.name, (metaOf(e.name) || {}).aka))); ALL_EXERCISES.forEach(e => add(e.name, e.aka));
  const w = norm(q).split(' ').filter(Boolean), sc = x => (near.has(x.primary) ? 0 : 2) + (x.last ? 0 : 1);
  return out.filter(x => w.every(t => x.hay.includes(t))).sort((a, b) => sc(a) - sc(b)).slice(0, 60);
}
// A name nobody has used yet gets its muscle from the person, never from a guess.
const real = name => { const a = ALIAS[norm(name)]; return a && !(Data.settings.names || {})[a] ? a : name.trim().replace(/\s+/g, ' ').replace(/^./, c => c.toUpperCase()); };
const isNew = name => !metaOf(name) && Data.muscle(name) === 'Other' && !(Data.settings.muscles || {})[name];
function addEx(name, mu, quiet) {
  name = real(name); if (!name || inPlay(name)) return; if (mu == null && isNew(name)) { S.arg = { name, then: 'add' }; S.sheet = 'muscle'; drop(); return render(); }
  if (mu && mu !== 'Other') Data.setMuscle(name, mu); const m = metaOf(name) || {}, l = Data.last(name, Data.workout(D.type)), at = addAt();
  D.exercises.splice(at, 0, { name, primary: mu || Data.muscle(name), secondary: m.secondary || 'General', reps: '8-12', ss: null, maxSets: l ? l.sets.length : 1, sets: [], notes: '', add: true, keep: S.keep }); if (!l || l.sets.length < 2) D.exercises[at].free = true;       // with one set or none to go by, there is always one more to log
  const kept = S.keep; D.active = at; S.sheet = null; S.arg = null; S.q = ''; fill(); save(); render(); if (quiet) return; if (!l) typeIn('w'); if (!kept) toast(`${name}, just for today`);
}

// Sets already logged stay under the exercise they were done on; the new one takes what is left.
function swapTo(name, quiet) {
  const ex = cur(), i = D.active, done = doneSets(ex); done.forEach(x => { delete x.open; }); const left = Math.max(1, target(ex) - done.length), full = real(name);
  const back = D.exercises.find(e => e !== ex && e.name === full && e.name === ex.was);
  if (back) { back.maxSets += target(ex) - done.length; if (done.length) { ex.sets = done; ex.maxSets = done.length; } else D.exercises.splice(i, 1); D.active = D.exercises.indexOf(back); }
  else {
    const mine = Data.muscle(full), to = { name: full, primary: mine !== 'Other' ? mine : muscleOf(ex), secondary: (metaOf(full) || ex).secondary || 'General', reps: ex.reps, ss: ex.ss || null, maxSets: left, sets: [], notes: '', was: ex.was || ex.name }; if (ex.add) { to.add = true; to.keep = ex.keep; if (ex.free) to.free = true; }
    if (S.keep) keepPre(D); if (S.keep) D.type = Data.swapInWorkout(D.type, ex.was || ex.name, to);
    if (done.length) { ex.sets = done; ex.maxSets = done.length; D.exercises.splice(i + 1, 0, to); D.active = i + 1; } else D.exercises[i] = to;
  }
  const kept = S.keep; S.sheet = null; S.q = ''; S.keep = false; S.at = 0; fill(); const fresh = !prevOf(cur()).sets.length && !wAsk(D.pad.steps[0]);
  save(); render(CHANGED); if (quiet) return; if (fresh) typeIn('w'); toast(kept ? `${full} is in ${(Data.workout(D.type) || {}).day || 'this workout'} from now on` : `${full}, just for today`);
}
const CHANGED = Object.assign(() => Fx.change(app), { still: true });
function renameTo(name) {
  name = name.trim().replace(/\s+/g, ' '); const ex = cur(), old = ex.name; if (!name) return; if (name === old) { S.sheet = null; return render(); }
  if (norm(name) !== norm(old) && (inPlay(name, ex) || Data.knows(name))) { S.clash = name; render(); return; }
  const ids = Data.rename(old, name); Media.rename(old, name); if (ids[D.type]) D.type = ids[D.type];
  D.exercises.forEach(e => { if (e.name === old) e.name = name; if (e.was === old) e.was = name; }); S.sheet = null; S.clash = null; save(); render(CHANGED); toast('Renamed. Its history came along');
}
let toastT = 0; function toast(t) { const e = $('#toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' })); e.textContent = t; e.className = 'on'; live.textContent = t; clearTimeout(toastT); toastT = setTimeout(() => { e.className = ''; }, 2600); }

// --- write a set instead of tapping it --------------------------------------------------------------
function slots(n) { const ex = cur(), p = D.pad, out = [p.i]; for (let i = 0; out.length < n; i++) if (i !== p.i && !isDone(ex.sets[i]) && (i > p.i || p.edit)) out.push(i); return out; }
const rest4 = p => { const l = p.steps.filter(x => !x.d && !x.x); return l.length ? Object.assign({}, l[0], { drops: l.slice(1) }) : null; };
function heard() { const nm = cur().name, pr = prevOf(cur()).sets.map(s => Two.typed(s)), at = slots(14); const half = D.pad.steps.some(x => x.d) && !D.pad.edit; const ty = s => s && Two.typed(s); return readSets(S.txt, k => ty(half && !k ? rest4(D.pad) : null) || pr[at[k]] || (k || D.pad.edit ? null : ty(padSet(D.pad))) || pr[pr.length - 1], S.flip).map(s => Two.saved(nm, s)); }
function writeLog() {
  const sets = heard(), ex = cur(), p = D.pad, now = Date.now(); if (!sets.length || sets.some(s => !isDone(s)) || now - lastTap < 350) return; lastTap = now; wake();
  const at = slots(sets.length); const had = p.edit ? [] : p.steps.filter(x => x.d); sets.forEach((s, k) => put(ex, at[k], (k ? [] : had).concat(stepsOf(s)), k ? null : p.rpe, p.edit && !k, now));
  if (sets.length > 1) at.forEach((i, k) => { if (k || !p.edit) delete ex.sets[i].restMs; });   // several sets written at once: nobody knows the rest between them
  S.sheet = null; S.txt = ''; S.flip = false; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); render(); after(ex, at, p.edit && sets.length === 1, now);
}
function reading() {
  const sets = heard(), pr = prevOf(cur()).sets, at = slots(Math.max(1, sets.length)), ok = sets.length && sets.every(isDone);
  return `${sets.length ? `<div class="list">${sets.map((s, k) => { const g = gain(s, pr[at[k]]); return `<div class="set read"><span class="no">${at[k] + 1}</span><span class="what">${stepsOf(s).map(x => `<span class="bit"><b>${num(x.w) || x.b != null ? kg(wSay(x)) + `</b> <i>${unitOf(x)}</i> ` : 'Body</b> '}<b class="rp">× ${reps(x)}</b>${x.slow ? '<em>slow</em>' : ''}${x.side ? `<em>${x.side === 'one' ? 'one side' : 'both'}</em>` : ''}</span>`).join('')}</span><span class="res${g && g.up ? ' up' : ''}">${g && !g.same ? g.text : ''}</span></div>`; }).join('')}</div>${sets.some(s => s.fill) ? '<p class="mute sm">What you left out is taken from last time.</p>' : ''}${sets.some(s => s.amb) ? '<button class="flip" data-a="flip">Swap kg and reps</button>' : ''}` : `<p class="mute sm">${S.txt.trim() ? 'I can’t read that yet. Try 12 reps 50 kg.' : 'Write it like your notes. A new line is a new set.'}</p><div class="egs">${['6x60 then 6x40', '12 reps 50 kg', 'slow'].map(t => `<button data-a="eg" data-t="${t}">${t}</button>`).join('')}</div>`}
  <button class="go" data-a="writelog"${off(!ok, 'Write the weight and the reps first, like 60 x 8.')}>${sets.length > 1 ? `Log ${sets.length} sets` : D.pad.edit ? 'Save' : 'Log set'}</button>`;
}
// One list for three jobs: swap an exercise, add one while training, add one to a workout you are editing.
const picklist = () => {
  const k = S.sheet, ex = k === 'swap' ? cur() : null, w = k === 'wadd' ? S.back.arg.w : null, home = w || (D && Data.workout(D.type)), q = S.q.trim(), taken = w ? n => w.exercises.some(e => norm(e.name) === norm(n)) : n => inPlay(n);
  const near = ex ? new Set([muscleOf(ex)]) : trains(w || Object.assign({}, home, { exercises: home.exercises.concat(D.exercises) })), l = picks(q, near, taken, n => { const p = Data.last(n, home), t = p && topSet(p.sets.filter(isDone)); return t ? best1(t) : ''; });
  const act = { swap: 'swapto', add: 'addto', wadd: 'waddto' }[k], exact = q && l.some(x => norm(x.name) === norm(q) || x.name === ALIAS[norm(q)]), busy = q && taken(real(q)), r = x => `<button class="line pick" data-a="${act}" data-n="${esc(x.name)}">${tile(x.primary)}<p><b>${esc(x.name)}</b><span>${x.last ? `Last ${x.last}` : x.primary === 'Other' ? '' : esc(x.primary)}</span></p></button>`;
  const top = ex && !q && !D.editing ? smart() : '', up = new Set(top ? alts(ex.name, swapOpts()).map(x => x.n) : []); if (top) for (let i = l.length; i--;) if (up.has(l[i].name)) l.splice(i, 1);
  const a = l.filter(x => near.has(x.primary) && x.last), b = l.filter(x => near.has(x.primary) && !x.last), c = l.filter(x => !near.has(x.primary)), was = ex && ex.was && !q && (!inPlay(ex.was) || D.exercises.some(e => e !== ex && e.name === ex.was)) ? `<button class="line pick" data-a="swapto" data-n="${esc(ex.was)}">${tile(muscleOf(ex))}<p><b>Back to ${esc(ex.was)}</b></p></button>` : '', g = (t, m) => m.length ? `<h3>${t}</h3>${m.map(r).join('')}` : '';
  const nm = ex ? esc(muscleOf(ex)) : near.size ? `For ${esc(title(home))}` : 'All exercises';
  return `${busy ? `<p class="mute sm">That one is already in ${w ? 'this' : 'today’s'} workout.</p>` : q && !exact ? `<button class="line pick" data-a="${act}" data-n="${esc(q)}"><i class="new">${IC.plus}</i><p><b>${ex ? 'Use' : 'Add'} “${esc(q)}”</b><span>New exercise</span></p></button>` : ''}${was}${top}${ex ? g(top && up.size ? `More for ${nm.toLowerCase()}` : nm, a.concat(b)) : g('You did these before', a) + g(nm, b)}${g(near.size ? 'Other muscles' : 'All exercises', c)}`;
};

// --- the one screen --------------------------------------------------------------------------
const reps = x => x.sec ? x.sec + ' s' : x.r == null ? '–' : num(x.r);
const TILE = Object.fromEntries('Chest Back Shoulders Biceps Triceps Forearms Quads Core Glutes Hamstrings Calves'.split(' ').map(m => [m, m]).concat([['Upper Back', 'Upper-Back'], ['Traps', 'Upper-Back']]));
const title = t => (t.typeLabel || t.label || 'Workout').replace(/^Custom • /, '');
const tile = mu => TILE[mu] ? `<img src="img/${S.pal}/${TILE[mu]}.webp" alt="" width="68" height="68">` : '<i class="new"></i>';
const wSay = x => bySide(x) ? sideKg(x) : num(x.w), unitOf = x => bySide(x) ? 'kg a side' : 'kg', short = x => x.b != null ? `${bySide(x) ? `${kg(sideKg(x))} a side` : `${kg(x.w)} kg`}${x.sec != null ? `, ${num(x.sec)} s` : ` × ${reps(x)}`}` : x.sec != null ? `${num(x.w) ? kg(x.w) + ' kg, ' : ''}${num(x.sec)} s` : `${num(x.w) ? kg(x.w) : 'Body'} × ${reps(x)}`;
const tags = x => (x.slow ? '<em>slow</em>' : '') + (x.side ? `<em>${x.side === 'one' ? 'one side' : 'both'}</em>` : '');
const bit = x => `${num(x.w) || x.sec == null ? `<b>${num(x.w) || x.b != null ? kg(wSay(x)) : 'Body'}</b>${num(x.w) || x.b != null ? ` <i>${unitOf(x)}</i>` : ''} ` : ''}<b class="${x.sec != null ? 'hs' : ''}">${x.sec != null ? num(x.sec) + ' s' : '× ' + reps(x)}</b>`;
// A finished or coming set is one line. A drop set reads left to right: 60 × 6, then 40, 20, 12.
function line(s) {
  const st = stepsOf(s), same = st.every(x => x.r === st[0].r && !x.sec);
  if (st.length === 1) return bit(s) + tags(s);
  if (st.length === 2 && !same) return st.map(bit).join('<u></u>');
  const sd = st.every(bySide); return `<b>${st.map(x => kg(sd ? sideKg(x) : num(x.w))).join('<u></u>')}</b> <i>${sd ? 'kg a side' : 'kg'}</i>${same ? ` <b>× ${reps(st[0])}</b> <i>each</i>` : ''}<em>${st.some(x => x.sec) ? 'mixed' : 'drop'}</em>`;
}
const padSet = p => Object.assign({}, p.steps[0], { drops: p.steps.slice(1) });
// Rows are small and quiet: done above, to come below. The set or part you are on is the one large thing between them.
const row = (o) => `<button class="row${o.done ? ' done' : ''}${o.off ? ' off' : ''}" data-a="${o.k == null ? 'sel' : 'stepsel'}" data-i="${o.i}"${o.k == null ? '' : ` data-k="${o.k}"`} data-key="${o.key}" aria-label="${esc(o.label)}"><span class="no">${o.done ? IC.ok : o.no}</span><span class="what">${o.html}</span><span class="res${o.g && o.g.up ? ' up' : ''}">${o.off ? 'Skipped' : o.g && (o.g.up || !o.g.same) ? o.g.text : ''}</span></button>`;
function sets(ex, prev, p, n) {
  return [...Array(n)].map((_, i) => {
    const s = isDone(ex.sets[i]) ? ex.sets[i] : null, l = prev[i];
    if (p.rest || i !== p.i) { const show = s || l; return row({ i, key: 's' + i, done: !!s && !s.open, no: i + 1, g: s && !s.open ? gain(s, l) : null, html: show ? line(show) : 'New set', label: `Set ${i + 1}. ${s ? 'Today ' + setText(s) + '. Tap to change' : l ? 'Last time ' + setText(l) : 'New set'}` }); }
    if (p.steps.length < 2) return focus(ex, p, 's' + i);
    const ref = l ? stepsOf(l) : [];
    return `<div class="blk" role="group" aria-label="Set ${i + 1}, ${p.steps.length} parts">${p.steps.map((x, k) => k === p.k ? focus(ex, p, 'p' + i + '-' + k) : `<div class="prt">` + row({ i, k, key: 'p' + i + '-' + k, done: !!x.d, off: !!x.x, no: '', g: x.d && !p.edit && ref[k] ? gain(x, Object.assign({}, ref[k], { drops: null })) : null, html: bit(x) + tags(x), label: `Part ${k + 1}, ${stepText(x)}${x.d ? ', done. Tap to change' : x.x ? ', skipped' : ''}` }) + partX(p, k) + '</div>').join('')}</div>`;
  }).join('');
}
// How wide the wider of the two numbers is, in ems. The stylesheet turns it into the largest size that fits half the card.
const wide = t => t.replace(/\D/g, '').length * .6 + (t.includes('.') ? .28 : 0), size = (st, f2) => Math.max(1.2, wide(kg(wAsk(st))), wide(val(st, f2))).toFixed(2);
function focus(ex, p, key) {
  const st = p.steps[p.k] || p.steps[0], f2 = st.sec != null ? 'sec' : 'r', h = headline(p, prevOf(ex).sets[p.i]), z = size(st, f2), many = p.steps.length > 1;
  const box = (f, c, name) => { const v = val(st, f); return `<div class="v ${c}" data-a="key" data-f="${f}"><b style="--e:${z}">${v}</b><input id="in-${f}" type="text" inputmode="${f === 'w' ? 'decimal' : 'numeric'}" autocomplete="off" enterkeyhint="${f === 'w' ? 'next' : 'done'}" aria-label="${name}" value="${num(v) || v === '0' ? v : ''}"></div>`; };
  const pm = (f, unit, less, more) => `<div class="pm"><button data-a="bump" data-f="${f}" data-d="-1" aria-label="${less}">${IC.minus}</button><span>${unit}</span><button data-a="bump" data-f="${f}" data-d="1" aria-label="${more}">${IC.plus}</button></div>`;
  return `<div class="focus${S.hold ? ' holding' : ''}" data-key="${key}"><div class="cap"><span class="ttl">Set ${p.i + 1}${many ? `, part ${p.k + 1} of ${p.steps.length}` : ''}</span><span class="ref ${h[0]}">${h[1]}</span></div>
  <div class="num">${box('w', 'w', st.b != null ? 'Weight on one side in kg' : 'Weight in kg')}<i class="x">${f2 === 'sec' ? 'for' : '×'}</i>${box(f2, f2 === 'sec' ? 'r t' : 'r', f2 === 'sec' ? 'Seconds' : 'Reps')}</div>${twoLine(ex, st)}${chips(p, st)}
  <div class="steps">${pm('w', st.b != null ? 'kg a side' : 'kg', 'Less weight', 'More weight')}${f2 === 'sec' ? pm('sec', 'seconds', 'Fewer seconds', 'More seconds') : pm('r', (st.slow ? 'slow ' : '') + 'reps' + (st.side === 'one' ? ', 1 side' : ''), 'Fewer reps', 'More reps')}</div></div>`;
}
function headline(p, l) {                         // the only sentence on the card: what to beat, or that you are beating it
  if (!l) return ['', prevOf(cur()).sets.length ? 'Extra set' : 'First time'];
  const ref = stepsOf(l)[p.k], st = p.steps[p.k]; if (!ref) return ['', 'New part'];
  const g = gain(Object.assign({}, st, { drops: null }), Object.assign({}, ref, { drops: null }));
  return g && g.up ? ['up', `${g.text} on last time`] : ['', `Last time ${short(ref)}${p.steps.length < 2 && num(ref.w) && num(ref.r) ? `, ${volText(setVolume(Object.assign({}, ref, { drops: null })))} kg` : ''}`];
}
const lastSet = () => { let b = null; D.exercises.forEach((e, k) => e.sets.forEach((s, i) => { if (isDone(s) && s.at && (!b || s.at > b.s.at)) b = { s, i, k }; })); return b; };
function foot(ex, p) {
  const nx = nextEx(), end = D.editing ? 'Save changes' : 'Finish workout';
  const l1 = D.rest && lastSet(), was = l1 && l1.i ? restOf(l1.s) : null;                    // what you really rested before the set just logged
  const r = D.rest && !D.editing ? `<div class="rest" id="rest"><s></s><span>Rest${was ? `<small>You rested about ${mmss(was)}</small>` : ''}</span><b id="rst"></b><button data-a="restadd">+15 s</button><button data-a="restskip">Skip</button></div>` : '';
  if (p.rest) return `<div class="foot">${saidBar()}${r}<div class="act">${micBtn()}${nx >= 0 ? `<button class="go" id="main" data-a="go" data-i="${nx}">Next exercise</button>` : `<button class="go" id="main" data-a="finish">${end}</button>`}</div><div class="nxs"><button class="nx" data-a="extra">One more set</button>${nx < 0 ? '<button class="nx" data-a="add">Add exercise</button>' : ''}</div></div>`;
  const st = p.steps[p.k], many = p.steps.length > 1, got = p.steps.some(x => x.d);
  const two = p.edit ? '<button class="go two kx" data-a="unlog">Undo</button>' : st.d ? `<button class="go two kx" data-a="undo" data-k="${p.k}">Undo</button>` : st.sec != null ? `<button class="go two kx" data-a="holdgo">${IC.play}Start</button>` : many ? got ? '<button class="go two kx" data-a="skip">Skip</button>' : `<button class="go two kx" data-a="logall">All ${p.steps.filter(x => !x.x).length}</button>` : '';
  return `<div class="foot">${saidBar()}${r}<div class="act">${S.hold ? '<button class="go stop" data-a="holdstop">Stop</button>' : `${micBtn()}${two}<button class="go two kn" data-a="kbnext">Next</button><button class="go" id="main" data-a="log">${p.edit || st.d ? 'Save' : many ? `Log part ${p.k + 1}` : 'Log set'}</button>`}</div>${nx < 0 ? `<div class="nxs"><button class="nx" data-a="add">Add exercise</button>${D.editing || (ex.free && logged()) ? `<button class="nx" data-a="finish">${end}</button>` : ''}</div>` : `<button class="nx" data-a="go" data-i="${nx}">Next: ${esc(D.exercises[nx].name)}</button>`}</div>`;
}
const val = (st, f) => f === 'w' ? kg(wAsk(st)) : f === 'sec' ? String(num(st.sec)) : st.r == null ? '–' : String(num(st.r));
// Every palette sets the same jobs: weight, reps, time, better. [key, name, weight, reps, time, ground]
const PALS = [BRAND.pal, ['gold', 'Gold', '#FFC233', '#FFF0CF', '#7CC8FF', '#0A0805'], ['ice', 'Ice', '#5C9DFF', '#F4F7FF', '#FFB23E', '#05070F'], ['ember', 'Ember', '#FF8A45', '#F6E3D3', '#54D8C9', '#0C0A09'], ['crimson', 'Crimson', '#FF6B78', '#FFFFFF', '#F3C45C', '#0B0708'], ['violet', 'Violet', '#B596FF', '#FF9FD3', '#FFC75E', '#0A0712'], ['forest', 'Forest', '#54DDA0', '#FFE3B0', '#FF9F73', '#061410'], ['mono', 'Mono', '#FFFFFF', '#C9C9C9', '#FFFFFF', '#000000'], ['day', 'Light', '#0A7450', '#2347C5', '#A84300', '#EFECE5'], ['blush', 'Blush', '#B0174F', '#5B2A9B', '#8F4A00', '#F8E6E6'], ['sky', 'Sky', '#0B57C4', '#0B1B2E', '#A63B0B', '#DDEAF6']];
// Your own photo or video, one tap away. With none yet, the same place adds the first.
const pic = ex => { const m = Media.of(ex.name), t = m.find(x => x.thumb); return `<button class="pic${m.length ? '' : ' add0'}" data-a="tech" aria-label="${m.length ? plural(m.length, 'technique file') + '. Open' : 'Add technique photos or videos'}">${t ? `<img src="${esc(t.thumb)}" alt="">` : m.length ? IC.link : IC.cam}${t && t.kind === 'video' ? `<i class="pl">${IC.play}</i>` : ''}</button>`; };
// A short exercise leaves room above its sets: your own technique photo fills it, or the muscle it trains. No room, no picture.
const art = ex => { const m = Media.of(ex.name).find(x => x.thumb), k = TILE[muscleOf(ex)]; return m ? `<button class="art own" data-a="tech" aria-label="Open technique photos and videos"><img src="${esc(m.thumb)}" alt=""></button>` : k ? `<div class="art" aria-hidden="true"><img src="img/${S.pal}/${k}.webp" alt=""></div>` : ''; };
const bar = () => `<div class="bar"><button class="ic" data-a="${D.editing ? 'toss' : 'home'}" aria-label="${D.editing ? 'Close without saving' : 'Back to home'}">${D.editing ? IC.x : IC.d}</button><p class="clk">${D.editing ? `Editing <b>${dayOf(D.date)}</b>` : 'Workout <b id="clk"></b>'}</p>${D.editing ? '' : '<button class="cx" data-a="cancelw">Cancel</button>'}<button class="ic" data-a="list" aria-label="All exercises">${IC.list}</button></div>`;
const said = n => { const l = D.editing ? null : Share.noteFor(n); return l ? `<button class="said" data-a="coachnote" data-id="${esc(l.id)}">${IC.note}<span><b>${esc(l.from || 'Coach')}</b> ${esc(l.text)}</span></button>` : ''; };
const tipLine = ex => ex.tip && !D.editing ? `<p class="tipl">${IC.note}<span dir="auto">${esc(ex.tip)}</span></p>` : '';      // what the plan asks for on this exercise
function viewLog() {
  if (!cur()) return `<div class="log">${bar()}<div class="blank"><h1>${esc(title(D))}</h1><p>Add the first exercise and log it right away. It stays in ${esc(title(D))} for next time.</p></div><div class="foot"><button class="go" data-a="add">Add exercise</button></div></div>`;
  const ex = cur(), p = D.pad, prev = prevOf(ex), n = Math.max(target(ex), p.rest ? 0 : p.i + 1), ms = mates(ex), mu = muscleOf(ex), long = ex.name.length > 15;
  return `<div class="log">${bar()}
  <div class="segs" aria-hidden="true">${D.exercises.map((e, i) => { const q = prevOf(e).sets; return `<i class="${i === D.active ? 'on' : ''}" style="flex:${target(e)}">${[...Array(target(e))].map((_, j) => { const x = e.sets[j], g = isDone(x) && !x.open ? gain(x, q[j]) : null; return `<s class="${g && g.up ? 'u' : isDone(x) && !x.open ? 'f' : ''}"></s>`; }).join('')}</i>`; }).join('')}</div>
  <div class="title">${pic(ex)}<button class="nm" data-a="more" aria-label="${esc(ex.name)}. Options"><h1${long ? ' class="long"' : ''}>${esc(ex.name)}</h1><span class="sub">${ms.length > 1 ? 'Superset with ' + esc(ms.filter(e => e !== ex).map(e => e.name).join(' and ')) : `${mu === 'Other' ? 'E' : esc(mu) + ', e'}xercise ${D.active + 1} of ${D.exercises.length}`}</span></button><button class="ic" data-a="more" aria-label="Options: swap, rename, drop, hold and more">${IC.dots}</button></div>${ownLine(ex.name)}${said(ex.name) || tipLine(ex)}
  <div class="sets" id="sets">${art(ex)}${sets(ex, prev.sets, p, n)}${setsBar(ex)}</div>${foot(ex, p)}</div>`;
}

// --- home and the finish ------------------------------------------------------------------------
let mine = () => Data.workouts().filter(t => /^MY-/.test(t.id) || t.from || t.family === 'Custom');
const root = id => { const t = Data.customs.find(c => c.id === id); return t && t.from || id; };
// Today is the workout after the one you did last, in your own order.
function today() { const l = mine(), at = s => l.findIndex(t => t.id === s.type || root(s.type) === t.id || (t.from && t.from === root(s.type))), s = Data.byDate(true).find(x => at(x) >= 0); return s ? l[(at(s) + 1) % l.length] : l[0]; }
const HERO = ['push', 'pull', 'legs', 'chest-back', 'shoulders-arms'];
const hero = t => { const k = root(t.src || t.id).replace(/^MY-/, '').toLowerCase(), m = [...new Set(t.exercises.map(muscleOf))].filter(x => TILE[x]).slice(0, 3); return HERO.includes(k) ? `<img class="hero${k === 'legs' ? ' lg' : ''}" src="hero/${S.pal}-${k}.webp" alt="" width="760" height="${k === 'legs' ? 439 : 323}">` : m.map(x => `<img class="ht" src="img/${S.pal}/${TILE[x]}.webp" alt="">`).join(''); };
// One mark on every screen: a bar is a set, taller is more volume (or more reps, with no weight). Home shows last time, the finish shows today.
function ladder(sets, done) {                     // done: how many are in, while a workout is running
  const any = sets.some(x => setVolume(x) > 0), heavy = x => any ? setVolume(x) || (isDone(x) ? .1 : 0) : scoreOf(x).v, m = Math.max(...sets.map(heavy), 1), t = sets.reduce((b, x, i) => heavy(x) > heavy(sets[b]) ? i : b, 0);
  return `<span class="lad" aria-hidden="true">${sets.map((x, i) => `<s class="${done != null ? (i < done ? 'm' : '') : i === t ? 'm' : ''}" style="height:${Math.max(5, Math.round(34 * heavy(x) / m))}px"></s>`).join('')}</span>`;
}
const DAY = 864e5, few = n => n.toLocaleString('en-GB');
function week() {                                 // the last seven days, today at the end; only workouts really logged count
  const t = parseYmd(ymd(new Date())), days = [...Array(7)].map((_, i) => { const d = new Date(t); d.setDate(d.getDate() - 6 + i); return { d, k: ymd(d) }; }), did = new Set(Data.sessions.filter(x => x.exercises.some(e => doneSets(e).length)).map(x => x.date)), n = days.filter(x => did.has(x.k)).length;
  return `<div class="wk" role="group" aria-label="${n ? `Trained ${plural(n, 'day')} of the last 7` : 'No workouts in the last 7 days'}">${days.map((x, i) => `<div class="${did.has(x.k) ? 'did' : ''}${i === 6 ? ' now' : ''}">${(h => `<button data-a="dayx" data-d="${x.k}" aria-label="${dayOf(x.k)}, ${did.has(x.k) ? 'trained' : 'no workout'}. Open it">${h}</button>`)(`<u>${i === 6 ? 'Today' : x.d.toLocaleDateString('en-GB', { weekday: 'short' })}</u><i>${did.has(x.k) ? IC.ok : x.d.getDate()}</i>`)}</div>`).join('')}</div>`;
}
// Better or not than the time before: only once there are two times to compare.
function trend(name, t, q) {
  if (!q || !q.date) return null; const s = Data.byDate(true).find(x => x.date === q.date && x.exercises.some(e => e.name === name && doneSets(e).length)), o = s && Data.last(name, t, s.id); if (!o) return null;
  const n = q.sets.map((x, i) => gain(x, o.sets[i])).filter(g => g && g.up); return n.length ? n.sort((a, b) => (b.u === 'vol') - (a.u === 'vol') || b.by - a.by)[0].text : null;
}
const lastKg = t => Math.round(t.exercises.reduce((n, e) => { const q = Data.last(e.name, t); return n + (q ? exVolume({ sets: q.sets }) : 0); }, 0));
const dropsOf = b => { const n = ((b && b.drops) || []).length; return n ? n > 1 ? ` + ${n} more parts` : b.drops[0].sec ? ' + a hold' : ' + a drop' : ''; };
const best1 = b => best2(b) + dropsOf(b), best2 = b => b && b.b != null ? `${kg(b.w)} kg${b.sec != null ? `, ${num(b.sec)} s` : ` × ${reps(b)}`}${bySide(b) ? `, ${kg(sideKg(b))} a side` : ''}` : b ? short(b).replace(' ×', ' kg ×').replace('Body kg', 'Body') : '';
const li = (name, sub, up, lad, tap) => `<button class="lr" ${tap}><p><b>${esc(name)}</b><span>${sub}${up ? `<em>${up}</em>` : ''}</span></p>${lad}</button>`;
const notesCard = () => { const notes = Share.notes.filter(x => !x.seen); return notes.length ? `<button class="card said wide" data-a="coachnotes">${IC.note}<span><b>${plural(notes.length, 'note')} from ${esc(notes[notes.length - 1].from || 'your coach')}</b> ${esc(notes[notes.length - 1].text)}</span></button>` : ''; };
function viewHome() {
  const on = !!D, l = mine(), t = on ? Data.workout(D.type) || { id: D.type, label: D.typeLabel, exercises: D.exercises } : Data.workout(S.pick) || today();
  if (!t) return page(`<b class="wm">${BRAND.logo}</b>`, `${notesCard()}${goneBar()}${week()}<div class="card none"><h2>Make your first workout</h2><p>Give it a name and add exercises as you train, or paste the notes you already keep.</p><div class="act"><button class="go" data-a="neww">New workout</button><button class="go two" data-a="paste">Paste notes</button></div></div>${Follow.all().length ? `<div class="card ls gapt">${cell('Or train a client’s plan with them', 'Turn it on from their page', 'data-a="tab" data-v="clients"')}</div>` : ''}${programs()}`);
  const n = t.exercises.reduce((a, e) => a + planned(e), 0), did = Data.sessions.filter(s => s.date === ymd(new Date()) && s.v === 2), last = lastKg(t), now = on ? Math.round(D.exercises.reduce((a, e) => a + exVolume(e), 0)) : 0, none = !t.exercises.length;
  const sub = on ? (D.exercises.some(e => e.free) ? `${plural(logged(), 'set')} done` : `${logged()} of ${total()} sets done`) : !did.length && !S.pick && restDay() ? restDay() : did.length && !S.pick ? `Next up. You did ${esc(title(did[did.length - 1]))} today` : none ? 'Nothing in it yet' : `${plural(t.exercises.length, 'exercise')}, ${plural(n, 'set')}`, pict = hero(t);
  const goal = on ? `<div class="race"><s style="width:${last ? Math.min(100, Math.round(100 * now / last)) : 0}%"></s></div><p class="goal"><b>${few(now)}</b><span>kg so far${last ? `, last time ${few(last)}` : ''}</span></p>` : none ? '<p class="goal"><span>Start it and add exercises as you train. They stay here for next time.</span></p>' : last ? (h => { const q = Data.byDate(true).find(s => s.type === t.id); return q ? `<button class="goal" data-a="sess" data-id="${esc(q.id)}">${h}<i class="chev">${IC.r}</i></button>` : `<p class="goal">${h}</p>`; })(`<b>${few(last)}</b><span>kg to beat from last time</span>`) : '<p class="goal"><span>First time. Today sets the numbers to beat.</span></p>';
  const rows = on ? D.exercises.map((e, i) => li(e.name, e.free ? plural(full(e), 'set') : `${full(e)} of ${target(e)} sets`, i === D.active ? 'Now' : '', ladder([...Array(target(e))].map((_, j) => e.sets[j] || prevOf(e).sets[j] || {}), full(e)), `data-a="resume" data-i="${i}"`)).join('') : t.exercises.map(e => { const q = Data.last(e.name, t), b = q && topSet(q.sets.filter(isDone)); return li(e.name, b ? best1(b) : 'New', trend(e.name, t, q), b ? ladder(q.sets) : '', `data-a="lift" data-n="${esc(e.name)}"`); }).join('');
  return page(`<b class="wm">${BRAND.logo}</b><button class="tx" data-a="workouts">${Follow.on() || planOn() ? 'The plan' : 'Your workouts'}</button>`, `
  ${notesCard()}${goneBar()}${week()}${doneCard()}${on ? '' : `<div class="tabs" role="group" aria-label="Workouts">${l.concat(l.some(x => x.id === t.id) ? [] : [t]).map(x => `<button data-a="pick" data-id="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(title(x))}</button>`).join('')}</div>`}
  <div class="card hc${on ? ' on' : ''}">${pict ? `<div class="hw">${pict}</div>` : ''}<h1 class="big">${esc(title(t))}</h1><p class="sub">${sub}</p>${goal}</div>${on ? '' : dayRows(t)}
  ${rows ? `<h3>${on ? 'Where you are' : 'Last time, set by set'}</h3><div class="card ls">${rows}</div><p class="sm">Each bar is a set, taller is more volume.</p>` : ''}${on ? '' : `${t.follow ? '' : `<button class="plain" data-a="editw" data-id="${esc(t.id)}">Change this workout</button>`}<button class="plain" data-a="cardio">Add cardio</button>${Follow.line()}`}`,
  `<button class="go" data-a="${on ? 'resume' : 'start'}" data-id="${esc(t.id)}">${on ? 'Continue' : 'Start workout'}</button>${on ? '<button class="nx" data-a="cancelw">Cancel this workout</button>' : ''}`);
}
// The finish is one moment: how many sets got better, over the muscles you trained. Two facts at most; the rest is one tap away.
function viewDone() {
  const e = S.end, n = e.wins.length, d = e.diff, w = e.wins[0], t = Data.workout(e.type) || { id: e.type, exercises: [] }, pict = hero(t);
  const said = n ? `${n === 1 ? 'set' : 'sets'} better<br>than last time` : d == null ? `${e.sets === 1 ? 'set' : 'sets'} logged.<br>Next time you beat ${e.sets === 1 ? 'it' : 'them'}` : d < 0 ? `${e.sets === 1 ? 'set' : 'sets'} in.<br>Last time was a little higher` : `${e.sets === 1 ? 'set' : 'sets'} done,<br>level with last time`;
  const f = [];
  if (e.lost) f.push(['This phone didn’t save it', 'Its storage is full or blocked. Save a backup now, from You.', '']);
  if (e.rec) f.push([esc(e.rec.name), `${best1(e.rec.x)}, your best set ever`, e.rec.text]); if (e.hv) f.push([esc(e.hv.name), `${kg(e.hv.w)} kg, your heaviest weight ever`, `+${kg(e.hv.by)} kg`]); if (e.rec || e.hv); else if (w) f.push([esc(w.name), `${w.old} last time`, w.now]); else if (e.kept) f.push([`${plural(e.kept, 'exercise')} added to ${esc(e.label)}`, 'With today’s numbers, ready for next time', '']); else if (e.best) f.push([esc(e.best.name), 'Your best set today', best1(e.best.x)]);
  if (f.length < 2 || (e.rec && e.hv)) f.push([`${few(e.kg)} kg lifted`, d == null ? `${plural(e.sets, 'set')} in ${e.min} min` : d > 0 ? 'More than last time' : d < 0 ? `${few(-d)} kg under last time` : 'Same as last time', d > 0 ? `+${few(d)} kg` : '']);
  return `<div class="home fin"><div class="scroll"><p class="kick">${esc(e.label)} done</p>${pict ? `<div class="hw">${pict}</div>` : ''}<div class="moment${n || e.rec ? '' : ' calm'}"><b data-n="${n || e.sets}">${n || e.sets}</b><span>${said}</span></div>
  <div class="facts">${f.slice(0, 3).map(([a, b, c]) => `<div class="fact up3"><p><b>${a}</b><span>${b}</span></p>${c ? `<em>${c}</em>` : ''}</div>`).join('')}</div></div>
  <div class="foot"><button class="go" data-a="over">Done</button><div class="nxs"><button class="nx" data-a="details">Every set</button>${e.id ? `<button class="nx" data-a="sdel" data-id="${esc(e.id)}">Delete it</button>` : ''}${Data.profile.coach && !Live.on() ? `<button class="nx" data-a="send">Send to ${esc(Data.profile.coach.name || 'coach')}</button>` : ''}</div>${Live.on() ? `<p class="mute sm0 ctr" id="lsent">${esc(sentLine())}</p>` : ''}</div></div>`;
}
function tick() {
  if (!D || S.view !== 'log' || !cur()) return; const c = $('#clk'), t = clock((D.lastLogAt && Date.now() - D.lastLogAt > 72e5 ? D.lastLogAt - D.startMs : Date.now() - D.startMs) / 1000); if (c && c.textContent !== t) c.textContent = t;
  if (S.hold) { const n = Math.floor((Date.now() - S.hold.t0) / 1000), b = $('.t b'); if (b && b.textContent !== String(n)) b.textContent = n; if (S.hold.goal && n >= S.hold.goal && !S.hold.rang) { S.hold.rang = true; beep(); Fx.nudge($('.stop')); } }
  if (!D.rest || D.editing) return; const left = (D.rest.end - Date.now()) / 1000, over = left <= 0, el = $('#rest');
  if (over && !D.rest.rang) { D.rest.rang = true; if (left > -5) beep(); if (el) { el.classList.add('over'); Fx.pop(el); Fx.nudge($('#main')); } }
  if (left < -20) { D.rest = null; if (el) el.remove(); return; } if (!el) return;
  el.classList.toggle('over', over); const x = over ? 'Go' : clock(Math.ceil(left)); if ($('#rst').textContent !== x) $('#rst').textContent = x; el.querySelector('s').style.width = Math.max(0, Math.min(100, 100 * left / (D.rest.len || 90))) + '%';
}

// --- sheets: only when asked for ---------------------------------------------------------------------
const SHEETS = {};                             // screens.js adds the rest
const hd = t => `<div class="hd"><h2>${esc(t)}</h2><button class="round" data-a="close" aria-label="Close">${IC.x}</button></div>`;
const openS = (sheet, arg, fx) => { S.back = S.sheet ? { sheet: S.sheet, arg: S.arg, back: S.back } : null; S.sheet = sheet; S.arg = arg || null; render(fx); };
function viewSheet() {
  const k = S.sheet; if (!k) return ''; let h = '', cls = { swap: ' top', add: ' top', wadd: ' top', rename: ' top', write: ' top', tech: ' tall-p', colors: ' see' }[k] || '';
  if (k === 'more') {
    const p = D.pad, st = p.steps[p.k], ex = cur(), many = p.steps.length > 1, t = (a, i, l, on) => `<button class="tl${on ? ' on' : ''}" data-a="${a}"${on == null ? '' : ` aria-pressed="${!!on}"`}>${i}<span>${l}</span></button>`;
    h = `${p.rest ? '' : `<h2>Set ${p.i + 1}${many ? `, part ${p.k + 1}` : ''}</h2><div class="tls">${t('adddrop', IC.down, 'Add a drop')}${t('addhold', IC.pause, 'Add a hold')}${t('extra', IC.plus, 'Add a set')}${t('setdel', IC.minus, 'Remove set')}${t('slow', IC.slow, 'Slow reps', !!st.slow)}${t('side', IC.half, 'One side', st.side === 'one')}${t('hold', IC.clock, 'In seconds', st.sec != null)}${t('write', IC.pen, 'Write it')}${many ? t('stepdel', IC.bin, `Remove ${partName(p, p.k).toLowerCase()}`) : ''}${ex.ss && mates(ex).length > 1 ? t('ssoff', IC.link, 'Superset', true) : ''}${many && !p.edit && p.steps.some(x => x.d) ? t('endset', IC.ok, 'End set') : ''}</div>
    <p class="how">How hard was the set, out of 10</p><div class="rpe">${[6, 7, 8, 9, 10].map(v => `<button class="${p.rpe === v ? 'on' : ''}" data-a="rpe" data-v="${v}" aria-pressed="${p.rpe === v}">${v}</button>`).join('')}</div>`}
    <h2>${esc(ex.name)}</h2><div class="tls">${t('swap', IC.swap, 'Swap')}${t('rename', IC.name, 'Rename')}${t('form', IC.gear, 'Setup')}${t('tech', IC.cam, 'Technique')}${t('exnote', IC.note, 'Note', !!ex.notes)}${t('two', IC.train, 'Two sides', Two.wants(ex.name))}${t('muscle', IC.body, 'Muscle')}${D.exercises.length > 1 ? t('list', IC.list, 'Order') : ''}${t('dropex', IC.bin, 'Remove')}</div><button class="go two" data-a="close">Close</button>`;
  }
  else if (k === 'colors') h = `<h2>Colors</h2><div class="sw" role="group" aria-label="Palette">${PALS.map(([k, n, a, r, o, g]) => `<button data-a="pal" data-k="${k}" aria-pressed="${S.pal === k}"><i style="background:linear-gradient(90deg,${a} 0%,${a} 50%,${r} 50%,${r} 100%);border-color:${g}">${S.pal === k ? `<u>${IC.ok}</u>` : ''}</i>${n}</button>`).join('')}</div><button class="go" data-a="close">Use ${PALS.find(x => x[0] === S.pal)[1]}</button>`;
  else if (k === 'tech') h = tech();
  else if (k === 'add') h = `${hd('Add an exercise')}<input id="q" type="text" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Type its name" aria-label="Type its name" value="${esc(S.q)}">${D.editing || Follow.is(D.type) ? '' : `<div class="seg2" role="group" aria-label="How long"><button data-a="keep" data-v="1" class="${S.keep ? 'on' : ''}" aria-pressed="${S.keep}">Keep in ${esc(title(D))}</button><button data-a="keep" data-v="0" class="${S.keep ? '' : 'on'}" aria-pressed="${!S.keep}">Only today</button></div>`}<div id="picks">${picklist()}</div>`;
  else if (k === 'swap') { const dn = doneSets(cur()).length; h = `<div class="hd"><h2>Swap ${esc(cur().name)}</h2><button class="round" data-a="close" aria-label="Close">${IC.x}</button></div><input id="q" type="text" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Search or type a new name" aria-label="Search or type a new name" value="${esc(S.q)}">${Follow.is(D.type) ? '' : `<div class="seg2" role="group" aria-label="How long"><button data-a="keep" data-v="0" class="${S.keep ? '' : 'on'}" aria-pressed="${!S.keep}">Only today</button><button data-a="keep" data-v="1" class="${S.keep ? 'on' : ''}" aria-pressed="${S.keep}">From now on</button></div>`}${dn ? `<p class="mute sm">Your ${plural(dn, 'logged set')} stay${dn === 1 ? 's' : ''} on ${esc(cur().name)}.</p>` : ''}<div id="picks">${picklist()}</div>`; }
  else if (k === 'rename') h = `<div class="hd"><h2>Rename</h2><button class="round" data-a="close" aria-label="Close">${IC.x}</button></div><input id="rn" type="text" autocomplete="off" spellcheck="false" enterkeyhint="done" maxlength="60" aria-label="New name" value="${esc(S.clash || cur().name)}"><p class="mute sm">${S.clash ? `${esc(S.clash)} is already another exercise, with its own numbers.` : 'Every set you logged keeps its place under the new name.'}</p>${S.clash && !inPlay(S.clash) ? `<button class="flip" data-a="swapto" data-n="${esc(S.clash)}">Swap to it for today</button>` : ''}<button class="go" data-a="renameok">Save name</button>`;
  else if (k === 'write') h = `<div class="hd"><h2>Set ${D.pad.i + 1}, ${esc(cur().name)}</h2><button class="round" data-a="close" aria-label="Close">${IC.x}</button></div><textarea id="wt" rows="2" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="12 reps 50 kg" aria-label="Write the set">${esc(S.txt)}</textarea><div id="read">${reading()}</div>`;
  else if (k === 'early') h = `<h2>${total() - logged() === 1 ? '1 set is' : total() - logged() + ' sets are'} not logged</h2><button class="go" data-a="close">Keep going</button><button class="plain" data-a="finishok">Finish anyway</button>`;
  else if (k === 'toss') h = D.editing ? `<h2>Close without saving?</h2><p class="mute">The workout stays as it was.</p><button class="go" data-a="close">Keep editing</button><button class="plain" data-a="discardok">Close it</button>` : `<h2>Nothing is logged yet</h2><button class="go" data-a="close">Keep going</button><button class="plain" data-a="cancelw">Cancel this workout</button>`;
  else if (SHEETS[k]) { const r = SHEETS[k](S.arg || {}); if (r == null) return ''; h = r.h || r; if (r.cls) cls = ' ' + r.cls; }
  return `<div class="veil${k === 'colors' ? ' clear' : ''}" data-a="close"></div><div class="panel${cls}" role="dialog" aria-modal="true">${h}</div>`;
}

// Technique: your own pictures, videos and links for this exercise, and the last times you did it.
const techOf = () => S.sheet === 'tech' ? (S.arg && S.arg.n) || (cur() || {}).name : null;
function past(name) {
  const l = Data.byDate(true).filter(s => (!D || s.id !== D.id) && s.exercises.some(e => e.name === name && doneSets(e).length)).slice(0, 3).map(s => [ago(s.date), doneSets(s.exercises.find(e => e.name === name))]), t = D && Data.workout(D.type), b = t && (t.exercises.find(e => e.name === name) || {}).base;
  if (b && b.length) l.unshift(['From your notes', b]); return l.slice(0, 3);
}
function tech() {
  const ex = { name: techOf() }, m = Media.of(ex.name), p = past(ex.name);
  return `<div class="hd"><h2>${esc(ex.name)}</h2>${m.length > 1 ? `<span class="cnt" id="cnt">1 of ${m.length}</span>` : ''}<button class="round" data-a="close" aria-label="Close">${IC.x}</button></div>
  ${m.length ? `<div class="gal" id="gal">${m.map(x => `<figure data-id="${x.id}"><div class="fr"><input class="cp" data-id="${x.id}" type="text" maxlength="140" autocomplete="off" enterkeyhint="done" placeholder="Add a caption" aria-label="Caption" value="${esc(x.caption)}"><button class="round" data-a="msend" data-id="${x.id}" aria-label="Send to someone">${IC.send}</button><button class="round${S.del === x.id ? ' sure' : ''}" data-a="mdel" data-id="${x.id}" aria-label="${S.del === x.id ? 'Tap again to delete' : 'Delete'}">${S.del === x.id ? 'Sure?' : IC.bin}</button></div><div class="stage">${x.kind === 'link' ? `<a class="go" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Open on ${esc(x.type)}</a><p class="mute sm">${esc(x.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</p>` : x.thumb ? `<img src="${esc(x.thumb)}" alt="${esc(x.caption || 'Technique ' + x.kind)}">` : `<p class="mute">Opening…</p>`}</div></figure>`).join('')}</div>` : `<p class="mute">Keep a photo or a video of how it should look, and it opens from here while you train.</p>`}
  ${S.note ? `<p class="err" role="alert">${esc(S.note)}</p>` : ''}
  ${S.addlink ? `<div class="lk"><input id="lk" type="url" inputmode="url" autocomplete="off" enterkeyhint="done" placeholder="Paste a TikTok or YouTube link" aria-label="Link"><button class="go" data-a="linkok">Add</button></div>` : `<div class="add"><label class="go${m.length ? ' two' : ''}">${S.busy ? 'Adding…' : 'Photo or video'}<input id="file" type="file" accept="image/*,video/*" multiple${S.busy ? ' disabled' : ''}></label><button class="go two" data-a="addlink">Link</button></div>`}
  <p class="mute sm">${Media.kept ? 'Files stay on this phone. Send one with its button, or keep a copy of all of them with a full backup in You.' : 'This browser won’t keep files, so these last until you close the page.'}</p>
  ${p.length ? `<h3>Last times</h3>${p.map(([d, a]) => `<div class="past"><b>${d.charAt(0).toUpperCase() + d.slice(1)}</b><span>${a.map(x => stepsOf(x).map(short).join(' • ')).join('<br>')}</span></div>`).join('')}` : ''}`;
}
let urls = [];
async function showFiles() {                      // thumbnails are up already; the real files replace them as they are read
  const id = techOf(); urls.forEach(u => URL.revokeObjectURL(u)); urls = []; ready = {}; if (!id) return;
  for (const x of Media.of(id)) { if (x.kind === 'link') continue; const f = await Media.file(x.id), box = document.querySelector(`figure[data-id="${x.id}"] .stage`); if (techOf() !== id) return; if (!box) continue; if (!f) { box.innerHTML = '<p class="mute">This file is gone from the phone.</p>'; continue; }
    if (box) ready[x.id] = f; const u = URL.createObjectURL(f); urls.push(u); if (x.kind === 'photo') { const i = document.createElement('img'); i.alt = x.caption || 'Technique photo'; i.onload = () => box.replaceChildren(i); i.src = u; } else { const v = document.createElement('video'); v.controls = true; v.loop = true; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; if (x.thumb) v.poster = x.thumb; v.onerror = () => { box.innerHTML = '<p class="mute">This phone can’t play that video.</p>'; }; v.src = u; box.replaceChildren(v); } }
}
async function takeFiles(files) {
  const name = techOf(); S.busy = true; S.note = ''; render(); let last = null, err = '';
  for (const f of files) { const r = await Media.add(name, f); if (r.err) err = r.err; else last = r.item; }
  S.busy = false; S.note = err; if (S.sheet !== 'tech') { if (err) toast(err); return render(); } render(() => { showFiles(); if (last) see(last.id); });
}
function see(id) { const g = $('#gal'), i = [...document.querySelectorAll('#gal figure')].findIndex(f => f.dataset.id === id); if (g && i >= 0) { g.scrollLeft = i * g.clientWidth; if ($('#cnt')) $('#cnt').textContent = `${i + 1} of ${g.children.length}`; } }

// --- drawing and taps ------------------------------------------------------------------------------------
let seen = {};
const TABS = [['home', 'Train', 'train'], ['progress', 'Progress', 'chart'], ['body', 'Body', 'drop'], ['clients', 'Clients', 'ppl'], ['you', 'You', 'me']]; if (COACH) TABS.unshift(TABS.splice(3, 1)[0]);
const nav = () => `<nav class="nav" aria-label="Pages">${TABS.filter(x => x[0] !== 'clients' || Data.profile.role === 'coach').map(([k, n, i]) => `<button data-a="tab" data-v="${k}"${S.view === k ? ' class="on" aria-current="page"' : ''}>${IC[i]}${n}</button>`).join('')}</nav>`;
// Every page but logging and the finish: a bar, what scrolls, one button if there is one, and the tabs.
const page = (bar, body, foot) => `<div class="home pg"><div class="bar">${bar}</div><div class="scroll">${body}</div>${D && S.view !== 'home' ? `<button class="on-now" data-a="resume"><span>${D.editing ? 'Editing ' : ''}<b>${esc(title(D))}</b></span><em>Continue</em></button>` : ''}${foot ? `<div class="foot">${foot}</div>` : ''}${nav()}</div>`;
const VIEWS = { home: () => viewHome(), progress: () => viewProgress(), body: () => viewBody(), clients: () => viewClients(), you: () => viewYou(), log: () => viewLog(), done: () => viewDone() };
function render(fx) {                             // draw the final state first; motion comes after and never holds a tap
  if (!S.sheet) S.back = S.arg = null; if (S.view === 'log' && !D) S.view = 'home';
  document.documentElement.dataset.p = S.pal; const nums = [...document.querySelectorAll('.focus .v b:not(.ghost)')].map(b => b.textContent), sc = $('.panel') && seen.sheet === S.sheet ? $('.panel').scrollTop : 0, hs = seen.view === S.view && $('.scroll') ? $('.scroll').scrollTop : 0, tb = $('.tabs') ? $('.tabs').scrollLeft : 0;
  const tops = {}; if (Fx.on()) document.querySelectorAll('.sets [data-key]').forEach(e => { tops[e.dataset.key] = e.getBoundingClientRect().top; });
  app.innerHTML = (VIEWS[S.view] || viewHome)(); sheetEl.innerHTML = viewSheet(); if (sc) $('.panel').scrollTop = sc; if (hs) $('.scroll').scrollTop = hs; if (tb && $('.tabs')) $('.tabs').scrollLeft = tb;
  const pic = $('.art'); if (pic && pic.clientHeight < 128) pic.classList.add('no');
  const on = $('.tabs [aria-pressed=true]'), tr = on && on.parentNode; if (tr && (on.offsetLeft < tr.scrollLeft || on.offsetLeft + on.offsetWidth > tr.scrollLeft + tr.clientWidth)) tr.scrollLeft = on.offsetLeft - 16;
  const box = $('#sets'), n = box && box.querySelector('.focus'); if (n) box.scrollTop = Math.max(0, Math.min(n.offsetTop + n.offsetHeight + 52 - box.clientHeight, n.offsetTop - 4)); else if (box) box.scrollTop = 0;
  tick();
  const id = D && S.view === 'log' ? D.exercises[D.active] || null : null, at = D ? D.active : -1, moved = seen.id && id && seen.id !== id;
  if (seen.view && seen.view !== S.view) { const o = Object.keys(VIEWS); Fx.page(app.firstElementChild, o.indexOf(S.view) < o.indexOf(seen.view) ? -1 : 1, TABS.some(x => x[0] === S.view) && TABS.some(x => x[0] === seen.view)); }
  else if (moved && !(fx && fx.still)) Fx.turn(app, at < seen.at ? -1 : 1);
  else if (id) Fx.flow(box, tops);
  if (seen.sheet !== S.sheet && S.sheet) { const p = $('.panel'); Fx.rise(p, p.classList.contains('top') ? -50 : 90); Fx.move($('.veil'), [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); }
  if (!S.hold && !moved) document.querySelectorAll('.focus .v b').forEach((b, i) => { if (nums[i] != null && nums[i] !== b.textContent && !isNaN(+nums[i])) Fx.roll(b, nums[i], +b.textContent < +nums[i] ? -1 : 1); });
  seen = { id, at, sheet: S.sheet, view: S.view }; if (typeof fx === 'function') fx();
}
function paint(f, typing) {                       // a number changed: touch only what shows it, so a held button or an open keyboard stays put
  const p = D.pad, st = p.steps[p.k], v = val(st, f), box = document.querySelector(`.v[data-f="${f}"]`), b = box && box.querySelector('b:not(.ghost)'), r = $('.ref'), h = headline(p, prevOf(cur()).sets[p.i]), z = size(st, st.sec != null ? 'sec' : 'r'); if (!b) return;
  const old = b.textContent; b.textContent = v; document.querySelectorAll('.focus .v b:not(.ghost)').forEach(x => { x.style.setProperty('--e', z); }); if (!typing) { Fx.roll(b, old, +v < +old ? -1 : 1); box.querySelector('input').value = v; } else fit(box.querySelector('input'));
  const up = h[0] && !r.classList.contains('up'); r.className = 'ref ' + h[0]; r.textContent = h[1]; if (up) Fx.pop(r); const tt = $('.focus .tot'); if (tt && f === 'w') tt.outerHTML = twoLine(cur(), st);
}
// --- the phone's own keyboard ----------------------------------------------------------------
// The card moves to the top before the box takes focus, so the numbers and the button sit above the keyboard on any phone.
function typing(f) {
  const l = $('.log'); if (!l) return; l.classList.add('kb'); document.querySelectorAll('.v').forEach(v => { const on = v.dataset.f === f; v.classList.toggle('typing', on); if (on) { const i = v.querySelector('input'); fit(i); } });
  const n = $('.kn'); if (n) n.textContent = f === 'w' ? (D.pad.steps[D.pad.k].sec != null ? 'Seconds' : 'Reps') : 'Weight';
}
const fit = i => { const s = i.value || '0', d = s.replace(/\D/g, '').length; i.style.setProperty('--e', size(D.pad.steps[D.pad.k], D.pad.steps[D.pad.k].sec != null ? 'sec' : 'r')); i.style.width = Math.max(1, d) * .64 + (s.includes('.') ? .3 : 0) + .1 + 'em'; };
function typeIn(f) { const i = $('#in-' + f); if (!i) return; typing(f); i.focus({ preventScroll: true }); const all = () => { try { i.setSelectionRange(0, i.value.length); } catch (e) {} }; all(); setTimeout(() => { if (document.activeElement === i && i.value === i.defaultValue) all(); }, 30); }
function typed(i) {
  const f = i.id.slice(3), s = D.pad.steps[D.pad.k]; let v = latin(i.value).replace(/,/g, '.').replace(/[^\d.]/g, ''); if (f !== 'w') v = v.replace(/\..*$/, ''); else v = v.replace(/^(\d*\.\d*)\..*$/, '$1').replace(/^\./, '0.').replace(/^(\d+\.\d\d).*/, '$1'); v = v.replace(/^0+(?=\d)/, '').replace(/^(\d{3})\d+/, '$1');
  if (v !== i.value) i.value = v; if (v !== '' && v !== '.') { if (f === 'w' && s.b != null) s.w = Two.up(v, s.b); else s[f] = num(v); save(); paint(f, true); } else fit(i);
}
function untype() { const l = $('.log.kb'); if (!l) return; l.classList.remove('kb'); document.querySelectorAll('.v.typing').forEach(v => { v.classList.remove('typing'); paint(v.dataset.f); }); try { window.scrollTo(0, 0); } catch (e) {} }
const INPUT = {};                              // id: what typing in that box does; screens.js fills it
const act = {
  pal: e => { S.pal = Data.settings.palette = e.k; Data.saveSettings(); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = PALS.find(x => x[0] === e.k)[5]; render(() => Fx.pump($('.hero'))); },
  home() { drop(); S.view = 'home'; S.sheet = null; awake(false); render(); }, resume(e) { S.view = 'log'; if (e && e.i != null) { D.active = +e.i; fill(); save(); } awake(true); render(); }, start: e => start(e.id), pick: e => { S.pick = e.id; const s = $('.scroll').scrollTop; render(() => { Fx.pump($('.hero')); Fx.grow(document.querySelectorAll('.lad s')); }); }, over() { S.view = 'home'; render(); }, toss() { if (!D.editing) return act.cancelw(); S.sheet = 'toss'; render(); }, discardok() { if (!D.editing) return cancelNow(); const e = D.editing; D = null; S.hold = null; S.sheet = null; S.view = e ? 'progress' : 'home'; if (e) S.seg = 'history'; awake(false); save(); render(); },
  tab: e => { if (S.view === e.v && e.v === 'clients') S.client = null; S.view = e.v; S.sheet = null; render(); const s = $('.scroll'); if (s) s.scrollTop = 0; },
  add() { S.q = ''; S.keep = !Follow.is(D.type); S.sheet = 'add'; S.back = null; render(); focusQ(); }, addto: e => addEx(e.n),
  muscle() { S.arg = { name: cur().name, then: 'set' }; S.sheet = 'muscle'; render(); },
  dropex() { const ex = cur(), i = D.active, go = () => { D.exercises.splice(i, 1); D.active = Math.max(0, Math.min(i, D.exercises.length - 1)); D.rest = null; S.sheet = null; fill(); save(); render(CHANGED); }; doneSets(ex).length ? ask(`Remove ${ex.name}?`, `Its ${plural(doneSets(ex).length, 'logged set')} go${doneSets(ex).length === 1 ? 'es' : ''} with it.`, 'Remove it', go) : go(); },
  exnote() { S.arg = { v: cur().notes || '' }; S.sheet = 'exnote'; render(); const n = $('#exn'); n.focus(); },
  swap() { S.sheet = 'swap'; S.q = ''; S.keep = false; S.taken = false; render(); }, rename() { S.sheet = 'rename'; S.clash = null; render(); const r = $('#rn'); r.focus(); try { r.select(); } catch (e) {} },
  keep: e => { S.keep = e.v === '1'; document.querySelectorAll('.seg2 button').forEach(b => { const on = b.dataset.v === e.v; b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on); }); },
  swapto: e => swapTo(e.n), renameok: () => renameTo($('#rn').value),
  write() { S.sheet = 'write'; render(); $('#wt').focus(); }, writelog: () => writeLog(), flip() { S.flip = !S.flip; $('#read').innerHTML = reading(); }, eg: e => { S.txt = e.t; $('#wt').value = e.t; $('#read').innerHTML = reading(); $('#wt').focus(); },
  log: () => log(), logall: () => log(true), skip: () => skip(), undo: e => undoPart(+e.k), holdgo: () => startHold(), holdstop: () => stopHold(), kbnext() { const a = document.activeElement; typeIn(a && a.id === 'in-w' ? (D.pad.steps[D.pad.k].sec != null ? 'sec' : 'r') : 'w'); },
  colors() { S.sheet = 'colors'; render(); }, endset() { const p = D.pad; S.sheet = null; p.steps.forEach(x => { if (!x.d) x.x = true; }); render(); settle(cur(), p, p.k, Date.now()); },
  addhold() { const p = D.pad, x = p.steps[p.steps.length - 1]; if (p.steps.length < 10) { p.steps.push(Object.assign({ w: num(x.w), r: 0, sec: 10 }, x.b != null ? { b: x.b } : {}, p.edit ? { d: true } : {})); if (!p.steps[p.k].d || p.edit) p.k = p.edit ? p.steps.length - 1 : p.k; } S.sheet = null; added(); },
  tech() { S.sheet = 'tech'; S.note = ''; S.addlink = false; S.del = null; render(showFiles); }, addlink() { S.addlink = true; S.note = ''; render(showFiles); $('#lk').focus(); },
  async linkok() { const r = await Media.addLink(techOf(), $('#lk').value); S.note = r.err || ''; if (!r.err) S.addlink = false; render(() => { showFiles(); if (r.item) see(r.item.id); }); },
  async mdel(e) { if (S.del !== e.id) { S.del = e.id; const b = document.querySelector(`[data-a=mdel][data-id="${e.id}"]`); b.textContent = 'Sure?'; b.classList.add('sure'); b.setAttribute('aria-label', 'Tap again to delete'); return; } S.del = null; await Media.remove(e.id); render(showFiles); },
  go: e => go(+e.i), sel: e => { fill(+e.i); const s = cur().sets[+e.i]; if (isDone(s) && !s.open) { D.pad.edit = true; D.pad.rest = false; } save(); render(); },
  stepsel: e => { const x = D.pad.steps[+e.k]; if (S.hold) S.hold = null; D.pad.k = +e.k; if (x.x) delete x.x; save(); render(); },
  bump: e => { const p = D.pad, s = p.steps[p.k]; if (S.hold) return; if (e.f === 'r' && s.r == null) s.r = num((p.steps[p.k - 1] || {}).r) || 6; else change(s, e.f, +e.d); save(); paint(e.f); },
  key: e => { if (!S.hold) typeIn(e.f); },
  more() { S.sheet = 'more'; render(); }, close() { const t = S.sheet === 'tech', b = S.back; S.sheet = null; if (b) { S.sheet = b.sheet; S.arg = b.arg; S.back = b.back; } if (t) { const c = document.activeElement; if (c && c.classList.contains('cp')) Media.caption(c.dataset.id, c.value); showFiles(); } render(); },
  adddrop() { const p = D.pad, x = p.steps[p.steps.length - 1]; if (p.steps.length < 10) { const lo = Math.max(0, Math.round(wAsk(x) * .7 / 2.5) * 2.5); p.steps.push(Object.assign(x.b != null ? { w: Two.up(lo, x.b), b: x.b } : { w: lo }, { r: num(x.r) || 6 }, p.edit ? { d: true } : {})); if (p.edit) p.k = p.steps.length - 1; } S.sheet = null; added(); },
  slow() { const s = D.pad.steps[D.pad.k]; if (s.slow) return markOff('slow'); s.slow = true; S.sheet = null; save(); render(); },
  side() { const s = D.pad.steps[D.pad.k]; if (s.side === 'one') return markOff('side'); s.side = 'one'; S.sheet = null; save(); render(); },
  hold() { const s = D.pad.steps[D.pad.k]; if (s.sec != null) return markOff('sec'); s.sec = 10; S.sheet = null; save(); render(); },
  rpe: e => { D.pad.rpe = D.pad.rpe === +e.v ? null : +e.v; save(); render(); },
  unlog() { const ex = cur(), i = D.pad.i; drop(); if (i === ex.sets.length - 1) ex.sets.pop(); else ex.sets[i] = { w: 0, r: 0, rpe: null }; S.sheet = null; fill(i); save(); render(); },
  restadd() { D.rest = { end: Math.max(Date.now(), D.rest.end) + 15e3, len: (D.rest.len || 90) + 15, rang: false }; save(); render(); }, restskip() { D.rest = null; save(); render(); },
  finish() { if (!logged()) { S.sheet = 'toss'; return render(); } S.sheet = null; if (!D.editing && logged() < total()) { S.sheet = 'early'; return render(); } finish(); }, finishok: () => finish(),
};
const added = () => { const n = D.pad.steps.length - 1; save(); render(() => Fx.pop(document.querySelector(`.row[data-k="${n}"]`))); };
function change(s, f, d) { if (f === 'w' && s.b != null) { const q = { w: sideKg(s) }; change(q, 'w', d); s.w = Two.up(q.w, s.b); } else if (f === 'w') s.w = Math.max(0, Math.round((d > 0 ? Math.floor(num(s.w) / 2.5 + 1.001) : Math.ceil(num(s.w) / 2.5 - 1.001)) * 250) / 100); else if (f === 'sec') s.sec = Math.max(1, num(s.sec) + (num(s.sec) + d < 5 ? d : 5 * d)); else s.r = Math.max(1, num(s.r) + d); }
let hold = 0, held = false; const stop = () => { clearTimeout(hold); hold = 0; };
document.addEventListener('pointerdown', ev => { held = false; stop(); const el = ev.target.closest('[data-a=bump]'); if (!el || !D) return; const d = Object.assign({}, el.dataset); let n = 0; const run = () => { if (!D || !D.pad || S.view !== 'log' || ++n > 60 || !el.isConnected) return stop(); held = true; act.bump(d); hold = setTimeout(run, 110); }; hold = setTimeout(run, 420); });
['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'scroll'].forEach(t => document.addEventListener(t, stop, true)); window.addEventListener('blur', stop);
document.addEventListener('contextmenu', ev => { if (ev.target.closest('.num')) ev.preventDefault(); });
document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; if (el.dataset.why) { stop(); return toast(el.dataset.why); } stop(); if (held && el.dataset.a === 'bump') { held = false; return; } held = false; const f = act[el.dataset.a], al = () => { const x = document.querySelector('.panel [role=alert]'); return x ? x.textContent : ''; }, was = el.classList.contains('go') && al(); if (f) f(el.dataset, el); if (was) setTimeout(() => { if (al() === was) toast(was); }, 80); });      // the same answer twice still answers
document.addEventListener('input', ev => { const t = ev.target; if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('v')) typed(t); else if (INPUT[t.id]) INPUT[t.id](t); else if (t.id === 'wt') { S.txt = t.value; S.flip = false; $('#read').innerHTML = reading(); } else if (t.id === 'q') { S.q = t.value; $('#picks').innerHTML = picklist(); } else if (t.id === 'rn') S.clash = null; });
// Keep the box focused while a button is pressed, so the layout can't move under the finger before the tap lands.
document.addEventListener('mousedown', ev => { if ($('.log.kb') && ev.target.tagName !== 'INPUT' && ev.target.closest('button,.v')) ev.preventDefault(); });
document.addEventListener('focusin', ev => { const v = ev.target.closest && ev.target.closest('.v'); if (v && !v.classList.contains('typing')) typing(v.dataset.f); });
document.addEventListener('focusout', ev => { if (ev.target.classList.contains('cp')) { Media.caption(ev.target.dataset.id, ev.target.value); return; } if (!ev.target.closest('.v')) { setTimeout(() => { const a = document.activeElement; if (!a || !/INPUT|TEXTAREA/.test(a.tagName)) try { window.scrollTo(0, 0); } catch (e) {} }, 90); return; } setTimeout(() => { const a = document.activeElement; if (!a || !a.closest('.v')) untype(); }, 90); });
document.addEventListener('change', ev => { if (ev.target.id === 'file' && ev.target.files.length) takeFiles([...ev.target.files]); else if (ev.target.id === 'imp' && ev.target.files[0]) openBackup(ev.target.files[0]); });
document.addEventListener('scroll', ev => { if (ev.target.id === 'gal' && $('#cnt')) $('#cnt').textContent = `${Math.round(ev.target.scrollLeft / Math.max(1, ev.target.clientWidth)) + 1} of ${ev.target.children.length}`; }, true);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && S.sheet) return act.close(); if (ev.key !== 'Enter' || ev.isComposing) return; if (/^in-/.test(ev.target.id)) { ev.preventDefault(); if (ev.target.id === 'in-w') act.kbnext(); else log(); } else if (ev.target.classList.contains('cp')) { ev.preventDefault(); ev.target.blur(); } else if (ev.target.id === 'lk') { ev.preventDefault(); act.linkok(); } else if (ev.target.id === 'rn') { ev.preventDefault(); renameTo(ev.target.value); } else if (ev.target.id === 'q') { ev.preventDefault(); const l = document.querySelectorAll('#picks .pick'); const q = norm(S.q), hit = [...l].find(b => norm(b.dataset.n) === q || b.dataset.n === ALIAS[q]); if (S.sheet !== 'swap' && q && (l.length === 1 || (hit && hit !== l[0]) || (hit && !hit.querySelector('.new svg')))) (l.length === 1 ? l[0] : hit).click(); else ev.target.blur(); } else if (ev.target.id === 'bw') { ev.preventDefault(); act.bw(); } else if (['pname', 'oname', 'jname', 'hook', 'wname', 'cfind'].includes(ev.target.id)) { ev.preventDefault(); ev.target.blur(); } else if (ev.target.id === 'wt' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); writeLog(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && S.view === 'log') { awake(true); tick(); } });

const dayOf = s => { const d = parseYmd(s); if (isNaN(d)) return s || ''; const o = { weekday: 'short', day: 'numeric', month: 'short' }; if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric'; return d.toLocaleDateString('en-GB', o); };
