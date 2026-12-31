// train.js: how ready you are today, what to change when an exercise is stuck, which muscle gets too little, your week, and cardio.
// Nothing here adds a tap to a workout. Settings hold week = { 0..6: workout id | 'rest' | 'cardio' }, Sunday is 0.
// The day record holds cd = [{ t: kind, m: minutes, k: km }].

// --- ready today: an estimate from what is logged. Only parts with a number count, and without sleep or a heart number there is no score.
const REST = [20, 45, 80, 100], within = v => Math.max(0, Math.min(1, v));
function readiness(t) {
  const k = TODAY(), r = recOf(k), out = [], sl = num(r.sl), hr = num(r.hr), hv = num(r.hv), uh = Strap.usual(k, 'hr'), uv = Strap.usual(k, 'hv');
  if (sl) out.push({ n: 'Sleep', v: within((sl / goalOf('sleep') - .4) / .6), w: 40, s: `${hrs(sl)} of ${hrs(goalOf('sleep'))} hours` });
  if (hv && uv) out.push({ n: 'HRV', v: within((hv / uv - .6) / .4), w: 15, s: `${hv} ms, your usual is ${uv}` });
  if (hr && uh) out.push({ n: 'Resting heart rate', v: within(1 - (hr - uh) / 10), w: 15, s: `${hr}, your usual is ${uh}` });
  const known = out.length, last = lastByMuscle(), m = {}; (t ? t.exercises : []).forEach(e => { const q = muscleOf(e); if (q !== 'Other') m[q] = (m[q] || 0) + planned(e); });
  const l = Object.entries(m).map(([q, n]) => ({ q, n, d: last[q] ? daysAgo(last[q]) : 99 })), all = l.reduce((a, x) => a + x.n, 0), low = l.slice().sort((a, b) => a.d - b.d)[0];
  if (all) out.push({ n: 'Rested muscles', v: l.reduce((a, x) => a + x.n * REST[Math.min(3, x.d)], 0) / all / 100, w: 30, s: low.d >= 3 ? 'Three days or more since the last time' : `${low.q} trained ${low.d ? low.d === 1 ? 'yesterday' : '2 days ago' : 'today'}` });
  const sum = out.reduce((a, x) => a + x.w, 0); return { parts: out, known, score: known ? Math.round(100 * out.reduce((a, x) => a + x.w * x.v, 0) / sum) : null };
}
const FEEL = s => s >= 75 ? ['Ready to push', 'Go for the next step up on your main lifts.'] : s >= 50 ? ['A normal day', 'Keep the weights you planned.'] : ['Take it easier', 'Same weights, one set less on each exercise.'];
const dial = (s, n) => `<span class="dial" style="width:${n}px;height:${n}px">${rings([{ v: s == null ? 0 : s / 100, c: 'var(--a)', k: 'rd' }], n, n > 60 ? 10 : 5, 0)}<b>${s == null ? '?' : s}</b></span>`;
function dayRows(t) {                              // home, under the workout: two rows, both optional
  const did = trained().some(s => s.date === TODAY()), r = did ? null : readiness(t), w = Week.get(), d1 = back(TODAY(), -1), sc = k => { const v = Week.on(k); return v === 'rest' || !v ? 'rest' : v === 'cardio' ? 'cardio' : (x => x ? title(x) : 'rest')(Week.workout(v)); };
  const a = r ? `<button class="tip" data-a="ready">${dial(r.score, 44)}<p><b>${r.score == null ? 'How ready are you today?' : FEEL(r.score)[0]}</b><span>${r.score == null ? 'Add last night’s sleep to see.' : r.parts.slice(0, 2).map(x => `${x.n} ${Math.round(100 * x.v)}`).join(', ') + ', out of 100'}</span></p></button>` : '';
  return `<div class="card pad dr">${easyRow()}${a}${w || !Follow.on() ? `<button class="tip" data-a="wkplan"><i>${IC.aim}</i><p><b>Your week</b><span>${w ? `Today ${esc(sc(TODAY()))}, tomorrow ${esc(sc(d1))}` : 'Give each workout its day.'}</span></p></button>` : ''}</div>`.replace(/<div class="card pad dr"><\/div>$/, '');
}
SHEETS.ready = () => {
  const t = Data.workout(S.pick) || today(), r = readiness(t), sl = num(recOf(TODAY()).sl), f = r.score == null ? null : FEEL(r.score);
  return { cls: '', h: `${hd('Ready today')}<div class="rdh">${dial(r.score, 104)}<p><b>${f ? f[0] : 'No score yet'}</b><span>${f ? f[1] : 'Put in last night’s sleep and it shows.'}</span></p></div>
  <div class="gr"><p><b>Last night’s sleep</b><span>${sl ? 'Change it if it’s off' : 'Tap + to start'}</span></p>${pmb('rsleep', -.5, 'Half an hour less', !sl)}<b class="gv">${sl ? hrs(sl) : '–'}</b>${pmb('rsleep', .5, 'Half an hour more', sl >= 14)}</div>
  ${r.parts.map(x => `<div class="lgb"><div class="ch"><b>${x.n}</b><span>${esc(x.s)}</span></div>${meter(x.v)}</div>`).join('')}<p class="mute sm">An estimate for training${t ? ` ${esc(title(t))}` : ''}, made from what you log. It isn’t health advice, and how you feel comes first.</p><button class="go" data-a="close">Done</button>` };
};

