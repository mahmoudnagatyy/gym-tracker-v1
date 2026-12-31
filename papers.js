// papers.js: what a coach writes for one client, and how it gets there: a training plan, a diet plan, the subscription's dates, offers, and a workout they did
// together. Each is one paper with an id, sent by the coach's key and read by the client's (supabase/006_client.sql). The client's app keeps papers apart from
// everything the client made: a paper never changes a workout, a day or a setting by itself. The app writes no number of its own into any of them.
const PDFS = false;   // the plans as PDF: false hides every way to one, on both sides
const CARE = false;   // signup, and what a coach writes for one client (plans, subscription, offers): false hides the ways in, for a release without them
const WD7 = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], WD7N = [6, 0, 1, 2, 3, 4, 5];      // the week starts on Saturday; the numbers are Date's own
const isDay = s => /^20\d\d-\d\d-\d\d$/.test(s || '') && !isNaN(parseYmd(s)), CALMIN = 1200;
const Doc = {
  s: (v, n) => Share.str(v, n).replace(/\s+/g, ' ').trim(), long: (v, n) => Share.str(v, n).replace(/\r/g, '').trim(), id: v => Share.str(v, 40).replace(/[^\w-]/g, ''), n: (v, m, d = 0) => Math.round(Share.n0(v, m) * 10 ** d) / 10 ** d, arr: (a, n) => (Array.isArray(a) ? a : []).slice(0, n),
  // { n, note, w: [{ id, n, note, on: [0..6], ex: [{ n, m, s sets, r reps, kg, rest, ss, x note }] }] }
  train(o) {
    if (!o || typeof o !== 'object') return null; const seen = new Set(), days = new Set();
    const w = this.arr(o.w, 14).map(t => { const g = {}; let k = 0; const ex = this.arr(t && t.ex, 30).map(e => { const x = { n: this.s(e && e.n, 80), m: this.s(e && e.m, 40), s: Math.min(12, Math.max(1, Math.round(num(e && e.s)) || 3)) }, r = this.s(e && e.r, 24), kgs = this.n(e && e.kg, 1000, 2), rest = Math.round(this.n(e && e.rest, 900)), nt = this.long(e && e.x, 300); if (r) x.r = r; if (kgs) x.kg = kgs; if (rest) x.rest = rest; if (nt) x.x = nt; if (e && e.ss) x.ss = g[e.ss] = g[e.ss] || 'abcdefghijklmnopqrstuvwxyz'[k++] || 'z'; return x; }).filter(e => e.n); ex.forEach((e, i) => { if (e.ss && !ex.some((q, j) => j !== i && q.ss === e.ss)) delete e.ss; });
      const on = [...new Set(this.arr(t && t.on, 7).map(Number).filter(d => d >= 0 && d < 7 && Number.isInteger(d) && !days.has(d)))]; on.forEach(d => days.add(d)); const q = { id: this.id(t && t.id), n: this.s(t && t.n, 40), on, ex }, nt = this.long(t && t.note, 300); if (nt) q.note = nt; return q; }).filter(t => t.id && t.n && t.ex.length && !seen.has(t.id) && seen.add(t.id));
    return w.length ? Object.assign({ v: 1, n: this.s(o.n, 60) || 'Training plan', w }, this.long(o.note, 1000) ? { note: this.long(o.note, 1000) } : {}) : null;
  },
  // { n, note, goal: { cal, p, c, f }, d: [{ id, n, on: [0..6], m: [{ n, at, f: [{ t, q, cal, p, c, f }], swap, note }] }] }. on is empty for the day that covers the rest.
  diet(o) {
    if (!o || typeof o !== 'object') return null; const nums = (q, m) => { const r = {}; Object.keys(m).forEach(k => { const v = Math.round(this.n(q && q[k], m[k], 1)); if (v) r[k] = v; }); return r; }, taken = new Set();
    const d = this.arr(o.d, 7).map(t => { const on = [...new Set(this.arr(t && t.on, 7).map(Number).filter(x => x >= 0 && x < 7 && Number.isInteger(x) && !taken.has(x)))]; on.forEach(x => taken.add(x)); return { id: this.id(t && t.id) || 'd', n: this.s(t && t.n, 40), on, m: this.arr(t && t.m, 10).map(m => { const q = { n: this.s(m && m.n, 40), f: this.arr(m && m.f, 25).map(f => Object.assign({ t: this.s(f && f.t, 80), q: this.s(f && f.q, 40) }, nums(f, { cal: 5000, p: 400, c: 900, f: 400 }), f && (f.cal === 0 || f.cal === '0') ? { cal: 0 } : {})).filter(f => f.t) }, at = this.s(m && m.at, 12), sw = this.long(m && m.swap, 300), nt = this.long(m && m.note, 300); if (at) q.at = at; if (sw) q.swap = sw; if (nt) q.note = nt; return q; }).filter(m => m.n && (m.f.length || m.note)) }; }).filter(t => t.m.length);
    if (!d.length) return null; const goal = nums(o.goal, { cal: 9000, p: 600, c: 1500, f: 500 }); return Object.assign({ v: 1, n: this.s(o.n, 60) || 'Diet plan', d }, Object.keys(goal).length ? { goal } : {}, this.long(o.note, 1000) ? { note: this.long(o.note, 1000) } : {});
  },
  sum(m) { const f = Array.isArray(m) ? m.flatMap(x => x.f) : m.f, r = { cal: 0, p: 0, c: 0, f: 0, no: 0, n: f.length }; f.forEach(x => { ['cal', 'p', 'c', 'f'].forEach(k => { r[k] += num(x[k]); }); if (x.cal == null || x.cal === '') r.no++; }); return r; },
  // What a diet plan's days add up to, one line for each kind of day: { t, s, no: what has no calories, low, off: against the target }. A day is judged only when all of it is counted.
  days(d) { const g = num(d && d.goal && d.goal.cal); return ((d && d.d) || []).map(t => { const s = this.sum(t.m), bare = t.m.filter(m => !m.f.length && m.note).length, no = s.no + bare; return { t, s, no, low: !no && s.n > 0 && s.cal < CALMIN, off: !no && g ? s.cal - g : null }; }); },
  // { start, end, n: what they took, note, past: [{ start, end, n }] }. Both days count: a subscription to the 31st still runs on the 31st.
  sub(o) { if (!o || !isDay(o.start) || !isDay(o.end) || o.end < o.start) return null; const one = q => ({ start: q.start, end: q.end, n: this.s(q.n, 40) }); return Object.assign({ v: 1 }, one(o), this.long(o.note, 300) ? { note: this.long(o.note, 300) } : {}, { past: this.arr(o.past, 24).filter(q => q && isDay(q.start) && isDay(q.end) && q.end >= q.start).map(one) }); },
  offer(o) { const t = this.s(o && o.t, 60); return t ? { v: 1, t, x: this.long(o.x, 300), price: this.s(o.price, 40), when: ['now', 'end', 'good'].includes(o.when) ? o.when : 'now', until: isDay(o.until) ? o.until : '' } : null; },
  // A workout done together: sets as a day record has them.
  work(o) { if (!o || !isDay(o.date)) return null; const ex = this.arr(o.ex, 40).map(e => ({ name: this.s(e && e.name, 80), muscle: this.s(e && e.muscle, 40), ss: this.s(e && e.ss, 20), notes: this.long(e && e.notes, 500), sets: Share.slimSets(Share.cleanSets(e && e.sets)) })).filter(e => e.name && e.sets.length); return ex.length ? { v: 1, date: o.date, n: this.s(o.n, 60) || 'Workout', wid: this.id(o.wid), min: Math.round(this.n(o.min, 600)), ex } : null; },
  clean(k, o) { return ['train', 'diet', 'sub', 'offer', 'work'].includes(k) ? this[k](o) : null; }
};

