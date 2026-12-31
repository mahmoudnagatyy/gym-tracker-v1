// extra.js: sets that were written down for you, left in your own private database, and put in the workout they belong to when AXIS opens.
// Only a phone that holds the secret of that box or that link is told about them (docs/day-record.md). Each one goes in once: what is in the workout
// already is counted first, it is remembered here, and the database marks it as taken. Nothing else in the workout changes, and there is an Undo.
// With no such workout on this phone, nothing changes and it waits. A lookup that fails says nothing and holds nothing up.
const Extra = {
  K: NS('axis_extra'), at: 0, busy: false, list: [], timer: 0, told: {},
  box() { let o = null; try { o = JSON.parse(localStorage.getItem(this.K)); } catch (e) {} return o && typeof o === 'object' ? { done: o.done || {}, last: o.last || null } : { done: {}, last: null }; },
  keep(o) { try { localStorage.setItem(this.K, JSON.stringify(o)); return true; } catch (e) { return false; } },
  keys() { const s = Cloud.get(), l = Live.me(); return [s && s.on && s.key, l && !l.stop && !l.ended && l.key].filter(Boolean); },
  // { on: the day, until: started before this, by, ss, ex: [{ name, as: other names for it, muscle, sets }] }
  clean(v) { const q = Share.cleanPut(v); if (!q || !q.on) return null; q.until = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.until || '') ? v.until : ''; q.by = Share.str(v.by, 20) || 'AXIS'; q.ex.forEach(e => { const o = v.ex.find(x => x && Data.nameNow(Share.str(x.name, 80).trim()) === e.name); e.as = [e.name].concat((Array.isArray(o && o.as) ? o.as : []).slice(0, 12).map(x => Share.str(x, 80).trim()).filter(Boolean)); }); return q; },
  async look() {
    const k = COACH ? [] : this.keys(); if (!k.length || this.busy || document.hidden || Date.now() - this.at < 3e4) return; this.busy = true; this.at = Date.now();
    try {
      const l = await Cloud.call('extra_look', { p_keys: k }), done = this.box().done; this.list = [];
      (Array.isArray(l) ? l : []).slice(0, 20).forEach(x => { if (!x || !/^[0-9a-f-]{36}$/.test(x.id || '')) return; if (done[x.id]) return void this.tell(x.id, done[x.id]); const q = this.clean(x.v || {}); if (q) this.list.push({ id: x.id, q }); });
    } catch (e) { if (typeof e !== 'string') console.error(e); } finally { this.busy = false; } this.turn();
  },
  tell(id, how) { if (this.told[id] === how) return; this.told[id] = how; Cloud.call('extra_done', { p_keys: this.keys(), p_id: id, p_how: how }).catch(() => { delete this.told[id]; }); },
  // Never under someone's hands: not while typing, holding, talking, in a sheet, or changing an older workout.
  idle: () => !S.sheet && !S.hold && !Voice.rec && S.view !== 'done' && !(D && D.editing) && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || ''),
  turn() {
    clearTimeout(this.timer); if (!this.list.length) return; if (!this.idle()) { this.timer = setTimeout(() => this.turn(), 2000); return; }
    const go = () => { this.list = this.list.filter(({ id, q }) => { const how = this.box().done[id] ? 'gone' : this.put(id, q); if (how !== 'gone' && how !== 'busy') this.tell(id, how); return how === 'busy' || how === 'waiting'; }); if (this.list.length) this.timer = setTimeout(() => this.turn(), 5000); };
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
      const old = clone(w), t = clone(w), prs = Object.fromEntries(m.ex.map(e => [e.name, Data.prs[e.name] ? clone(Data.prs[e.name]) : null])), i = Data.sessions.indexOf(w); putMix(t, m); const r = Log.as(q.by, () => Data.finish(t));
      if (!r.saved) { Log.quiet(() => { Data.sessions[i] = old; Object.entries(prs).forEach(([k, v]) => { if (v) Data.prs[k] = v; else delete Data.prs[k]; }); Data.hydratePRs(); Data.saveSessions(); }); return 'busy'; }
      o.done[id] = 'added'; o.last = { id, sid: t.id, old, prs, at: Date.now(), h: Log.hash(JSON.stringify(Data.sessions[i])), msg: names, sub: sub(t) }; this.keep(o); this.line();
    }
    render(); toast(names); return 'added';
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
