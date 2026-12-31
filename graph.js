// graph.js: lines over time, for one exercise and for the muscles, and the way from home to the last workout.
// A dot is something that was really done. One dot is not a line, and the numbers someone started with are a mark at the side, never a workout.
// Drag or tap the graph to read a point; its workout opens from there.
const Graph = {
  on: {},                                          // id: { xs: [{ t, x }], sel, say(i), mark(i) }, what is on the screen now
  ticks(lo, hi) { const d = (hi - lo) || 1, p = Math.pow(10, Math.floor(Math.log10(d / 3))), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => d / k <= 4) || 10 * p, out = []; for (let v = Math.floor(lo / s) * s; v < hi + s * .999; v += s) out.push(Math.round(v * 1000) / 1000); return out; },
  brief: v => v >= 1e4 ? `${Math.round(v / 1e3)}k` : v >= 1e3 ? `${Math.round(v / 100) / 10}k` : String(Math.round(v * 10) / 10),
  // Each line has its own colour and its own shape, so it can be told apart without the colour.
  dot: (k, x, y, r, hollow) => { const c = `class="gd g${k}${hollow ? ' ho' : ''}"`, f = n => n.toFixed(1); return k === 2 ? `<rect ${c} x="${f(x - r * .9)}" y="${f(y - r * .9)}" width="${f(r * 1.8)}" height="${f(r * 1.8)}" rx="1"/>` : k === 3 ? `<path ${c} d="M${f(x)} ${f(y - r * 1.25)}L${f(x + r * 1.15)} ${f(y + r * .85)}H${f(x - r * 1.15)}z"/>` : `<circle ${c} cx="${f(x)}" cy="${f(y)}" r="${r}"/>`; },
  // o: { id, zero, times: [ms] | null (evenly spaced), xs: [label], lines: [{ k, v: [number], part }], start: { v, t }, say: i => html, label }
  draw(o) {
    const W = 340, H = 196, L = 38, R = 12, T = 12, B = 24, n = o.xs.length, all = o.lines.flatMap(l => l.v).concat(o.start ? o.start.v : []); let lo = o.zero ? 0 : Math.min(...all), hi = Math.max(...all, o.zero ? 1 : 0); if (!o.zero) { const p = Math.max((hi - lo) * .12, hi * .04, 1); lo = Math.max(0, lo - p); hi += p; }
    const tk = this.ticks(lo, hi), a = tk[0], z = tk[tk.length - 1], X0 = L + (o.start ? 44 : 10), X1 = W - R - 6, t0 = o.times && o.times[0], sp = o.times && o.times[n - 1] - t0;
    const x = i => n === 1 ? (X0 + X1) / 2 : sp ? X0 + (o.times[i] - t0) / sp * (X1 - X0) : X0 + i / (n - 1) * (X1 - X0), y = v => T + (1 - (v - a) / (z - a)) * (H - T - B), f = v => v.toFixed(1), r = n > 40 ? 0 : n > 20 ? 2.5 : 4;
    const near = [0, n - 1]; if (n > 2) { const c = o.xs.map((_, i) => i).slice(1, -1).sort((p, q) => Math.abs(x(p) - (X0 + X1) / 2) - Math.abs(x(q) - (X0 + X1) / 2))[0]; if (x(c) - x(0) > 72 && x(n - 1) - x(c) > 72) near.push(c); }
    const sel = Math.min(n - 1, Math.max(0, S.gsel && S.gsel.id === o.id && S.gsel.n === n ? S.gsel.i : n - 1)), marks = i => `<path class="gvl" d="M${f(x(i))} ${T}V${H - B}"/>${o.lines.map(l => this.dot(l.k, x(i), y(l.v[i]), 6, l.part && i === n - 1)).join('')}`;
    this.on[o.id] = { n, sel, x: o.xs.map((_, i) => x(i)), say: o.say, nav: o.nav, marks };
    return `<div class="gph" data-g="${esc(o.id)}"><div class="grd" aria-live="polite">${o.say(sel)}</div><svg class="gsv" data-a="gtap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label)}">${tk.map(v => `<path class="gln" d="M${L} ${f(y(v))}H${W - R}"/><text class="gt" x="${L - 6}" y="${f(y(v) + 4)}" text-anchor="end">${this.brief(v)}</text>`).join('')}
      ${[...new Set(near)].map(i => `<text class="gt" x="${f(n === 1 ? x(i) : i === 0 ? Math.max(X0 - 8, L) : i === n - 1 ? X1 + 6 : x(i))}" y="${H - 6}" text-anchor="${n === 1 || i && i < n - 1 ? 'middle' : i ? 'end' : 'start'}">${esc(o.xs[i])}</text>`).join('')}
      ${o.start ? `<path class="gln gs" d="M${L + 32} ${T}V${H - B}"/>${this.dot(1, L + 16, y(o.start.v), 4.5, true)}<text class="gt" x="${L + 16}" y="${H - 6}" text-anchor="middle">Start</text>` : ''}
      ${o.lines.map(l => { const m = l.part ? n - 1 : n, p = l.v.map((v, i) => `${f(x(i))},${f(y(v))}`); return `${m > 1 ? `<polyline class="gn g${l.k}" points="${p.slice(0, m).join(' ')}"/>` : ''}${l.part && n > 1 ? `<polyline class="gn gp g${l.k}" points="${p.slice(-2).join(' ')}"/>` : ''}${r || n === 1 ? l.v.map((v, i) => this.dot(l.k, x(i), y(v), r || 4, l.part && i === n - 1)).join('') : ''}`; }).join('')}<g class="gm">${marks(sel)}</g></svg><div class="gnv">${o.nav(sel)}</div></div>`;
  },
  at(box, i) {
    const g = this.on[box.dataset.g]; if (!g || i < 0 || i >= g.n) return; if (i !== g.sel) { g.sel = i; S.gsel = { id: box.dataset.g, i, n: g.n }; box.querySelector('.grd').innerHTML = g.say(i); box.querySelector('.gm').innerHTML = g.marks(i); box.querySelector('.gnv').innerHTML = g.nav(i); }
  },
  to(box, ev) { const g = this.on[box.dataset.g], r = box.querySelector('svg').getBoundingClientRect(); if (!g || !r.width) return; const p = (ev.clientX - r.left) / r.width * 340; this.at(box, g.x.reduce((b, v, i) => Math.abs(v - p) < Math.abs(g.x[b] - p) ? i : b, 0)); }
};
{ let on = null; const of = t => t && t.closest && t.closest('.gsv') ? t.closest('.gph') : null;
  document.addEventListener('pointerdown', ev => { on = of(ev.target); if (on) Graph.to(on, ev); }); document.addEventListener('pointermove', ev => { if (on && on.isConnected) Graph.to(on, ev); }); ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, () => { on = null; })); }