// --- the coach's side: each client's papers, under c.w[id] = { k, doc (as sent, or to send), draft, q (waits to go), out (sent when), said } ------------------
const Papers = {
  of: c => c.w || (c.w = {}), get(c, id) { return (c.w || {})[id] || null; }, list(c, k) { return Object.entries(c.w || {}).filter(([, x]) => x.k === k && !x.gone).map(([id, x]) => Object.assign({ id }, x)); },
  linked(c) { const x = Live.of(c.id); return !!(x && x.on && !x.ended && !x.stop); },
  save() { clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 350); }, flush() { clearTimeout(this.t); this.t = 0; if (!Share.saveClients()) toast('This phone is full, so that wasn’t saved'); },
  send(c, id, k, doc) { const d = Doc.clean(k, doc); if (!d) return false; const w = this.of(c), x = w[id] || (w[id] = { k }); x.doc = d; x.q = 1; x.at = Date.now(); delete x.draft; delete x.gone; if (k !== 'sub') delete x.said; this.flush(); this.push(); return true; },
  take(c, id) { const x = this.get(c, id); if (!x) return; if (x.out) { x.gone = 1; x.q = 1; x.at = Date.now(); } else delete c.w[id]; this.flush(); this.push(); },
  busy: false, again: false, err: '',
  async push() {
    if (this.busy) { this.again = true; return; } this.busy = true; let done = 0;
    try {
      for (const c of Object.values(Share.clients)) {
        if (!this.linked(c)) continue; const l = Object.entries(c.w || {}).filter(([, x]) => x.q).slice(0, 20); if (!l.length) continue; const row = Live.of(c.id), was = l.map(([, x]) => x.at);
        const j = await Live.call('paper_put', { p_key: row.key, p_list: l.map(([id, x]) => ({ id, k: x.k, v: x.gone ? null : x.doc })) }); if (j.state !== 'on') continue;
        l.forEach(([id, x], i) => { if (x.at !== was[i] && !x.gone) return; if (x.gone) { if (x.draft) c.w[id] = { k: x.k, draft: x.draft }; else delete c.w[id]; } else { x.q = 0; x.out = Date.now(); } done++; }); this.flush();
      } this.err = '';
    } catch (e) { if (typeof e !== 'string') throw e; this.err = e; }
    finally { this.busy = false; if (this.again) { this.again = false; setTimeout(() => this.push(), 50); } if (done) this.paint(); }
  },
  // What the clients answered: opened, trains it, interested, added.
  async hear() {
    let n = 0; for (const [lid, x] of Object.entries(Live.rows())) { if (!x.on || x.ended || x.stop || !Share.has(x.id) || !(num(x.fr) > num(x.rr))) continue; const c = Share.clients[x.id];
      try { const j = await Live.call('paper_said', { p_key: x.key, p_since: num(x.rr) }); if (j.state !== 'on') continue; (Array.isArray(j.list) ? j.list : []).forEach(q => { const w = q && this.get(c, q.id), v = (q && q.v) || {}; if (!w) return; const said = { seen: num(v.seen), on: num(v.on), yes: num(v.yes), no: num(v.no), add: num(v.add) }, new1 = said.yes && !(w.said || {}).yes; w.said = said; n++; if (new1) { w.hot = 1; Log.as(c.name || 'Client', () => Log.add({ g: 'coach', h: `Is interested in ${w.doc.t}` })); } }); Live.row(lid, { rr: num(j.rev) }); } catch (e) { if (typeof e !== 'string') throw e; } }
    if (n) { this.flush(); this.paint(); }
  },
  paint() { if (Live.free() && /^(clients|home)$/.test(S.view)) render(); }
};
{ const l0 = Live.look; Live.look = async function () { await l0.call(this); await Papers.push(); await Papers.hear(); }; }
document.addEventListener('visibilitychange', () => { if (document.hidden && Papers.t) Papers.flush(); });