// --- stuck: three workouts in a row with no better top set ------------------------------------------------------------------
function stall(n) { const t = track(n); if (t.length < RULE.times) return null; let b = 0; t.forEach((x, i) => { if (better(x, t[b])) b = i; }); const since = t.length - 1 - b; return since >= RULE.stuck ? { n, since, b: t[b], last: t[t.length - 1], gap: Math.round((parseYmd(t[t.length - 1].date) - parseYmd(t[t.length - 4].date)) / DAY / 3) } : null; }
function setsWeek(days = 28, help) {                     // sets a week for every muscle, over the last four weeks or since the first workout
  const l = trained(), first = l.map(s => s.date).sort()[0]; if (!first) return { days: 0, m: {} }; const n = Math.min(days, daysAgo(first) + 1), lo = back(TODAY(), n - 1), m = {};
  l.filter(s => s.date >= lo).forEach(s => s.exercises.forEach(e => { const q = muscleOf(e); const k = doneSets(e).length, x = e.secondary || (metaOf(e.name) || {}).secondary; m[q] = (m[q] || 0) + k; if (help && TILE[x] && x !== q) m[x] = (m[x] || 0) + k / 2; })); Object.keys(m).forEach(q => { m[q] = Math.round(m[q] / Math.max(1, n / 7) * 10) / 10; }); return { days: n, m };
}
function unstick(s) {                              // what to change, from what their own numbers show
  const { w, r } = s.b, out = [], mu = Data.muscle(s.n), wk = setsWeek(), n = wk.days >= 14 && wk.m[mu], k = v => kg(Math.max(2.5, r25(v))) + ' kg';
  if (!w) out.push(['Slow it down', 'Take three seconds on the way down. Fewer reps will feel like more.']);
  else if (r >= 12) out.push([`Go up to ${kg(w + 2.5)} kg × ${beatAt(w * r, w + 2.5)}`, `${r} reps is enough to earn more weight.`]);
  else if (better(s.b, s.last)) out.push([`A lighter week: ${k(w * .9)} × ${r + 2}`, `Your last one was under your best. Then come back to ${kg(w)} kg.`]);
  else if (r <= 6) out.push([`Three weeks of ${k(w * .85)} × 10`, `Then try ${kg(w)} kg again.`]);
  else out.push([`Heavier and shorter: ${kg(w + 2.5)} kg × ${Math.max(5, r - 3)}`, `Two or three workouts of it, then back to ${kg(w)} kg for more reps.`]);
  if (s.gap >= 8) out.push(['Do it more often', `You do it about every ${s.gap} days. Once a week or more moves faster.`]); else if (n && n < GUIDE[0]) out.push(['Add one set each time', `${mu} gets ${h1(n)} sets a week, and the guide starts at ${GUIDE[0]}.`]); else if (n > GUIDE[1]) out.push(['Take one set off', `${mu} gets ${h1(n)} sets a week, above the guide. Rest may be what’s missing.`]);
  const alt = mu === 'Other' ? null : alts(s.n, { n: 1, sore: Sore.on() })[0]; if (alt) out.push([`Swap it for ${alt.n}`, `${alt.why[0]}. Four weeks of it, then come back.`]); return out;
}
const stuckBox = s => `<div class="stk"><h3>Stuck for ${s.since} workouts. Try one of these</h3>${unstick(s).map(([a, b], i) => `<div class="kv stpr"><b class="no">${i + 1}</b><span><strong>${esc(a)}</strong><small>${esc(b)}</small></span></div>`).join('')}</div>`;

