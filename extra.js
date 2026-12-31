// extra.js: sets that were written down for you, left in your own private database, and put in the workout they belong to when AXIS opens.
// Only a phone that holds the secret of that box or that link is told about them (docs/day-record.md). Each one goes in once: what is in the workout
// already is counted first, it is remembered here, and the database marks it as taken. Nothing else in the workout changes, and there is an Undo.
// With no such workout on this phone, nothing changes and it waits. A lookup that fails says nothing and holds nothing up.
const Extra = {
  K: NS('axis_extra'), at: 0, busy: false, list: [], timer: 0, told: {}, what: {},
  box() { let o = null; try { o = JSON.parse(localStorage.getItem(this.K)); } catch (e) {} return o && typeof o === 'object' ? { done: o.done || {}, last: o.last || null } : { done: {}, last: null }; },
  keep(o) { try { localStorage.setItem(this.K, JSON.stringify(o)); return true; } catch (e) { return false; } },
  keys() { const s = Cloud.get(), l = Live.me(); return [s && s.on && s.key, l && !l.stop && !l.ended && l.key].filter(Boolean); },
  // { on: the day, until: started before this, by, ss, ex: [{ name, as: other names for it, muscle, sets }] }
  // or { on, until, by, fix: { notes: put it in the order its own notes ask for, ss: [two or more exercises], rounds: [[{ name, kg, reps }]], out: [{ name, kg, reps }] } }
  clean(v) {
    const day = /^\d{4}-\d\d-\d\d$/.test(v.on || '') ? v.on : '', until = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.until || '') ? v.until : ''; if (!day) return null;
    if (v.fix && typeof v.fix === 'object') { const one = l => (Array.isArray(l) ? l : []).slice(0, 30).map(x => ({ name: Share.str(x && x.name, 80).trim(), kg: num(x && x.kg), reps: num(x && x.reps) })).filter(x => x.name), nm = (Array.isArray(v.fix.ss) ? v.fix.ss : []).slice(0, 6).map(x => Share.str(x, 80).trim()).filter(Boolean); return { on: day, until, by: Share.str(v.by, 20) || BRAND.name, ex: nm.map(name => ({ name, as: [name], sets: [] })), fix: { notes: !!v.fix.notes, ss: nm, rounds: (Array.isArray(v.fix.rounds) ? v.fix.rounds : []).slice(0, 20).map(one), out: one(v.fix.out) } }; }
    const q = Share.cleanPut(v); if (!q || !q.on) return null; q.until = until; q.by = Share.str(v.by, 20) || BRAND.name; q.ex.forEach(e => { const o = v.ex.find(x => x && Data.nameNow(Share.str(x.name, 80).trim()) === e.name); e.as = [e.name].concat((Array.isArray(o && o.as) ? o.as : []).slice(0, 12).map(x => Share.str(x, 80).trim()).filter(Boolean)); }); return q;
  },
  async look() {
    const k = COACH ? [] : this.keys(); if (!k.length || this.busy || document.hidden || Date.now() - this.at < 3e4) return; this.busy = true; this.at = Date.now();
    try {
      const l = await Cloud.call('extra_look', { p_keys: k }), done = this.box().done; this.list = [];
      (Array.isArray(l) ? l : []).slice(0, 20).forEach(x => { if (!x || !/^[0-9a-f-]{36}$/.test(x.id || '')) return; if (done[x.id]) return void this.tell(x.id, done[x.id]); const q = this.clean(x.v || {}); if (q) this.list.push({ id: x.id, q }); });
    } catch (e) { if (typeof e !== 'string') console.error(e); } finally { this.busy = false; } this.turn();
  },
  tell(id, how) { if (this.told[id] === how) return; this.told[id] = how; Cloud.call('extra_done', { p_keys: this.keys(), p_id: id, p_how: how, p_note: this.what[id] || '' }).catch(() => { delete this.told[id]; }); },
  // Never under someone's hands: not while typing, holding, talking, in a sheet, or changing an older workout.
  idle: () => !S.sheet && !S.hold && !Voice.rec && S.view !== 'done' && !(D && D.editing) && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || ''),
  turn() {
    clearTimeout(this.timer); if (!this.list.length) return; if (!this.idle()) { this.timer = setTimeout(() => this.turn(), 2000); return; }
    const go = () => { this.list = this.list.filter(({ id, q }) => { const how = this.box().done[id] ? 'gone' : q.fix ? this.fix(id, q) : this.put(id, q); if (how !== 'gone' && how !== 'busy') this.tell(id, how); return how === 'busy' || how === 'waiting'; }); if (this.list.length) this.timer = setTimeout(() => this.turn(), 5000); };
    // Two copies of AXIS open in one browser: one of them does it, the other sees that it's done.
    if (navigator.locks && navigator.locks.request) navigator.locks.request(this.K, { ifAvailable: true }, async l => { if (l) go(); else this.timer = setTimeout(() => this.turn(), 3000); }).catch(() => {}); else go();
  },
  fits(w, q) { return w.date === q.on || !!q.until && num(w.startMs) >= +parseYmd(q.on) && num(w.startMs) < +new Date(q.until); },
  of: (w, e) => w.exercises.find(x => e.as.some(n => norm(n) === norm(x.name))),
  // What is still missing of one exercise: what the workout has already counts, by its whole weight or by its side.
  lack(x, e) {
    const sig = (s, side) => stepsOf(s).map(p => `${side ? p.b ? (num(p.w) - num(p.b)) / 2 : '-' : num(p.w)}x${num(p.r)}x${num(p.sec)}`).join('+'), have = x ? doneSets(x) : [], all = have.map(s => sig(s)), one = have.map(s => sig(s, true)), W = e.sets.map(s => sig(s)), side = !W.some(s => all.includes(s)) && W.some(s => one.includes(s)), left = side ? one : all;
    return { side, sets: e.sets.filter((s, i) => { const k = left.indexOf(W[i]); if (k < 0) return true; left.splice(k, 1); return false; }).map(s => { if (!side) return s; const b = Two.bar(x.name), up = p => Object.assign({}, p, { w: num(p.w) * 2 + b, b }), r = up(s); if (s.drops) r.drops = s.drops.map(up); return r; }) };
  },
  put(id, q) {
    const raw = Store.text('kinetic_sessions'); if (!D && raw != null && raw !== JSON.stringify(Data.sessions)) Log.quiet(() => Data.load());      // another copy of AXIS saved something meanwhile
    const l = (D && !D.editing ? [D] : []).concat(Data.sessions.filter(s => !D || s.id !== D.id)).filter(w => this.fits(w, q) && w.exercises.some(e => doneSets(e).length)); if (!l.length) return 'waiting';
    const has = w => q.ex.some(e => this.of(w, e)) ? 1 : 0, w = l.sort((a, b) => has(b) - has(a) || num(b.startMs) - num(a.startMs))[0], now = w === D; if (D && !now && S.view === 'log') return 'busy';
    const known = [...Data.customs, ...Data.sessions], m = Object.assign({}, q, { ex: q.ex.map(e => { const x = this.of(w, e), k = x || known.map(t => this.of(t, e)).find(Boolean), g = this.lack(x, e); return Object.assign({}, e, { name: k ? k.name : e.name, sets: g.sets, side: g.side }); }) }), n = m.ex.reduce((t, e) => t + e.sets.length, 0), o = this.box();
    if (!n) { o.done[id] = 'already'; this.keep(o); return 'already'; }
    const names = `${list(m.ex.filter(e => e.sets.length).map(e => e.name))} added`, sub = t => `${title({ label: Data.labelOf(t) })}, ${dayOf(t.date)}, ${plural(n, 'set')}`;
    if (now) {
      const was = JSON.stringify(D), c = cur(); Log.as(q.by, () => { putMix(D, m, true); if (c && D.pad && m.ex.some(e => norm(e.name) === norm(c.name))) fill(); save(); }); const h = Log.hash(JSON.stringify(D.exercises)); o.done[id] = 'added'; this.keep(o); marked(was, names);
      if (S.view !== 'log') gone = { on: true, msg: names, sub: sub(D), at: Date.now(), back: () => { if (!D || Log.hash(JSON.stringify(D.exercises)) !== h) return false; D = JSON.parse(was); save(); gone = null; this.undone(id); return true; } };
    } else {
      const t = clone(w); putMix(t, m); if (!this.save(id, q, w, t, m.ex.map(e => e.name), names, sub(t))) return 'busy';
    }
    render(); toast(names); return 'added';
  },
  // One finished workout is replaced by its new version, with what is needed to put the old one back.
  save(id, q, w, t, about, msg, sub) {
    const o = this.box(), old = clone(w), prs = Object.fromEntries(about.map(n => [n, Data.prs[n] ? clone(Data.prs[n]) : null])), i = Data.sessions.indexOf(w), r = Log.as(q.by, () => Data.finish(t));
    if (!r.saved) { Log.quiet(() => { Data.sessions[i] = old; Object.entries(prs).forEach(([k, v]) => { if (v) Data.prs[k] = v; else delete Data.prs[k]; }); Data.hydratePRs(); Data.saveSessions(); }); return false; }
    o.done[id] = 'added'; o.last = { id, sid: t.id, old, prs, at: Date.now(), h: Log.hash(JSON.stringify(Data.sessions[i])), msg, sub }; this.keep(o); this.line(); return true;
  },
  // The exercise someone means, however they spelled it: every word of it has to be in the name, give or take a letter or two.
  near(l, text) {
    const flat = x => norm(x).replace(/ /g, ''), words = norm(text).split(' ').filter(x => x.length > 2), all = words.reduce((n, x) => n + x.length, 0); if (!all) return null;
    const far = (p, h) => { let a = Array(h.length + 1).fill(0); for (let i = 1; i <= p.length; i++) { const b = [i]; for (let j = 1; j <= h.length; j++) b[j] = Math.min(a[j - 1] + (p[i - 1] === h[j - 1] ? 0 : 1), a[j] + 1, b[j - 1] + 1); a = b; } return Math.min(...a); };
    return l.map(e => { const h = flat(e.name), sc = words.reduce((n, x) => { const f = far(x, h); return f <= (x.length > 6 ? 2 : x.length > 4 ? 1 : 0) ? n + x.length - f : n; }, 0) / all; return { e, sc: sc + (doneSets(e).length ? .001 : 0) }; }).filter(x => x.sc >= .8).sort((a, b) => b.sc - a.sc || a.e.name.length - b.e.name.length).map(x => x.e)[0] || null;
  },
  fix(id, q) {
    const raw = Store.text('kinetic_sessions'); if (!D && raw != null && raw !== JSON.stringify(Data.sessions)) Log.quiet(() => Data.load());
    const f = q.fix, l = Data.sessions.filter(w => this.fits(w, q) && w.exercises.some(e => doneSets(e).length) && f.ss.every(n => this.near(w.exercises, n))); if (!l.length) return 'waiting'; if (D && S.view === 'log') return 'busy';
    const w = l.sort((a, b) => num(b.startMs) - num(a.startMs))[0], t = clone(w), X = t.exercises, miss = [], sameSet = (s, r) => num(s.w) === r.kg && num(s.r) === r.reps && !(s.drops || []).length, find = n => this.near(X, n); let k = 0;
    f.out.forEach(r => { const e = find(r.name), i = e ? e.sets.findIndex(s => sameSet(s, r)) : -1; if (i >= 0) { e.sets.splice(i, 1); k++; } else miss.push(`${r.name} ${r.kg}x${r.reps}`); });
    if (f.notes) X.slice().forEach(e => { const m = /^\W*(after|before)\s+([^\n.,;!]+)/i.exec(e.notes || ''); if (!m) return; const rest = X.filter(x => x !== e), to = this.near(rest, m[2]); if (!to) return void miss.push(`${e.name}: ${m[0]}`); X.splice(X.indexOf(e), 1); const g = X.filter(x => x === to || to.ss && x.ss === to.ss).map(x => X.indexOf(x)); X.splice(/after/i.test(m[1]) ? Math.max(...g) + 1 : Math.min(...g), 0, e); k++; });
    if (f.ss.length > 1) { const g = f.ss.map(find).filter((x, i, a) => x && a.indexOf(x) === i), at = Math.min(...g.map(x => X.indexOf(x))), ss = 'p' + Date.now(); if (g.length > 1) { const o = X.filter(x => !g.includes(x)); o.splice(at, 0, ...g); X.splice(0, X.length, ...o); g.forEach(x => { x.ss = ss; x.sets.forEach(s => { delete s.rd; }); }); loose(t); k++; f.rounds.forEach((l, i) => l.forEach(r => { const e = find(r.name), s = e && g.includes(e) && e.sets.find(s => !s.rd && sameSet(s, r)); if (s) { s.rd = i + 1; if (s.b != null) s.tt = 1; } else miss.push(`round ${i + 1} ${r.name} ${r.kg}x${r.reps}`); })); } }
    this.what[id] = `${X.filter(e => doneSets(e).length).map(e => e.name + (e.ss ? '*' : '')).join(' | ')}${miss.length ? ` ## not found: ${miss.join('; ')}` : ''}`.slice(0, 900);
    if (!k) { const o = this.box(); o.done[id] = 'already'; this.keep(o); return 'already'; } if (!this.save(id, q, w, t, X.map(e => e.name), 'Your workout is in order', `${title({ label: Data.labelOf(t) })}, ${dayOf(t.date)}`)) return 'busy';
    render(); toast('Your workout is in order'); return 'added';
  },
  undone(id) { const o = this.box(); o.done[id] = 'undone'; o.last = null; this.keep(o); this.tell(id, 'undone'); },
  // The line with Undo on the home screen. It is still there after AXIS was closed, for half a day, as long as that workout wasn't changed since.
  line() {
    const z = this.box().last, at = () => z ? Data.sessions.findIndex(s => s.id === z.sid) : -1, same = () => { const i = at(); return i >= 0 && Log.hash(JSON.stringify(Data.sessions[i])) === z.h; }; if (!z || Date.now() - z.at > 432e5 || !same()) return;
    gone = { on: true, for: 432e5, msg: z.msg, sub: z.sub, at: z.at, back: () => { if (!same()) return false; Data.sessions[at()] = z.old; Object.entries(z.prs).forEach(([k, v]) => { if (v) Data.prs[k] = v; else delete Data.prs[k]; }); Data.hydratePRs(); Data.saveSessions(); Sync.push(); gone = null; this.undone(z.id); return true; } };
  }
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) Extra.look(); }); window.addEventListener('online', () => { Extra.at = 0; Extra.look(); });
window.addEventListener('storage', e => { if (e.key === Extra.K && !D) { Log.quiet(() => Data.load()); if (Extra.idle()) render(); } });