// --- the client's side: what came, under its own name in this browser ---------------------------------------------------------------------------------------
const Given = {
  K: NS('axis_given'), busy: false, mem: null,
  all() { if (!this.mem) this.mem = Object.assign({ rev: 0, l: {}, say: {} }, Live.read(this.K, {})); return this.mem; }, keep() { return Live.write(this.K, this.all()); },
  get(k) { const x = Object.values(this.all().l).filter(q => q.k === k).sort((a, b) => b.at - a.at)[0]; return x || null; }, idOf(k) { const e = Object.entries(this.all().l).filter(([, q]) => q.k === k).sort((a, b) => b[1].at - a[1].at)[0]; return e ? e[0] : ''; }, list(k) { return Object.entries(this.all().l).filter(([, x]) => x.k === k).map(([id, x]) => Object.assign({ id }, x)); },
  from: () => (((Live.me() || {}).coach || Data.profile.coach || {}).name) || 'Your coach',
  say(id, f) { const a = this.all(), x = a.l[id]; if (!x) return; x.said = Object.assign(x.said || {}, f); a.say[id] = 1; this.keep(); if (Live.on()) this.go(); },
  async go() {
    if (this.busy || !Live.on()) return; this.busy = true; let n = 0; const key = Live.me().key;
    try {
      const a = this.all(); if (a.key !== Log.hash(key)) { a.key = Log.hash(key); a.rev = 0; }          // a new link counts from its own start; what is here stays
      for (let i = 0; i < 20; i++) { const j = await Live.call('paper_get', { p_key: key, p_since: a.rev }); if (j.state !== 'on') return; n += this.take(j); a.rev = num(j.rev); this.keep(); if (!j.more) break; }
      const ids = Object.keys(a.say).filter(id => a.l[id]).slice(0, 20); if (ids.length) { const j = await Live.call('paper_say', { p_key: key, p_list: ids.map(id => ({ id, v: a.l[id].said || {} })) }); if (j.state === 'on') { ids.forEach(id => { delete a.say[id]; }); this.keep(); } }
    } catch (e) { if (typeof e !== 'string') throw e; } finally { this.busy = false; if (n && Live.free() && /^(home|you|body)$/.test(S.view)) render(); }
  },
  take(j) {
    const a = this.all(), was = this.get('train'); let n = 0; (Array.isArray(j.list) ? j.list : []).forEach(q => {
      if (!q || !/^[\w-]{1,60}$/.test(q.id || '')) return; const doc = q.v ? Doc.clean(q.k, q.v) : null, old = a.l[q.id]; if (!doc) { if (old && old.k !== 'work') { delete a.l[q.id]; n++; } return; }
      if (old && JSON.stringify(old.doc) === JSON.stringify(doc)) return; const x = { k: q.k, doc, at: Date.now(), new: 1, by: this.from() }; if (old) { x.said = q.k === 'offer' ? {} : old.said; if (old.on) x.on = 1; if (q.k === 'train' && old.doc) x.ch = Follow.diff(planShape(old.doc), planShape(doc)); if (q.k === 'work' && (old.said || {}).add) return; } a.l[q.id] = x; n++;
      if (q.k === 'train' && !x.on && !(was && was.on) && !ownW().length) x.on = 1;                      // nobody's own workouts to step in front of: it shows on Home at once
      Log.as(this.from(), () => Log.add({ g: 'coach', h: `${old ? 'Changed' : 'Sent'} ${{ train: 'your training plan', diet: 'your diet plan', sub: 'your subscription dates', offer: 'an offer', work: 'a workout you did together' }[q.k]}` }));
    }); return n;
  }
};
const planShape = d => ({ workouts: d.w.map(t => ({ id: t.id, name: t.n, exercises: t.ex.map(e => Object.assign({ name: e.n, sets: e.s }, e.ss ? { superset: e.ss } : {}, { t: [e.r, e.kg, e.rest, e.x].join('|') })) })) });
{ const g0 = Live.go; Live.go = async function () { await g0.call(this); await Given.go(); }; const f0 = Live.forget; Live.forget = async function () { Given.mem = { rev: 0, l: {}, say: {} }; Live.write(Given.K, {}); return f0.call(this); }; }