// --- less than its share ----------------------------------------------------------------------------------------------------
function shortOf() {                               // muscles in their own workouts that stay under the guide, two weeks of workouts at least
  const w = setsWeek(28, true); if (w.days < 14) return []; const own = {}; mine().forEach(t => t.exercises.forEach(e => { const q = muscleOf(e); if (q !== 'Other') (own[q] = own[q] || []).push(e.name); }));
  return underGuide(w.m, Object.keys(own).concat(Object.keys(w.m))).map(x => Object.assign(x, { on: (own[x.q] || [])[0] }));
}
// The one guide on sets a week, for the lifter's page and for a client's (progress.js).
const underGuide = (m, l) => [...new Set(l)].filter(q => TILE[q] && q !== 'Forearms' && q !== 'Traps' && (m[q] || 0) < GUIDE[0]).map(q => ({ q, n: m[q] || 0, need: Math.ceil(GUIDE[0] - (m[q] || 0)) })).sort((a, b) => a.n - b.n);
const shareCard = () => { const l = shortOf(); return l.length ? `<h3>Less than their share</h3><div class="card ls">${l.slice(0, 3).map(x => `<button class="ms sho" data-a="mus" data-m="${esc(x.q)}">${tile(x.q)}<p><b>${esc(x.q)}</b><span>${plural(x.need, 'more set')} a week${x.on ? `, like ${esc(x.on)}` : ''}</span></p><em>${h1(x.n)}</em></button>`).join('')}</div><p class="mute sm">Sets a week over the last four weeks. Sets where the muscle only helps count as half.</p>` : trained().length && setsWeek().days < 14 ? '<p class="mute sm">After two weeks of workouts, this page also shows which muscle gets less than its share.</p>' : ''; };

// --- your week --------------------------------------------------------------------------------------------------------------
const Week = {
  get: () => { const w = Data.settings.week; return w && Object.keys(w).length ? w : null; }, on(k) { const w = this.get(); return w ? w[parseYmd(k).getDay()] || 'rest' : null; },
  id: t => t.from || t.id, workout(v) { return mine().find(t => t.id === v || t.from === v) || null; },
  set(d, v) { Data.settings.week = Object.assign({}, Data.settings.week, { [d]: v }); Data.saveSettings(); },
  fill() { const l = mine().slice(0, 7), w = {}; [6, 0, 1, 2, 3, 4, 5].forEach((d, i) => { w[d] = l[i] ? this.id(l[i]) : 'rest'; }); Data.settings.week = w; Data.saveSettings(); }
};
const today1 = today; today = () => { if (!Week.get()) return today1(); for (let i = 0; i < 7; i++) { const k = back(TODAY(), -i), t = Week.workout(Week.on(k)); if (t && (i || !trained().some(s => s.date === k))) return t; } return today1(); };
const restDay = () => { const v = Week.on(TODAY()); if (v !== 'rest' && v !== 'cardio') return ''; for (let i = 1; i < 7; i++) { const k = back(TODAY(), -i); if (Week.workout(Week.on(k))) return `${v === 'rest' ? 'Rest' : 'Cardio'} day. This one is for ${i === 1 ? 'tomorrow' : wday(k)}`; } return ''; };
const cdText = l => (l || []).map(x => `${CARDIO[x.t] || 'Cardio'} ${num(x.m)} min${num(x.k) ? `, ${h1(x.k)} km` : ''}`);
SHEETS.wkplan = () => {
  const w = Week.get(), a = weekKey(TODAY()), p = Plan.get(); if (!w) return { cls: '', h: `${hd('Your week')}<p class="mute">Each workout gets its day, next to that day’s meals. Home then opens on the right one.</p><button class="go" data-a="wkfill">Start from my order</button><p class="mute sm">Saturday first, one a day. Change any day after.</p>` };
  return { cls: 'tall-p', h: `${hd('Your week')}${[...Array(7)].map((_, i) => { const k = back(a, -i), now = k === TODAY(), v = Week.on(k), t = Week.workout(v), did = trained().filter(s => s.date === k).map(s => title({ label: Data.labelOf(s) })), cd = cdText(recOf(k).cd), at = p ? Plan.at(k) : null, eat = at == null ? [] : p.days[at].map(id => p.m[id] && p.m[id][0]).filter(Boolean), ok = did.length || (v === 'cardio' && cd.length);
    return `<button class="wkr${now ? ' now' : ''}" data-a="wday" data-d="${k}"><u>${wday(k).slice(0, 3)}<small>${parseYmd(k).getDate()}</small></u><p><b>${esc(did.length ? did.join(', ') : v === 'cardio' ? 'Cardio' : t ? title(t) : 'Rest')}</b>${cd.length ? `<span>${esc(cd.join('. '))}</span>` : ''}${eat.map(x => `<span>${esc(x)}</span>`).join('')}</p>${ok ? `<i class="dn">${IC.ok}</i>` : `<i class="chev">${IC.r}</i>`}</button>`; }).join('')}<button class="plain" data-a="wkoff">Stop using a week</button>` };
};
SHEETS.wday = ({ d }) => { const v = Week.on(d); return { cls: '', h: `${hd(`Every ${wday(d)}`)}${mine().map(t => [Week.id(t), title(t)]).concat([['cardio', 'Cardio'], ['rest', 'Rest']]).map(([id, n]) => check('wdayok', esc(id), v === id || (Week.workout(v) && Week.id(Week.workout(v)) === id), esc(n))).join('')}<button class="go two" data-a="cardio" data-d="${d}"${off(d > TODAY(), 'That day hasn’t come yet.')}>Add cardio on ${shortDay(d)}</button>` }; };