const gnav = (id, i, n, open) => { const b = (d, on, t, c) => `<button class="round" data-a="gstep" data-g="${esc(id)}" data-d="${d}" aria-label="${t}"${off(!on, d < 0 ? 'This is the first one here. Pick a longer range to go further back.' : 'This is the latest one.')}>${c}</button>`; return `${n > 1 ? b(-1, i, 'The one before', IC.l) : ''}${open}${n > 1 ? b(1, i < n - 1, 'The one after', IC.r) : ''}`; };

// --- one exercise ------------------------------------------------------------------------------------------------------------
const LM = { set: 'Best set', top: 'Heaviest', one: 'Est. max', vol: 'Total kg' };
function liftVal(d, mode) {                        // one number for what was done of an exercise that day
  const t = topSet(d.filter(x => !x.sec)) || topSet(d); if (!t) return null; const top = Math.max(...d.flatMap(stepsOf).filter(x => num(x.r) && !x.sec).map(x => num(x.w)), 0), sc = scoreOf(t), v = mode === 'one' ? Math.round(Math.max(0, ...d.map(e1rm)) * 10) / 10 : mode === 'vol' ? Math.round(d.reduce((a, x) => a + setVolume(x), 0)) : mode === 'top' ? top : Math.round(sc.v * 10) / 10;
  return { v, u: mode !== 'set' ? 'kg' : sc.k === 4 ? 'kg' : sc.k === 3 ? 'reps' : sc.k === 1 ? 's' : '', sub: mode === 'one' ? 'about, for one rep' : mode === 'vol' ? plural(d.length, 'set') : mode === 'top' ? 'heaviest weight' : best1(t) };
}
const liftPts = (n, mode) => Data.byDate().map(s => { const d = s.exercises.filter(e => e.name === n).flatMap(doneSets), q = d.length ? liftVal(d, mode) : null; return q && q.v ? Object.assign(q, { id: s.id, date: s.date, t: num(s.startMs) || +parseYmd(s.date) }) : null; }).filter(Boolean);
const liftStart = (n, mode) => Data.workouts().map(t => { const e = t.exercises.find(x => x.name === n && x.base && x.base.length), q = e ? liftVal(e.base.filter(isDone), mode) : null; return q && q.v ? Object.assign(q, { asOf: t.asOf || '' }) : null; }).filter(Boolean).sort((a, b) => b.v - a.v)[0] || null;
const GR = [['90', '3 months'], ['365', 'Year'], ['all', 'All']];
const OWNL = { pts: (n, m) => liftPts(n, m), start: (n, m) => liftStart(n, m), from: 'your notes', open: q => `<button class="gop" data-a="sess" data-id="${esc(q.id)}">Open workout</button>` };
function liftGraph(n, src = OWNL) {              // src: the lifter's own workouts, or a client's (progress.js)
  const mode = S.lm || 'set', all = src.pts(n, mode), base = src.start(n, mode), rg = S.gr || 'all', lo = rg === 'all' ? '' : back(TODAY(), +rg), one = all.some(p => p.u === 'kg'), same = l => l.filter(p => !one || p.u === 'kg'), p = same(all).filter(q => q.date >= lo), start = rg === 'all' && base && (!one || base.u === 'kg') ? base : null;
  if (!all.length && !base) return ''; const id = 'lift:' + n + ':' + mode + ':' + rg, fmt = q => `<b>${q.u === 'kg' ? kg(q.v) : few(q.v)}</b> ${q.u}`;
  const top = `${seg(Object.entries(LM), mode, 'lm', 'What the line shows').replace('seg2', 'seg2 four')}`, foot = all.length > 1 ? `<div class="gapt">${seg(GR, rg, 'grange', 'Range')}</div>` : '';
  if (!p.length) return `<div class="lgr">${top}<p class="mute gnone">${all.length ? `Not done in this range. Last time was ${ago(all[all.length - 1].date)}.` : `${src === OWNL ? `You started from ${best1(topSet((Data.last(n) || { sets: [] }).sets.filter(isDone)))}. ` : ''}Finish a workout with it, and the first dot lands here.`}</p>${foot}</div>`;
  const say = i => { const q = p[i], w = p[i - 1], d = w && q.u === w.u ? Math.round((q.v - w.v) * 10) / 10 : 0; return `<p><span>${dayOf(q.date)}</span><strong>${fmt(q)}</strong><span>${q.sub}${d ? `<em class="${d > 0 ? 'up' : ''}">${d > 0 ? '+' : '−'}${few(Math.abs(d))} ${q.u}</em>` : ''}</span></p>`; }, nav = i => gnav(id, i, p.length, src.open(p[i]));
  return `<div class="lgr">${top}${Graph.draw({ id, times: p.map(q => q.t), xs: p.map(q => shortDay(q.date)), lines: [{ k: 1, v: p.map(q => q.v) }], start, say, nav, label: `${n}, ${LM[mode].toLowerCase()}, ${p.map(q => `${shortDay(q.date)} ${q.v}`).slice(-12).join(', ')}` })}${p.length === 1 ? `<p class="mute sm">${all.length > 1 ? 'One workout in this range.' : 'One workout so far. The next one draws the line.'}</p>` : ''}${start ? `<p class="mute sm">Start is ${start.u === 'kg' ? `${kg(start.v)} kg, ` : ''}from ${src.from}${start.asOf ? ` of ${shortDay(start.asOf)}` : ''}, not a workout.</p>` : ''}${foot}</div>`;
}

