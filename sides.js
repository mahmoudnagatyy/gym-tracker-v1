// sides.js: lifts loaded with plates on both sides. You think in one side (30), the bar holds both and weighs something itself (30 × 2 + 20 = 80).
// One rule keeps every number right: a saved weight is always the total, w. A set entered by its side also keeps the bar it was on, b, so the side
// can be read back: (w - b) / 2. Records, volume, strength and the coach read w and never need to know. Only what you type and see on such a lift is the side.
// settings.two[name] = { on: 1 | 0, b: bar or empty machine in kg, old: what the numbers from before were, 'side' | 'total', pr, lg: as they were before }
const TWOYES = new Set(['Barbell Bench Press', 'Deadlift', 'Romanian Deadlift', 'Overhead Press', 'Back Squat', 'Front Squat', 'Hip Thrust', 'Barbell Curl', 'Reverse Barbell Curl', 'EZ-Bar Curl', 'Skull Crusher']);
const TWOMAY = new Set(['Leg Press', 'Hack Squat / Smith Squat', 'Incline Chest Press', 'Machine Chest Press', 'Chest Supported Row', 'Seated Calf Raise', 'Standing Calf Raise']);      // some of these machines take plates, others have a stack: the person says
const BARS = { 'EZ-Bar Curl': 10, 'Skull Crusher': 10 };
const Two = {
  conf: n => (Data.settings.two || {})[n] || {},
  set(n, o) { const all = Object.assign({}, Data.settings.two), c = Object.assign({}, all[n], o); Object.keys(c).forEach(k => { if (c[k] === undefined) delete c[k]; }); all[n] = c; Data.settings.two = all; Data.saveSettings(); },
  same: n => FORM[n] ? n : FORM_AKA[n] || ALIAS[norm(n)] || n,                                     // "Bench Press" and "Barbell Bench Press" are one lift
  kind(n) {                                        // 'yes', 'may' or ''
    const m = this.same(n), f = formOf(n); if (TWOYES.has(m)) return 'yes'; if (TWOMAY.has(m)) return 'may'; if (f) return '';
    const t = ` ${norm(n)} `; if (/cable|pull ?down|push ?down|dumb ?bell| db |كيبل|دمبل|دامبل/.test(t)) return ''; if (/bar ?bell|smith|landmine| ez |باربل|بالبار|سميث/.test(t) && !/landmine/.test(t)) return 'yes'; return /leg press|hack|plate ?loaded|hammer strength|ليج برس|هاك/.test(t) ? 'may' : '';
  },
  wants(n) { const c = this.conf(n); return c.on != null ? !!c.on : this.kind(n) === 'yes'; },
  bar(n) { const c = this.conf(n); if (c.b != null) return num(c.b); if (this.kind(n) !== 'yes') return 0; return BARS[this.same(n)] || (/ ez /.test(` ${norm(n)} `) ? 10 : /smith|سميث/.test(norm(n)) ? 0 : 20); },
  each(n, f) {                                     // every place a set of this lift is kept, D included
    const go = (l, s) => (l || []).forEach(x => stepsOf(x).concat(Array.isArray(x.open) ? x.open : []).forEach(q => f(q, s)));
    Data.sessions.forEach(s => s.exercises.forEach(e => { if (e.name === n) go(e.sets, s); })); Data.customs.concat(Data.starter().workouts).forEach(t => t.exercises.forEach(e => { if (e.name === n) go(e.base); })); if (D) D.exercises.forEach(e => { if (e.name === n) go(e.sets); });
  },
  // Numbers from before nobody has explained yet: 30 may be one side or all of it. Until the person says, the lift works as it always did and nothing is changed.
  asks(n) { if (!this.wants(n) || this.conf(n).old) return 0; let w = 0; this.each(n, q => { if (q.b == null && num(q.w) > w && isDone(q)) w = num(q.w); }); return w; },
  on(n) { return this.wants(n) && !this.asks(n); },
  up: (side, b) => Math.round((2 * num(side) + num(b)) * 100) / 100,
  // --- between what is typed (the side) and what is saved (the total) ---
  typed(s) { const one = x => { const o = Object.assign({}, x); if (o.b != null) { o.w = sideKg(o); delete o.b; } return o; }, r = one(s); if (Array.isArray(s.drops)) r.drops = s.drops.map(one); return r; },
  saved(n, s, tot) { if (!s || !this.on(n)) return s; const b = this.bar(n), one = x => Object.assign({}, x, { w: tot ? Math.max(num(x.w), b) : this.up(x.w, b), b }), r = one(s); if (Array.isArray(s.drops)) r.drops = s.drops.map(one); return r; },
  // The next set: the same plates as last time, on the bar you use now.
  next(n, steps) { const on = this.on(n), b = this.bar(n); return steps.map(x => { if (x.d) return x; const q = Object.assign({}, x); if (on) { q.w = this.up(q.b != null ? sideKg(q) : Math.max(0, num(q.w) - b) / 2, b); q.b = b; } else delete q.b; return q; }); },
  // --- the older numbers, on the person's word only. What each one said before stays in o, so the answer can be changed or taken back.
  old(n, how) {
    const c = this.conf(n), first = !c.old, b = this.bar(n), T = new Set(); if (first && !how) return;
    this.each(n, (q, s) => { if (first ? q.b != null || !(num(q.w) > 0) : q.o == null) return; const o = first ? num(q.w) : num(q.o); if (!how) { q.w = o; delete q.b; delete q.o; } else { q.o = o; q.b = how === 'side' ? b : Math.min(b, o); q.w = how === 'side' ? this.up(o, b) : o; } if (s) T.add(s); });
    T.forEach(s => { s.totalVolume = Math.round(s.exercises.reduce((v, e) => v + exVolume(e), 0) * 100) / 100; });
    const pr0 = first ? Data.prs[n] || null : c.pr, lg = Object.assign({}, Data.settings.lg), lg0 = first ? lg[n] : c.lg, up = v => how === 'side' ? this.up(v, b) : num(v);
    if (pr0) Data.prs[n] = Object.assign({}, pr0, { weight: up(pr0.weight), volume: up(pr0.weight) * num(pr0.reps), drops: undefined }); else delete Data.prs[n]; if (lg0) { lg[n] = up(lg0); Data.settings.lg = lg; }
    Data.hydratePRs(); this.set(n, how ? { old: how, pr: pr0 ? clone(pr0) : undefined, lg: lg0 || undefined } : { old: undefined, pr: undefined, lg: undefined }); Data.saveSessions(); Data.saveCustoms(); if (D) { if (cur() && cur().name === n) fill(); save(); }
  },
  // Numbers that arrive later from the same old notes are read the way the person already said.
  read(n, base) { const c = this.conf(n), b = this.bar(n); if (this.wants(n) && c.old) (base || []).forEach(s => stepsOf(s).forEach(q => { if (q.b != null || !(num(q.w) > 0)) return; q.o = num(q.w); q.b = c.old === 'side' ? b : Math.min(b, q.o); if (c.old === 'side') q.w = this.up(q.o, b); })); return base; },
  boot() { Data.starter().workouts.forEach(t => t.exercises.forEach(e => this.read(e.name, e.base))); },
  answer(n, how) { const w = this.asks(n) || 0; Log.quiet(() => this.old(n, how)); Log.add({ g: 'set', k: 'two.' + n, h: `Older weights of ${n}`, b: w ? `${kg(w)} kg, not said` : '', n: how === 'side' ? `One side, on a ${kg(this.bar(n))} kg bar` : how ? 'All of it, the bar counted' : 'As they were' }); },
  others: n => [...new Set(Data.sessions.flatMap(s => s.exercises.map(e => e.name)).concat(Data.customs.concat(Data.starter().workouts).flatMap(t => t.exercises.map(e => e.name))))].filter(x => x !== n && Two.asks(x)),
  // Changing the bar: what is still to come, today's sets, and older numbers that were read as "one side, plus the bar".
  rebar(n, b) {
    b = Math.min(200, Math.max(0, Math.round(num(b) * 100) / 100)); const was = this.bar(n), on = this.on(n); this.set(n, { b }); if (!on || was === b) return;
    if (D) D.exercises.filter(e => e.name === n).forEach(e => { e.sets.forEach(s => stepsOf(s).concat(s.open || []).forEach(q => { if (q.b != null && q.o == null) { q.w = this.up(sideKg(q), b); q.b = b; } })); if (e === cur() && D.pad) D.pad.steps.forEach(q => { if (q.b != null) { q.w = this.up(sideKg(q), b); q.b = b; } }); });
    if (this.conf(n).old === 'side') { const p = D && D.pad ? clone(D.pad) : null; Log.quiet(() => this.old(n, 'side')); if (p && D) D.pad = p; } if (D) save();
  },
  turn(n, on) {
    const c = this.conf(n), was = this.on(n); if (on) this.set(n, { on: 1 }); else this.set(n, { on: 0, old: c.old || (was ? 'total' : undefined) });
    if (D && D.pad && cur() && cur().name === n) { D.pad.steps = this.next(n, D.pad.steps); save(); }
  }
};
// 30 × 2 + bar 20 = 80 kg
const sumText = (x, n) => `${kg(sideKg(x))} × 2${num(x.b) ? ` + ${n && Two.kind(n) === 'may' ? 'machine' : 'bar'} ${kg(x.b)}` : ''} = `;
function twoLine(ex, st) {                         // under the two big numbers
  const n = ex.name; if (st.b != null) return `<button class="tot" data-a="two">${sumText(st, n)}<b>${kg(st.w)} kg</b></button>`;
  const w = Two.asks(n); if (w) return `<button class="tot q" data-a="twoold">Is ${kg(num(st.w) || w)} kg one side, or all of it?</button>`; return Two.kind(n) === 'may' && Two.conf(n).on == null ? '<button class="tot q" data-a="two">Plates on both sides?</button>' : '';
}
SHEETS.two = ({ n }) => {
  const on = Two.wants(n), c = Two.conf(n), b = Two.bar(n), w = Two.asks(n), st = D && D.pad && cur() && cur().name === n ? D.pad.steps[D.pad.k] : null, x = st && st.b != null ? st : { w: Two.up(30, b), b }, may = Two.kind(n) === 'may', big = may ? 'Empty machine' : 'Bar';
  return { cls: 'top', h: `${hd(n)}${seg([[1, 'Each side'], [0, 'One number']], on ? 1 : 0, 'twoset', 'How you count the weight')}<p class="mute sm0">${on ? `Type the plates on one side. ${BRAND.name} adds the other side${b ? ` and the ${may ? 'machine' : 'bar'}` : ''}, and saves the total.` : 'You type the whole weight, as one number.'}</p>
  ${on ? `<div class="gap1 ctr"><b>${sumText(x, n)}${kg(x.w)} kg</b></div><h3>${big}, kg</h3>${seg((may ? [0, 20, 30, 45] : [0, 7, 10, 15, 20]).map(v => [v, v ? String(v) : 'None']), b, 'twobar', big).replace('seg2', 'seg2 five')}<div class="lk"><input id="twob" data-go="twobok" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="${big} in kg" placeholder="Another weight" value="${(may ? [0, 20, 30, 45] : [0, 7, 10, 15, 20]).includes(b) ? '' : kg(b)}"><button class="go two" data-a="twobok">Set</button></div><p class="mute sm">It differs from gym to gym. ${may ? 'If you don’t know it, leave None: only the plates are counted.' : 'A long straight bar is usually 20.'}</p>` : ''}
  ${on && w ? '<button class="go" data-a="twoold">Sort out the older numbers</button>' : on && c.old && c.old !== 'none' ? `<h3>Older numbers were</h3>${seg([['side', 'One side'], ['total', 'All of it']], c.old, 'twohow', 'What the older numbers were')}<button class="plain" data-a="twohow" data-v="">Put them back as they were</button>` : ''}${on && st && st.b != null ? '<button class="go two" data-a="twopl">Which plates to put on</button>' : ''}` };
};
SHEETS.twoold = ({ n }) => {
  const w = Two.asks(n), b = Two.bar(n); if (!w) return { cls: '', h: `${hd(n)}<p class="mute">All of its numbers are sorted out.</p>` }; const opt = (v, t, s) => `<button class="line pick" data-a="twohow" data-v="${v}"><p><b>${t}</b><span>${s}</span></p></button>`, rest = Math.max(0, w - b) / 2;
  return { cls: '', h: `${hd('Your older numbers')}<p class="fp">${esc(n)} says ${kg(w)} kg. What was that?</p>${opt('side', 'One side', `${kg(w)} × 2${b ? ` + bar ${kg(b)}` : ''} = ${kg(Two.up(w, b))} kg in all`)}${opt('total', 'All of it, the bar counted', w > b ? `So ${kg(rest)} on each side${b ? `, bar ${kg(b)}` : ''}` : 'It stays as it is')}<button class="line pick" data-a="twooff"><p><b>I don’t load two sides here</b><span>Keep one number for this lift</span></p></button><p class="mute sm">Records and totals follow your answer. You can change it or take it back.</p><button class="plain" data-a="two">The bar isn’t ${kg(b)} kg</button>` };
};
const twoName = () => (S.arg && S.arg.n) || (cur() || {}).name;
Object.assign(act, {
  two() { const n = twoName(); drop(); S.sheet === 'more' ? (S.sheet = 'two', S.arg = { n }, render()) : openS('two', { n }); }, twoold() { const n = twoName(); drop(); openS('twoold', { n }); },
  twoset(e) { const n = twoName(), on = e.v === '1'; Two.turn(n, on); if (on && Two.asks(n)) { S.sheet = 'twoold'; S.arg = { n }; } render(); }, twooff() { Two.turn(twoName(), false); S.back = null; act.close(); },
  twobar(e) { Two.rebar(twoName(), +e.v); render(); }, twobok() { const v = latin($('#twob').value).replace(',', '.'); if (!/^\d{1,3}(\.\d+)?$/.test(v.trim())) return toast('Type it in kg'); drop(); Two.rebar(twoName(), +v); render(); },
  twohow(e) {
    const n = twoName(), how = e.v, first = !Two.conf(n).old; Two.answer(n, how || undefined); const l = first && how ? Two.others(n) : []; S.back = null; S.sheet = null; if (!how) toast('Back as they were'); else toast(how === 'side' ? 'Now they count both sides' : 'Kept as the whole weight');
    if (l.length) return ask('The same for your other bar lifts?', `${list(l.slice(0, 6))}${l.length > 6 ? ` and ${l.length - 6} more` : ''}: ${how === 'side' ? 'the older numbers were one side' : 'the older numbers were all of it'}.`, 'Yes, all of them', () => { l.forEach(x => Two.answer(x, how)); S.sheet = null; if (D) { fill(); save(); } render(); }, 'No, I’ll say each one'); render();
  },
  twopl() { const st = D.pad.steps[D.pad.k]; S.pl.w = num(st.w); S.pl.b = num(st.b); openS('plates'); }
});