// --- cardio -----------------------------------------------------------------------------------------------------------------
const CARDIO = { walk: 'Walk', run: 'Run', bike: 'Bike', stairs: 'Stairs', row: 'Row', swim: 'Swim', other: 'Other' }, minWeek = a => [...Array(7)].reduce((n, _, i) => n + (recOf(back(a, -i)).cd || []).reduce((q, x) => q + num(x.m), 0), 0);
SHEETS.cardio = ({ d, t, m, km, err }) => { const l = recOf(d).cd || []; return { cls: 'top', h: `${hd(d === TODAY() ? 'Cardio today' : `Cardio, ${dayOf(d)}`)}<div class="egs">${Object.entries(CARDIO).map(([k, n]) => `<button data-a="cdt" data-k="${k}" class="${t === k ? 'on' : ''}" aria-pressed="${t === k}">${n}</button>`).join('')}</div><div class="two2i"><label class="fl">Minutes<input id="cdm" data-go="cdok" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${esc(m || '')}"></label><label class="fl">Km, if you know<input id="cdk" data-go="cdok" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esc(km || '')}"></label></div>${err ? `<p class="bkp er" role="alert">${err}</p>` : ''}<button class="go" data-a="cdok">Save</button>${l.map((x, i) => `<div class="kv"><span class="t1">${esc(cdText([x])[0])}</span><button class="tx" data-a="cdrm" data-i="${i}">${S.arg.rm === i ? 'Sure?' : 'Remove'}</button></div>`).join('')}` }; };
function cardioCard() {
  const a = weekKey(TODAY()), n = minWeek(a), was = minWeek(back(a, 7)), any = Object.keys(Data.supps).some(k => (recOf(k).cd || []).length);
  return `<div class="card pad gapt"><div class="ch"><h2>Cardio</h2><button class="tx" data-a="cardio">Add</button></div>${any ? `<p class="bwn"><b>${n}</b> min this week${was ? `, ${was} last week` : ''}</p>${meter(n / 150)}<p class="mute sm">The bar fills at 150 minutes, the usual weekly guide for moderate cardio.</p>` : '<p class="mute sm0">Walks, runs, the bike. They count here and stay out of your sets.</p>'}</div>`;
}
const cdKeep = () => { const a = $('#cdm'), b = $('#cdk'); if (a) { S.arg.m = a.value; S.arg.km = b.value; } S.arg.err = ''; };
Object.assign(act, {
  ready: () => openS('ready', {}), rsleep(e) { const r = recFor(TODAY()), v = num(r.sl); r.sl = v ? Math.min(14, Math.max(0, v + +e.d)) : 7.5; keepDay(); render(); },
  wkplan: () => openS('wkplan', {}), wkfill() { Week.fill(); render(); }, wday: e => openS('wday', { d: e.d }), wdayok(e) { Week.set(parseYmd(S.arg.d).getDay(), e.k); S.pick = null; act.close(); },
  wkoff: () => ask('Stop using a week?', 'Home goes back to the workout after your last one. Nothing you logged changes.', 'Stop using it', () => { delete Data.settings.week; Data.saveSettings(); S.sheet = null; render(); }),
  cardio(e) { const last = Object.keys(Data.supps).sort().reverse().map(k => (recOf(k).cd || []).slice(-1)[0]).find(Boolean); openS('cardio', { d: e.d || (S.view === 'body' ? bk() : TODAY()), t: last ? last.t : 'walk' }); },
  cdt(e) { cdKeep(); S.arg.t = e.k; render(); },
  cdok() { cdKeep(); const m = Math.round(numIn('#cdm')), k = Math.round(numIn('#cdk') * 100) / 100; if (!(m > 0 && m <= 600)) { S.arg.err = 'Type the minutes, up to 600.'; render(); const x = $('#cdm'); if (x) x.focus(); return; } const r = recFor(S.arg.d); r.cd = (r.cd || []).concat(Object.assign({ t: S.arg.t, m }, k > 0 && k <= 300 ? { k } : {})).slice(0, 12); keepDay(); act.close(); toast(`${CARDIO[r.cd[r.cd.length - 1].t]} saved`); },
  cdrm(e) { cdKeep(); const i = +e.i; if (S.arg.rm !== i) { S.arg.rm = i; return render(); } const r = recFor(S.arg.d); r.cd.splice(i, 1); if (!r.cd.length) delete r.cd; S.arg.rm = null; keepDay(); render(); }
});