// --- the muscles, week by week ------------------------------------------------------------------------------------------------
const GM = [['8', '8 weeks'], ['26', '6 months'], ['53', 'Year']];
function muscleWeeks(rg, f) {                      // { ks: [week], by: { muscle: [number] } }, from the first trained week in the range
  const now = weekKey(TODAY()), lo = back(now, 7 * (rg - 1)), l = trained().filter(s => weekKey(s.date) >= lo && s.date <= TODAY()); if (!l.length) return null; const ks = []; for (let k = l.map(s => weekKey(s.date)).sort()[0]; k <= now; k = back(k, -7)) ks.push(k);
  const by = {}; l.forEach(s => { const i = ks.indexOf(weekKey(s.date)); s.exercises.forEach(e => { const v = f(e); if (!v) return; const m = muscleOf(e); (by[m] = by[m] || ks.map(() => 0))[i] += v; }); }); return { ks, by };
}
// Which lines show: three at most, each keeps its colour while it is there. The first time: the three with the most sets.
const gpick = tot => { const own = Data.settings.mg; return Array.isArray(own) ? [0, 1, 2].map(i => own[i] || null) : [0, 1, 2].map(i => (tot[i] || [])[0] || null); };
function muscleGraph() {
  const ms = S.gmm || 'sets', rg = +(S.gmr || 8), g = muscleWeeks(rg, e => ms === 'sets' ? doneSets(e).length : exVolume(e)); if (!g) return `<h3>Week by week</h3>${seg(GM, String(rg), 'gmrange', 'Range')}<div class="card none"><h2>Nothing in this range</h2><p>Finish a workout, and every muscle in it gets its dot here.</p></div>`;
  const tot = Object.entries(g.by).map(([k, v]) => [k, v.reduce((a, x) => a + x, 0)]).sort((a, b) => b[1] - a[1]), pick = gpick(tot), on = pick.map((m, i) => m && { m, k: i + 1, v: g.by[m] || g.ks.map(() => 0), part: true }).filter(Boolean), n = g.ks.length, id = `mus:${ms}:${rg}:${pick.join()}`, fmt = v => ms === 'sets' ? plural(v, 'set') : `${few(Math.round(v))} kg`, wk = i => i === n - 1 ? 'This week so far' : `Week of ${shortDay(g.ks[i])}`, key = k => `<svg class="gk" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${Graph.dot(k, 8, 8, 5.5)}</svg>`;
  const say = i => `<p><span>${wk(i)}</span>${on.length ? '' : '<span>Pick a muscle below.</span>'}</p>${on.length ? `<div class="gkl">${on.map(l => `<p>${key(l.k)}<u>${esc(l.m)}</u> <b>${few(Math.round(l.v[i]))}</b></p>`).join('')}</div>` : ''}`, nav = i => gnav(id, i, n, `<button class="gop" data-a="wkx" data-k="${g.ks[i]}">Open week</button>`);
  // One week is not a line yet: its muscles side by side, until there is a second one.
  if (n === 1) return `<h3>Week by week</h3>${seg([['sets', 'Sets'], ['kg', 'Kg lifted']], ms, 'gmm', 'What to count')}<div class="card pad gcd"><p class="mute sm0">This week so far</p><div class="msp val">${tot.map(([m, v]) => `<p><span>${esc(m)}</span> <i><s style="width:${Math.max(3, Math.round(100 * v / (tot[0][1] || 1)))}%"></s></i> <b>${few(Math.round(v))}</b></p>`).join('')}</div><p class="mute sm">Your first week here. From next week, each muscle gets its line.</p><div class="gnv">${gnav(id, 0, 1, `<button class="gop" data-a="wkx" data-k="${g.ks[0]}">Open week</button>`)}</div></div>`;
  return `<h3>Week by week</h3>${seg([['sets', 'Sets'], ['kg', 'Kg lifted']], ms, 'gmm', 'What to count')}<div class="card pad gcd">${Graph.draw({ id, zero: true, xs: g.ks.map((k, i) => i === n - 1 ? 'This week' : shortDay(k)), lines: on, say, nav, label: on.map(l => `${l.m}: ${l.v.slice(-12).map(v => Math.round(v)).join(', ')} ${ms === 'sets' ? 'sets' : 'kg'} a week`).join('. ') || 'No muscle picked' })}<div class="gapt">${seg(GM, String(rg), 'gmrange', 'Range')}</div></div>
  <div class="card ls gls" role="group" aria-label="Muscles on the graph, three at most">${tot.map(([m, v]) => { const k = pick.indexOf(m) + 1; return `<button class="gmk${k ? ' on' : ''}" data-a="gmpick" data-m="${esc(m)}" aria-pressed="${!!k}"><i class="${k ? '' : 'no'}">${k ? key(k) : ''}</i><span>${esc(m)}</span><em>${fmt(v)}</em></button>`; }).join('')}</div><p class="mute sm">Up to three at once. Each exercise counts for its main muscle.</p>`;
}
SHEETS.wkx = ({ k }) => { const l = Data.byDate().filter(s => weekKey(s.date) === k && s.exercises.some(e => doneSets(e).length)); return { cls: '', h: `${hd(k === weekKey(TODAY()) ? 'This week' : `Week of ${shortDay(k)}`)}${l.map(dayCell).join('') || '<p class="mute">No workouts this week.</p>'}` }; };
const dayCell = s => cell(esc(title({ label: Data.labelOf(s) })), `${dayOf(s.date)}, ${plural(num(s.totalSets), 'set')}${s.duration ? `, ${s.duration} min` : ''}`, `data-a="sess" data-id="${esc(s.id)}"`, `<em>${few(Math.round(s.totalVolume))} kg</em>`);

