// share.js: what travels between an athlete and a coach. No server and no account:
// a packet is packed into text, the person sends it themselves, the other side opens
// or pastes it. A coach's clients live under their own key, so a client's numbers can
// never mix into the coach's own history. Format: docs/day-record.md
const Share = {
  clients: {}, notes: [],
  load() {
    const c = Store.get('kinetic_axis_clients', {}); this.clients = c && typeof c === 'object' && !Array.isArray(c) ? c : {};
    const n = Store.get('kinetic_axis_coach_notes', []); this.notes = Array.isArray(n) ? n.filter(x => x && x.text) : [];
  },
  saveClients() { return Store.set('kinetic_axis_clients', this.clients); },
  saveNotes() { return Store.set('kinetic_axis_coach_notes', this.notes); },
  validId: v => typeof v === 'string' && /^p[a-z0-9]{8,40}$/.test(v),

  // --- packing ---
  async pack(kind, obj) {
    let bytes = new TextEncoder().encode(JSON.stringify(obj)), tag = 'p';
    if (typeof CompressionStream !== 'undefined') try { bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); tag = 'z'; } catch (e) {}
    let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); });
    return kind + tag + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  web: () => location.protocol === 'https:' && window.top === window,
  // A day goes to the coach version; an invite, notes and starting numbers go to the main one.
  page: kind => kind === 'd' ? (COACH ? '' : COACHURL) : MAIN,
  link(code) { return this.web() ? new URL(this.page(code[0]) || location.pathname, location.href.split('#')[0]).href + '#in=' + code : 'AXIS1:' + code; },
  async unpack(text) {
    const m = /(?:#in=|AXIS1:)([dins])([zp])([A-Za-z0-9_-]+)/.exec(String(text || '').replace(/\s+(?=[A-Za-z0-9_-]{40,})/g, ' ')); if (!m || m[3].length > 4e6) return null;
    try {
      let bytes = Uint8Array.from(atob(m[3].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      if (m[2] === 'z') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      const o = JSON.parse(new TextDecoder().decode(bytes));
      if (!o || o.v !== 1 || !o.from || !this.validId(o.from.id)) return null;
      return { kind: { d: 'days', i: 'invite', n: 'notes', s: 'setup' }[m[1]], v: 1, code: m[1] + m[2] + m[3], setup: this.cleanSetup(o.setup), from: { id: o.from.id, name: this.str(o.from.name, 60) }, to: this.validId(o.to) ? o.to : null, names: this.cleanNames(o.names), days: Array.isArray(o.days) ? o.days.map(x => this.cleanDay(x)).filter(Boolean).slice(0, 400) : [], notes: Array.isArray(o.notes) ? o.notes.map(x => this.cleanNote(x)).filter(Boolean).slice(0, 200) : [] };
    } catch (e) { return null; }
  },

  // --- anything that arrives is rebuilt field by field, never trusted as it came ---
  str: (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, n),
  n0: (v, max) => Math.min(max, Math.max(0, num(v))),
  cleanSets(a) { return (Array.isArray(a) ? a : []).slice(0, 30).map(s => ({ rpe: this.n0(s && s.rpe, 10) || null, steps: (Array.isArray(s && s.steps) ? s.steps : []).slice(0, 10).map(q => ({ kg: this.n0(q && q.kg, 2000), reps: q && q.reps != null ? this.n0(q.reps, 1000) : null, holdSec: this.n0(q && q.holdSec, 7200) || null, side: q && (q.side === 'one' || q.side === 'both') ? q.side : null, slow: !!(q && q.slow) })) })).filter(s => s.steps.length); },
  cleanDay(d) {
    if (!d || !/^\d{4}-\d\d-\d\d$/.test(d.date || '')) return null; const u = d.supplements;
    return { schema: 'axis.day/1', date: d.date, bodyweightKg: this.n0(d.bodyweightKg, 500) || null, waterGlasses: d.waterGlasses == null ? null : this.n0(d.waterGlasses, 40),
      supplements: u && typeof u === 'object' ? { creatine: !!u.creatine, multivitamin: !!u.multivitamin, omega3: !!u.omega3, vitaminD: !!u.vitaminD } : null,
      workouts: (Array.isArray(d.workouts) ? d.workouts : []).slice(0, 10).map(w => ({ id: this.str(w && w.id, 80), name: this.str(w && w.name, 80), startedAt: this.str(w && w.startedAt, 30), minutes: this.n0(w && w.minutes, 1440) || null, volumeKg: this.n0(w && w.volumeKg, 1e6),
        exercises: (Array.isArray(w && w.exercises) ? w.exercises : []).slice(0, 40).map(e => ({ name: this.str(e && e.name, 80), muscle: this.str(e && e.muscle, 40), superset: e && e.superset ? this.str(e.superset, 20) : null, notes: this.str(e && e.notes, 500), previous: this.cleanSets(e && e.previous), sets: this.cleanSets(e && e.sets) })) })) };
  },
  // A person's own starting numbers, sent to themselves: the sets to beat in each workout, and older sessions.
  cleanSet(x, deep) { const o = { w: this.n0(x && x.w, 2000), r: x && x.r != null ? this.n0(x.r, 1000) : null }; if (x && x.sec) o.sec = this.n0(x.sec, 7200); if (x && (x.side === 'one' || x.side === 'both')) o.side = x.side; if (x && x.slow) o.slow = true; if (!deep && x && Array.isArray(x.drops) && x.drops.length) o.drops = x.drops.slice(0, 9).map(q => this.cleanSet(q, true)); return o; },
  cleanSetup(o) {
    if (!o || typeof o !== 'object') return null; const arr = (v, n) => (Array.isArray(v) ? v : []).slice(0, n), sets = v => arr(v, 30).map(x => this.cleanSet(x));
    return { workouts: arr(o.workouts, 20).map(w => ({ id: this.str(w && w.id, 40), day: this.str(w && w.day, 40), asOf: /^\d{4}-\d\d-\d\d$/.test((w && w.asOf) || '') ? w.asOf : null, exercises: arr(w && w.exercises, 40).map(e => { const q = { name: this.str(e && e.name, 80), base: sets(e && e.base) }; if (e && e.ss) q.ss = this.str(e.ss, 20); return q; }).filter(e => e.name && e.base.length) })).filter(w => w.day && w.exercises.length),
      sessions: arr(o.sessions, 400).filter(s => s && /^\d{4}-\d\d-\d\d$/.test(s.date || '')).map(s => ({ type: this.str(s.type, 80), date: s.date, time: this.str(s.time, 8), bw: this.n0(s.bw, 500) || null, totalVolume: this.n0(s.totalVolume, 1e6), totalSets: this.n0(s.totalSets, 500), duration: this.n0(s.duration, 1440), startMs: this.n0(s.startMs, 9e12), exercises: arr(s.exercises, 40).map(e => ({ name: this.str(e && e.name, 80), maxSets: this.n0(e && e.maxSets, 50), sets: sets(e && e.sets) })).filter(e => e.name) })) };
  },
  addSetup(p) {
    p.setup.workouts.forEach(w => { const same = Data.workouts().find(t => t.id === w.id || t.from === w.id) || Data.workouts().find(t => norm(t.day) === norm(w.day)); let t = same && Data.ownCopy(same.id); if (!t) { t = { id: 'CUSTOM-' + Date.now() + '-' + Data.customs.length, label: 'Custom • ' + w.day, day: w.day, family: 'Custom', exercises: [] }; Data.customs.push(t); }
      w.exercises.forEach(e => { const k = t.exercises.findIndex(x => x.name === e.name); if (k < 0) t.exercises.push(Object.assign({ primary: Data.muscle(e.name) }, e)); else t.exercises[k] = Object.assign({}, t.exercises[k], e, { maxSets: e.base.length }); }); if (w.asOf) t.asOf = w.asOf; });
    const have = new Set(Data.sessions.map(s => s.date + s.type)); p.setup.sessions.forEach(s => { if (!have.has(s.date + s.type)) Data.sessions.push(normalizeSession(s)); });
    Data.hydratePRs(); Data.saveSessions(); return Data.saveCustoms();
  },
  cleanNames(o) { return o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o).slice(0, 200).map(([a, b]) => [this.str(a, 80), this.str(b, 80)]).filter(([a, b]) => a && b && a !== b) : []; },
  cleanNote(n) { const text = this.str(n && n.text, 800).trim(); return text ? { id: this.str(n.id, 60), date: this.str(n.date, 10), exercise: n.exercise ? this.str(n.exercise, 80) : null, set: this.n0(n.set, 50) || null, text, at: this.str(n.at, 30) } : null; },
  toSet(r) { const [m, ...d] = r.steps.map(q => { const o = { w: num(q.kg), r: q.holdSec ? 0 : q.reps }; if (q.holdSec) o.sec = q.holdSec; if (q.side) o.side = q.side; if (q.slow) o.slow = true; return o; }); if (d.length) m.drops = d; if (r.rpe) m.rpe = r.rpe; return m; },

  // --- athlete side ---
  days(range, want) {
    const from = new Date(); from.setDate(from.getDate() - range + 1); const lo = ymd(from), hi = ymd(new Date());
    const dates = new Set(Data.sessions.map(s => s.date)); if (want.body || want.daily) Object.keys(Data.supps).forEach(k => dates.add(k));
    return [...dates].filter(k => k >= lo && k <= hi).sort().map(k => {
      const d = Data.day(k); delete d.person; delete d.coachId; delete d.coachNotes;
      if (!want.body) d.bodyweightKg = null; if (!want.daily) { d.waterGlasses = null; d.supplements = null; }
      d.workouts.forEach(w => w.exercises.forEach(e => { if (!want.notes) e.notes = ''; const l = Data.last(e.name, Data.workout((Data.sessions.find(s => s.id === w.id) || {}).type), w.id); if (l) e.previous = l.sets.map(x => Data.setRecord(x)); e.sets.forEach(x => { delete x.at; }); }));
      return d;
    }).filter(d => d.workouts.length || d.bodyweightKg || d.waterGlasses || (d.supplements && Object.values(d.supplements).some(Boolean)));
  },
  summary(days) {
    return days.map(d => [nice2(d.date), ...d.workouts.map(w => `${w.name}: ${w.exercises.reduce((n, e) => n + e.sets.length, 0)} sets, ${Math.round(w.volumeKg)} kg${w.minutes ? `, ${w.minutes} min` : ''}\n` + w.exercises.map(e => `- ${e.name}: ${e.sets.map(s => setText(this.toSet(s))).join(' | ')}${e.notes ? ` (${e.notes})` : ''}`).join('\n')),
      d.bodyweightKg ? `Body weight ${kg(d.bodyweightKg)} kg` : '', d.waterGlasses ? `Water ${d.waterGlasses} of 8` : '', d.supplements && Object.values(d.supplements).some(Boolean) ? 'Took: ' + [['creatine', 'creatine'], ['multivitamin', 'multivitamin'], ['omega3', 'omega-3'], ['vitaminD', 'vitamin D3']].filter(([k]) => d.supplements[k]).map(x => x[1]).join(', ') : ''].filter(Boolean).join('\n')).join('\n\n');
  },
  noteFor(name) { return this.notes.filter(n => !n.seen && n.exercise === name).pop() || null; },
  addNotes(p) { let c = 0; p.notes.forEach(n => { if (n.exercise) n.exercise = Data.nameNow(n.exercise); }); const by = new Set(this.notes.map(n => n.id)); p.notes.forEach(n => { if (!by.has(n.id)) { this.notes.push(Object.assign({}, n, { from: p.from.name, seen: false })); c++; } }); this.saveNotes(); return c; },

  // --- coach side ---
  has(id) { return Object.prototype.hasOwnProperty.call(this.clients, id); },
  addDays(p) {
    const c = this.has(p.from.id) ? this.clients[p.from.id] : { id: p.from.id, name: p.from.name, days: {}, notes: [] };
    if (p.from.name) c.name = p.from.name; p.days.forEach(d => { c.days[d.date] = d; });
    // An exercise the client renamed keeps its line here too, days and notes alike.
    (p.names || []).forEach(([a, b]) => { Object.values(c.days).forEach(d => d.workouts.forEach(w => w.exercises.forEach(e => { if (e.name === a) e.name = b; }))); c.notes.forEach(n => { if (n.exercise === a) n.exercise = b; }); }); c.gotAt = new Date().toISOString(); this.clients[p.from.id] = c; return this.saveClients();
  },
  prev(c, date, name) { for (const k of Object.keys(c.days).filter(k => k < date).sort().reverse()) for (const w of c.days[k].workouts) { const e = w.exercises.find(x => x.name === name && x.sets.length); if (e) return e.sets; } return null; }
};
const nice2 = s => { const t = parseYmd(s); return isNaN(t) ? s : t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); };