// --- a lighter week: only a suggestion, made when tiredness adds up. settings.easy = its first day, settings.easyNo = the day it was turned down.
const Easy = {
  on() { const e = Data.settings.easy; return e && e <= TODAY() && daysAgo(e) < 7 ? e : null; },
  weeks() {                                        // full weeks in a row before this one, back to the last light one
    const by = {}; trained().forEach(s => { const k = weekKey(s.date); by[k] = (by[k] || 0) + s.exercises.reduce((a, e) => a + doneSets(e).length, 0); }); const l = Object.values(by).sort((a, b) => a - b), mid = l[Math.floor(l.length / 2)] || 0; let k = back(weekKey(TODAY()), 7), n = 0; const e = Data.settings.easy;
    while (by[k] && by[k] >= mid * .6 && !(e && back(k, -6) >= e && k <= back(e, -6))) { n++; k = back(k, 7); } return n;
  },
  why() {
    const n = this.weeks(), out = [], mean = (f, a, b) => { const l = [...Array(b - a)].map((_, i) => num(recOf(back(TODAY(), a + i))[f])).filter(Boolean); return l.length >= 4 ? l.reduce((x, y) => x + y, 0) / l.length : 0; };
    if (n >= 4) out.push(`${n} full weeks in a row`);
    const act1 = [...new Set(Data.byDate().filter(s => daysAgo(s.date) <= 21).flatMap(s => s.exercises.map(e => e.name)))], st = act1.filter(stall).length; if (st >= 2) out.push(`${st} exercises haven’t moved for three workouts`);
    const sl = mean('sl', 0, 7); if (sl && sl < goalOf('sleep') * .8) out.push(`${hrs(Math.round(sl * 4) / 4)} hours of sleep on average this week`);
    const h7 = mean('hr', 0, 7), h28 = mean('hr', 7, 28); if (h7 && h28 && h7 - h28 >= 4) out.push(`Resting heart rate ${Math.round(h7 - h28)} over your usual`);
    const v7 = mean('hv', 0, 7), v28 = mean('hv', 7, 28); if (v7 && v28 && v7 < v28 * .88) out.push(`HRV ${Math.round(100 - 100 * v7 / v28)}% under your usual`); return { n, out };
  },
  due() { const no = Data.settings.easyNo; if (this.on() || (no && daysAgo(no) < 14)) return null; const { n, out } = this.why(); return n >= 3 && (out.length >= 2 || n >= 8) ? out : null; }
};
const easyRow = () => { const on = Easy.on(), d = !on && Easy.due(); return on || d ? `<button class="tip" data-a="easy"><i>${IC.moon}</i><p><b>${on ? 'Your lighter week' : 'Time for a lighter week?'}</b><span>${on ? `Half the sets, about 10% lighter, until ${wday(back(on, -6))}` : esc(d[0])}</span></p></button>` : ''; };
SHEETS.easy = () => { const on = Easy.on(), d = on ? [] : Easy.due() || Easy.why().out; return { cls: '', h: `${hd(on ? 'Your lighter week' : 'A lighter week')}${d.length ? `<h3>Why now</h3>${d.map(x => `<div class="kv"><span class="t1">${esc(x)}</span></div>`).join('')}` : ''}<h3>What changes</h3><div class="kv"><span>Exercises</span><b>The same</b></div><div class="kv"><span>Sets</span><b>About half</b></div><div class="kv"><span>Weight</span><b>10% lighter</b></div><div class="kv"><span>Each set</span><b>Stop 3 or 4 reps early</b></div><p class="mute sm">One week, then back to your numbers. An idea from what you logged, not health advice.</p>${on ? '<button class="go two" data-a="easyoff">End it now</button>' : '<button class="go" data-a="easyon">Start it today</button><button class="plain" data-a="easyno">Not now</button>'}` }; };