// Home: today's workout, or last night's, one tap away.
const lastDone = () => { const l = Data.byDate(true).filter(s => s.exercises.some(e => doneSets(e).length)), t = l.filter(s => s.date === TODAY()); return t.length ? t : l.slice(0, 1).filter(s => daysAgo(s.date) === 1); };
const doneCard = () => D ? '' : lastDone().map(s => `<button class="card dnc" data-a="sess" data-id="${esc(s.id)}"><i>${IC.ok}</i><p><b>${s.date === TODAY() ? 'Today' : 'Yesterday'}: ${esc(title({ label: Data.labelOf(s) }))}</b><span>${plural(num(s.totalSets), 'set')}, ${few(Math.round(num(s.totalVolume)))} kg${s.duration ? `, ${s.duration} min` : ''}</span></p><i class="chev">${IC.r}</i></button>`).join('');
Object.assign(act, {
  gtap() {}, gstep(e, el) { const box = el.closest('.gph'), g = Graph.on[e.g]; if (box && g) { Graph.at(box, g.sel + +e.d); const b = box.querySelector(`[data-a=gstep][data-d="${e.d}"]`); if (b && !b.dataset.why) b.focus(); } },
  grange(e) { S.gr = e.v; S.gsel = null; render(); }, gmrange(e) { S.gmr = e.v; S.gsel = null; render(); }, gmm(e) { S.gmm = e.v; S.gsel = null; render(); }, wkx: e => openS('wkx', { k: e.k }),
  gmpick(e) {
    const g = muscleWeeks(+(S.gmr || 8), x => (S.gmm || 'sets') === 'sets' ? doneSets(x).length : exVolume(x)), tot = Object.entries(g ? g.by : {}).map(([k, v]) => [k, v.reduce((a, x) => a + x, 0)]).sort((a, b) => b[1] - a[1]), l = gpick(tot), i = l.indexOf(e.m);
    if (i >= 0) l[i] = null; else { const f = l.indexOf(null); if (f < 0) return toast('Three at once. Take one off first'); l[f] = e.m; } Data.settings.mg = l; Data.saveSettings(); S.gsel = null; render();
  }
});
