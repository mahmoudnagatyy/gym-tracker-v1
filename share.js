// share.js: what travels between an athlete and a coach by hand (link.js does it by itself). No server and no account:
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
  page: kind => kind === 'd' || kind === 'l' ? (COACH ? '' : COACHURL) : MAIN,
  link(code) { return this.web() ? new URL(this.page(code[0]) || location.pathname, location.href.split('#')[0]).href + '#in=' + code : 'AXIS1:' + code; },
  async unpack(text) {
    // WhatsApp adds a date and a name, hidden marks, and sometimes breaks the link over lines: the pieces are tried one by one, joined, until they make a whole.
    const t = String(text || '').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u00ad]/g, '').replace(/%23in(?:=|%3D)/gi, '#in='), at = /(?:#in=|AXIS1:)\s*([dinselam])([zp])/.exec(t); if (!at) return null;
    const run = /^[A-Za-z0-9_-]+(?:\s+[A-Za-z0-9_-]+)*/.exec(t.slice(at.index + at[0].length).replace(/^\s+/, '')); if (!run || run[0].length > 4e6) return null; const bits = run[0].split(/\s+/).slice(0, 4000); let code = '';
    for (let i = 0; i < bits.length; i++) { code += bits[i]; if (i > 60 && i < bits.length - 60) continue; const p = await this.unpack1([0, at[1], at[2], code]); if (p) return p; } return null;
  },
  async unpack1(m) {
    try {
      let bytes = Uint8Array.from(atob(m[3].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      if (m[2] === 'z') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      const o = JSON.parse(new TextDecoder().decode(bytes));
      if (!o || o.v !== 1 || !o.from || !this.validId(o.from.id)) return null;
      return { kind: { d: 'days', i: 'invite', n: 'notes', s: 'setup', e: 'plan', l: 'link', a: 'put', m: 'move' }[m[1]], v: 1, k: /^[0-9A-Za-z]{26,100}$/.test(o.k || '') ? o.k : null, code: m[1] + m[2] + m[3], f: o.f === 1, c: m[1] === 'm' && o.c && this.validId(o.c.id) ? { id: o.c.id, name: this.str(o.c.name, 60) } : null, m: m[1] === 'm' ? this.cleanMove(o.m) : null, setup: this.cleanSetup(o.setup), put: this.cleanPut(o.put), plan: o.plan ? Plan.clean(o.plan) : null, from: { id: o.from.id, name: this.str(o.from.name, 60) }, to: this.validId(o.to) ? o.to : null, names: this.cleanNames(o.names), start: this.cleanStart(o.start), days: Array.isArray(o.days) ? o.days.map(x => this.cleanDay(x)).filter(Boolean).slice(0, 400) : [], notes: Array.isArray(o.notes) ? o.notes.map(x => this.cleanNote(x)).filter(Boolean).slice(0, 200) : [] };
    } catch (e) { return null; }
  },

  // A signup on its way from the browser to the home screen. Health answers are never in it: they come from the database, or are asked again.
  cleanMove(o) { if (!o || !/^(new|started|sent|accepted)$/.test(o.s || '')) return null; return { s: o.s, p: this.str(o.p, 24), t: Object.prototype.hasOwnProperty.call(Q1, o.t || '') || /^(who|agree|send)$/.test(o.t || '') ? o.t : 'who', a: Ask.clean(o.a), l: o.l !== 0, b: o.b === 1, at: num(o.at) || 0, i: /^[0-9A-Za-z]{26,100}$/.test(o.i || '') ? o.i : '' }; },

  // --- anything that arrives is rebuilt field by field, never trusted as it came ---
  str: (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, n),
  n0: (v, max) => Math.min(max, Math.max(0, num(v))),
  cleanSets(a) { return (Array.isArray(a) ? a : []).slice(0, 30).map(s => ({ rpe: this.n0(s && s.rpe, 10) || null, restSec: Math.round(this.n0(s && s.restSec, 900)) || null, ...(s && s.round ? { round: Math.round(this.n0(s.round, 30)) } : {}), ...(s && s.whole ? { whole: true } : {}), steps: (Array.isArray(s && s.steps) ? s.steps : []).slice(0, 10).map(q => Object.assign(q && q.barKg != null ? { barKg: this.n0(q.barKg, 300) } : {}, { kg: this.n0(q && q.kg, 2000), reps: q && q.reps != null ? this.n0(q.reps, 1000) : null, holdSec: this.n0(q && q.holdSec, 7200) || null, side: q && (q.side === 'one' || q.side === 'both') ? q.side : null, slow: !!(q && q.slow) })) })).filter(s => s.steps.length); },
  // Sets someone wrote down for you, to go into a workout you already did: { on: the day, ss: a superset, ex: [{ name, muscle, sets }] }
  cleanPut(o) {
    if (!o || !Array.isArray(o.ex)) return null; const seen = {}, ex = o.ex.slice(0, 10).map(e => ({ name: Data.nameNow(this.str(e && e.name, 80).trim()), muscle: this.str(e && e.muscle, 40), sets: this.cleanSets(e && e.sets).map(s => this.toSet(s)).filter(isDone) })).filter(e => e.name && e.sets.length && !seen[norm(e.name)] && (seen[norm(e.name)] = 1));
    return ex.length ? { on: /^\d{4}-\d\d-\d\d$/.test(o.on || '') ? o.on : '', ss: !!o.ss && ex.length > 1, ex } : null;
  },
  cleanDay(d) {
    if (!d || !/^\d{4}-\d\d-\d\d$/.test(d.date || '')) return null; const u = d.supplements;
    return { schema: 'axis.day/1', date: d.date, bodyweightKg: this.n0(d.bodyweightKg, 500) || null, waterGlasses: d.waterGlasses == null ? null : this.n0(d.waterGlasses, 40),
      supplements: u && typeof u === 'object' ? { creatine: !!u.creatine, multivitamin: !!u.multivitamin, omega3: !!u.omega3, vitaminD: !!u.vitaminD } : null,
      otherSupplements: (Array.isArray(d.otherSupplements) ? d.otherSupplements : []).slice(0, 20).map(x => this.str(x, 40)).filter(Boolean), proteinG: this.n0(d.proteinG, 1000) || null, sleepHours: this.n0(d.sleepHours, 24) || null,
      cardio: (Array.isArray(d.cardio) ? d.cardio : []).slice(0, 12).map(x => ({ type: this.str(x && x.type, 12), minutes: Math.round(this.n0(x && x.minutes, 600)), km: this.n0(x && x.km, 300) || null })).filter(x => x.minutes),
      goals: { waterGlasses: this.n0(d.goals && d.goals.waterGlasses, 40) || 8, proteinG: this.n0(d.goals && d.goals.proteinG, 1000) || null },
      measurementsCm: d.measurementsCm && typeof d.measurementsCm === 'object' && !Array.isArray(d.measurementsCm) ? Object.fromEntries(Object.entries(d.measurementsCm).slice(0, 12).map(([k, v]) => [this.str(k, 20), this.n0(v, 400)]).filter(([k, v]) => k && v)) : null,
      workouts: (Array.isArray(d.workouts) ? d.workouts : []).slice(0, 10).map(w => ({ id: this.str(w && w.id, 80), name: this.str(w && w.name, 80), startedAt: this.str(w && w.startedAt, 30), minutes: this.n0(w && w.minutes, 1440) || null, volumeKg: this.n0(w && w.volumeKg, 1e6),
        exercises: (Array.isArray(w && w.exercises) ? w.exercises : []).slice(0, 40).map(e => ({ name: this.str(e && e.name, 80), muscle: this.str(e && e.muscle, 40), superset: e && e.superset ? this.str(e.superset, 20) : null, notes: this.str(e && e.notes, 500), previous: this.cleanSets(e && e.previous), sets: this.cleanSets(e && e.sets) })) })) };
  },
  // A person's own starting numbers, sent to themselves in one short link: for each starter workout, its exercises in
  // order, parted by ";". A set is kg x reps: 40x14, 60x6>40x6 a drop, 5h10 a 10 second hold, s slow, o one side, b both.
  cleanSetup(o) {
    if (!o || !Array.isArray(o.s) || !window.STARTER) return null;
    const one = t => { const m = /^(\d{1,4}(?:\.\d{1,2})?)(?:x(\d{1,3}|\?)|h(\d{1,4}))([sob]*)$/.exec(t); if (!m) return null; const q = { w: num(m[1]), r: m[3] ? 0 : m[2] === '?' ? null : num(m[2]) }; if (m[3]) q.sec = num(m[3]); if (/s/.test(m[4])) q.slow = true; if (/o/.test(m[4])) q.side = 'one'; if (/b/.test(m[4])) q.side = 'both'; return q; };
    const set = t => { const [m, ...d] = t.split('>').map(one); return m && d.every(Boolean) ? (d.length ? Object.assign(m, { drops: d }) : m) : null; };
    return { asOf: /^\d{4}-\d\d-\d\d$/.test(o.a || '') ? o.a : null, workouts: window.STARTER.workouts.map((w, i) => { const e = this.str(o.s[i], 3000).split(';'); return { id: w.id, day: w.day, exercises: w.exercises.map((x, k) => Object.assign({}, x, { base: (e[k] || '').split(' ').filter(Boolean).map(set).filter(Boolean).slice(0, 30) })).filter(x => x.base.length) }; }).filter(w => w.exercises.length) };
  },
  addSetup(p) {
    p.setup.workouts.forEach(w => { const same = Data.workouts().find(t => t.id === w.id || t.from === w.id) || Data.workouts().find(t => norm(t.day) === norm(w.day)); let t = same && Data.ownCopy(same.id); if (!t) { t = { id: 'CUSTOM-' + Date.now() + '-' + Data.customs.length, label: 'Custom • ' + w.day, day: w.day, family: 'Custom', exercises: [] }; Data.customs.push(t); }
      w.exercises.forEach(e => { Two.read(e.name, e.base); const k = t.exercises.findIndex(x => x.name === e.name); if (k < 0) t.exercises.push(Object.assign({ primary: Data.muscle(e.name) }, e)); else t.exercises[k] = Object.assign({}, t.exercises[k], e, { maxSets: e.base.length }); }); if (p.setup.asOf) t.asOf = p.setup.asOf; });
    return Data.saveCustoms();
  },
  cleanNames(o) { return o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o).slice(0, 200).map(([a, b]) => [this.str(a, 80), this.str(b, 80)]).filter(([a, b]) => a && b && a !== b) : []; },
  cleanNote(n) { const text = this.str(n && n.text, 800).trim(); return text ? { id: this.str(n.id, 60), date: this.str(n.date, 10), exercise: n.exercise ? this.str(n.exercise, 80) : null, set: this.n0(n.set, 50) || null, text, at: this.str(n.at, 30) } : null; },
  toSet(r) { const [m, ...d] = r.steps.map(q => { const o = { w: num(q.kg), r: q.holdSec ? 0 : q.reps }; if (q.barKg != null) o.b = num(q.barKg); if (q.holdSec) o.sec = q.holdSec; if (q.side) o.side = q.side; if (q.slow) o.slow = true; return o; }); if (d.length) m.drops = d; if (r.whole) [m, ...d].forEach(q => { if (q.b != null) q.tt = 1; }); if (r.round) m.rd = r.round; if (r.rpe) m.rpe = r.rpe; return m; },

  // --- athlete side ---
  days(range, want) {
    const from = new Date(); from.setDate(from.getDate() - range + 1); const lo = ymd(from), hi = ymd(new Date());
    const dates = new Set(Data.sessions.map(s => s.date)); if (want.body || want.daily) Object.keys(Data.supps).forEach(k => dates.add(k));
    return [...dates].filter(k => k >= lo && k <= hi).sort().map(k => this.dayOut(k, want)).filter(Boolean);
  },
  // One day as the coach gets it, or null when nothing in it may go. since: earlier numbers than this stay out of "last time" too.
  dayOut(k, want, since) {
      const d = Data.day(k); delete d.person; delete d.coachId; delete d.coachNotes;
      if (!want.body) { d.bodyweightKg = null; delete d.measurementsCm; } if (!want.daily) { d.waterGlasses = null; d.supplements = null; ['otherSupplements', 'proteinG', 'sleepHours', 'goals', 'cardio'].forEach(q => { delete d[q]; }); } ['otherSupplements', 'proteinG', 'sleepHours', 'measurementsCm', 'cardio'].forEach(q => { if (!d[q] || !Object.keys(d[q]).length && typeof d[q] === 'object') delete d[q]; });
      d.workouts.forEach(w => w.exercises.forEach(e => { if (!want.notes) e.notes = ''; const l = Data.last(e.name, Data.workout((Data.sessions.find(s => s.id === w.id) || {}).type), w.id); if (l && !(since && (l.date || '') < since)) e.previous = l.sets.map(x => Data.setRecord(x)); else if (since) e.previous = []; e.sets.forEach(x => { delete x.at; }); }));
      return d.workouts.length || d.bodyweightKg || d.waterGlasses || d.proteinG || d.sleepHours || d.measurementsCm || d.otherSupplements || d.cardio || (d.supplements && Object.values(d.supplements).some(Boolean)) ? d : null;
  },
  // The numbers a person started from: the sets that came with their workouts, before any workout was finished here.
  start() {
    const w = mine().map(t => ({ name: title(t), asOf: t.asOf || '', exercises: t.exercises.map(e => ({ name: e.name, muscle: e.primary || '', sets: doneSets({ sets: e.base || [] }).map(x => Data.setRecord(x)) })).filter(e => e.sets.length) })).filter(t => t.exercises.length); w.forEach(t => t.exercises.forEach(e => e.sets.forEach(x => { delete x.at; }))); return w.length ? { workouts: w } : null;
  },
  cleanStart(o) {
    const w = (o && Array.isArray(o.workouts) ? o.workouts : []).slice(0, 20).map(t => ({ name: this.str(t && t.name, 80), asOf: /^\d{4}-\d\d-\d\d$/.test(t && t.asOf || '') ? t.asOf : '', exercises: (Array.isArray(t && t.exercises) ? t.exercises : []).slice(0, 40).map(e => ({ name: this.str(e && e.name, 80), muscle: this.str(e && e.muscle, 40), sets: this.slimSets(this.cleanSets(e && e.sets)) })).filter(e => e.name && e.sets.length) })).filter(t => t.exercises.length); return w.length ? { workouts: w } : null;
  },
  startSets(c, name) { for (const w of (c.start || {}).workouts || []) { const e = w.exercises.find(x => x.name === name); if (e) return e.sets; } return null; },
  slimSets(l) { l.forEach(s => { ['rpe', 'restSec'].forEach(k => { if (!s[k]) delete s[k]; }); s.steps.forEach(q => ['holdSec', 'side', 'slow'].forEach(k => { if (!q[k]) delete q[k]; })); }); return l; },
  // The same day without its empty fields, for a coach's phone that holds many clients.
  slim(d) {
    const off = (o, l) => l.forEach(k => { const v = o[k]; if (!v || Array.isArray(v) && !v.length) delete o[k]; }); if (!d.proteinG && !d.waterGlasses) delete d.goals; off(d, ['bodyweightKg', 'waterGlasses', 'supplements', 'otherSupplements', 'proteinG', 'sleepHours', 'cardio', 'measurementsCm']);
    d.workouts.forEach(w => w.exercises.forEach(e => { this.slimSets(e.sets); this.slimSets(e.previous); off(e, ['superset', 'previous']); })); return d;
  },
  // Everything in a day beside its workouts, one line each. The coach's page and the text both read it from here.
  rest(d) {
    const g = d.goals || {}, sp = d.supplements || {}, t = [['creatine', 'creatine'], ['multivitamin', 'multivitamin'], ['omega3', 'omega-3'], ['vitaminD', 'vitamin D3']].filter(([k]) => sp[k]).map(x => x[1]).concat(d.otherSupplements || []), h = num(d.sleepHours), m = Object.entries(d.measurementsCm || {});
    return [d.bodyweightKg ? `Body weight ${kg(d.bodyweightKg)} kg` : '', d.proteinG ? `Protein ${kg(d.proteinG)} g${g.proteinG ? ` of ${kg(g.proteinG)}` : ''}` : '', d.waterGlasses ? `Water ${d.waterGlasses} of ${g.waterGlasses || 8}` : '', h ? `Sleep ${kg(h)} hours` : '', (d.cardio || []).length ? `Cardio: ${d.cardio.map(x => `${CARDIO[x.type] ? CARDIO[x.type].toLowerCase() : 'other'} ${x.minutes} min${x.km ? `, ${kg(x.km)} km` : ''}`).join('; ')}` : '', t.length ? `Took ${t.join(', ')}` : '', m.length ? m.map(([k, v]) => `${k} ${kg(v)} cm`).join(', ') : ''].filter(Boolean);
  },
  summary(days) {
    return days.map(d => [nice2(d.date), ...d.workouts.map(w => `${w.name}: ${w.exercises.reduce((n, e) => n + e.sets.length, 0)} sets, ${Math.round(w.volumeKg)} kg${w.minutes ? `, ${w.minutes} min` : ''}\n` + w.exercises.map(e => `- ${e.name}: ${e.sets.map(s => setText(this.toSet(s))).join(' | ')}${e.notes ? ` (${e.notes})` : ''}`).join('\n')),
      ...this.rest(d)].filter(Boolean).join('\n')).join('\n\n');
  },
  startText(o) { return o.workouts.map(w => `${w.name}, starting numbers${w.asOf ? ` (${dayOf(w.asOf)})` : ''}\n` + w.exercises.map(e => `- ${e.name}: ${e.sets.map(s => setText(this.toSet(s))).join(' | ')}`).join('\n')).join('\n\n'); },
  noteFor(name) { return this.notes.filter(n => !n.seen && n.exercise === name).pop() || null; },
  addNotes(p) { let c = 0; p.notes.forEach(n => { if (n.exercise) n.exercise = Data.nameNow(n.exercise); }); const by = new Set(this.notes.map(n => n.id)); p.notes.forEach(n => { if (!by.has(n.id)) { this.notes.push(Object.assign({}, n, { from: p.from.name, seen: false })); c++; } }); this.saveNotes(); return c; },

  // --- coach side ---
  has(id) { return Object.prototype.hasOwnProperty.call(this.clients, id); },
  addDays(p) {
    const c = this.has(p.from.id) ? this.clients[p.from.id] : { id: p.from.id, name: p.from.name, days: {}, notes: [] };
    if (p.from.name) c.name = p.from.name; p.days.forEach(d => { c.days[d.date] = d; }); if (p.start) c.start = p.start;
    // An exercise the client renamed keeps its line here too, days and notes alike.
    this.renamed(c, p.names); c.gotAt = new Date().toISOString(); this.clients[p.from.id] = c; return this.saveClients();
  },
  renamed(c, names) { (names || []).forEach(([a, b]) => { Object.values(c.days).forEach(d => d.workouts.forEach(w => w.exercises.forEach(e => { if (e.name === a) e.name = b; }))); ((c.start || {}).workouts || []).forEach(w => w.exercises.forEach(e => { if (e.name === a) e.name = b; })); c.notes.forEach(n => { if (n.exercise === a) n.exercise = b; }); }); },
  prev(c, date, name) { for (const k of Object.keys(c.days).filter(k => k < date).sort().reverse()) for (const w of c.days[k].workouts) { const e = w.exercises.find(x => x.name === name && x.sets.length); if (e) return e.sets; } return null; }
};
const nice2 = s => { const t = parseYmd(s); return isNaN(t) ? s : t.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); };