// --- strength score: 100 is where you started. Each month, every exercise is compared with the last time it had a number, and the average change moves the score.
function strength() {
  const est = l => Math.max(0, ...l.flatMap(stepsOf).filter(x => isDone(x) && !x.sec && num(x.r) > 0 && num(x.r) <= 15).map(e1rm)), had = {}, by = {};
  Data.workouts().forEach(t => t.exercises.forEach(e => { const v = est(e.base || []); if (v && (!had[e.name] || v > had[e.name])) had[e.name] = v; }));
  Data.byDate().forEach(s => s.exercises.forEach(e => { const v = est(doneSets(e)); if (!v) return; if (!had[e.name]) had[e.name] = v; const m = by[s.date.slice(0, 7)] = by[s.date.slice(0, 7)] || {}; m[e.name] = Math.max(m[e.name] || 0, v); }));
  let sc = 100; return Object.keys(by).sort().map(m => { const l = Object.entries(by[m]).map(([n, v]) => ({ n, v, was: had[n], d: v / had[n] - 1 })); sc *= 1 + l.reduce((a, x) => a + x.d, 0) / l.length; l.forEach(x => { had[x.n] = x.v; }); return { m, v: Math.round(sc * 10) / 10, l: l.sort((a, b) => b.d - a.d) }; });
}
const mName = (m, o) => parseYmd(m + '-01').toLocaleDateString('en-GB', o || { month: 'long' });
function scoreCard() { const l = strength(), z = l[l.length - 1]; if (!z || z.l.length < 2) return ''; const was = l.length > 1 ? l[l.length - 2].v : 100, d = Math.round((z.v - was) * 10) / 10; return `<div class="card pad gapt"><div class="ch"><h2>Strength score</h2><button class="tx" data-a="score">How it works</button></div><p class="bwn"><b>${h1(z.v)}</b> ${d ? `${dl(d, '').trim()} ${l.length > 1 ? `since ${mName(l[l.length - 2].m)}` : 'since you started'}` : l.length > 1 ? 'same as last month' : 'your starting point'}</p>${l.length > 1 ? columns(l.map(x => ({ v: x.v, label: mName(x.m, { month: 'short' }), text: `${mName(x.m)}: ${h1(x.v)}` })), 'score', 'score') : ''}</div>`; }
SHEETS.score = () => { const l = strength(), z = l[l.length - 1]; if (!z) return null; const pc = d => `${d > .0005 ? '+' : d < -.0005 ? '−' : ''}${h1(Math.abs(d) * 100)}%`; return { cls: 'tall-p', h: `${hd('Strength score')}<p class="mute">100 is where you started. 105 means your lifts are about 5% stronger on average.</p><h3>${mName(z.m)}, by exercise</h3><div class="card ls">${z.l.map(x => cell(esc(x.n), '', `data-a="lift" data-n="${esc(x.n)}"`, `<em${x.d > .0005 ? ' class="up"' : ''}>${pc(x.d)}</em>`)).join('')}</div><h3>How it’s worked out</h3><p class="mute sm0">For each exercise I take your best set of the month and estimate the most you could lift once: weight × (1 + reps ÷ 30). That is compared with the month before, or with your first time. The score moves by the average of those changes, so a new exercise never pulls it down. This one estimates strength; your bests and progress go by the volume of a set, weight × reps. Holds, body weight sets and sets over 15 reps are left out.</p>` }; };
Object.assign(act, {
  easy: () => openS('easy', {}), easyon() { Data.settings.easy = TODAY(); delete Data.settings.easyNo; Data.saveSettings(); S.sheet = null; render(); toast('Lighter week started'); }, easyoff() { Data.settings.easy = back(TODAY(), 7); Data.saveSettings(); S.sheet = null; render(); }, easyno() { Data.settings.easyNo = TODAY(); Data.saveSettings(); S.sheet = null; render(); },
  score: () => openS('score', {}), cardm(e) { S.cardm = e.v; S.cardb = null; render(); drawCard(); }
});
