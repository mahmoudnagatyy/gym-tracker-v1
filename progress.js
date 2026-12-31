// progress.js: is a client moving, and what should the coach do about it. The clients list, the client's page and the weekly report all read judge(),
// so they can't disagree. Every line it draws is in RULE, once, and SHEETS.cwhy shows the coach the rule beside this client's own numbers.
// It knows only what a client sent. A planned lighter week, a first week and one low day are never called a drop.
const RULE = {
  times: 4,          // workouts of an exercise before it has a direction, the starting numbers counted as one (the same four as "stuck" on the lifter's side)
  stuck: 3,          // this many in a row with no better top set: it stopped
  fell: .85,         // under this share of the best set, two in a row: it fell. The same person tested twice differs by about 4%, and at times 12%
  recent: 28,        // days: an exercise not done for longer is not judged
  few: 2 / 3,        // under this share of the planned days in seven days: too few. Studies count two thirds and more as keeping to a plan
  away: 7,           // days with no workout
  need: 3,           // exercises with a direction before the person has one
  good: .5, low: .25, // the share of them going up: half is progressing, under a quarter needs a look. AXIS's own lines
  said: 14           // days a note of the coach's answers a point
};
const gapD = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / DAY);
// l: [{ date, s: top set }], oldest first
function liftState(l) {
  const n = l.length; if (n < RULE.times) return { k: 'new', n }; let b = 0; l.forEach((x, i) => { if (i && better(x.s, l[b].s)) b = i; }); const since = n - 1 - b, v = x => scoreOf(x.s).v;
  const was = l.slice(0, -2).filter(x => gapD(x.date, l[n - 1].date) <= 56 || !x.date), top = was.length ? was.reduce((a, x) => better(x.s, a.s) ? x : a) : null;
  if (top && l.slice(-2).every(x => v(x) < v(top) * RULE.fell)) return { k: 'down', n, since, top, by: Math.round(100 * (1 - Math.max(v(l[n - 1]), v(l[n - 2])) / v(top))) };
  return { k: since < RULE.stuck ? 'up' : 'stuck', n, since, top: l[b] };
}
// Every exercise of a client as a line of top sets. easy: that day was in a lighter week they planned.
function clientLifts(c, hi) {
  const m = {}, put = (n, date, sets, o) => { const s = topSet(sets.map(x => Share.toSet(x)).filter(x => !x.sec)); if (s && scoreOf(s).v) (m[n] = m[n] || []).push(Object.assign({ date, s }, o)); };
  ((c.start || {}).workouts || []).forEach(w => w.exercises.forEach(e => { if (!m[e.name]) put(e.name, w.asOf, e.sets, { start: 1 }); }));
  const ez = c.easy || []; cDates(c).slice().reverse().filter(k => k <= hi).forEach(k => { const easy = ez.some(d => k >= d && gapD(d, k) < 7); c.days[k].workouts.forEach(w => w.exercises.forEach(e => put(e.name, k, e.sets, easy ? { easy } : {}))); });
  Object.keys(m).forEach(n => { const l = alike(m[n], x => x.s), t = scoreOf(l[l.length - 1].s).k; m[n] = l.filter(x => scoreOf(x.s).k === t); if (m[n].every(x => x.start)) return; }); return m;
}
// How many days a week the plan asks for: its own week, or the goal they set. Without either, what they usually do.
const planDays = c => { const p = c.plan || {}; return p.week ? Object.values(p.week).filter(v => v !== 'rest' && v !== 'cardio').length : num(p.goal) || 0; };
let judged = new WeakMap();
{ const sv = Share.saveClients; Share.saveClients = function () { judged = new WeakMap(); return sv.apply(this, arguments); }; }
function judge(c, hi = TODAY()) {
  const key = [hi, TODAY(), c.gotAt, Object.keys(c.days).length, (c.notes || []).length, (Live.of(c.id) || {}).ended].join(), had = judged.get(c) || {}; if (had[key]) return had[key];
  const train = cDates(c).filter(k => k <= hi && c.days[k].workouts.length), last = train[0] || null, first = train[train.length - 1] || null, lo = back(hi, 6), n = train.filter(k => k >= lo).length, lk = Live.of(c.id), ended = !!(lk && lk.ended) && hi === TODAY();
  const past = [1, 2, 3, 4].map(i => back(hi, i * 7)).filter(h => first && h >= back(first, -6)).map(h => train.filter(k => k <= h && k >= back(h, 6)).length), usual = past.length ? past.reduce((a, b) => a + b, 0) / past.length : null;
  const per = planDays(c) || (usual >= 1.5 ? Math.round(usual) : 0), planned = !!planDays(c), young = !first || gapD(first, hi) < 7;
  const all = clientLifts(c, hi), lifts = Object.entries(all).map(([name, l]) => { const real = l.filter(x => !x.start), z = real[real.length - 1]; if (!z) return null; return Object.assign({ name, l, last: z, old: gapD(z.date, hi) > RULE.recent }, liftState(l.filter(x => !x.easy))); }).filter(Boolean), cur = lifts.filter(x => !x.old), of = k => cur.filter(x => x.k === k);
  const up = of('up').sort((a, b) => a.since - b.since || b.n - a.n), stuck = of('stuck').sort((a, b) => b.since - a.since), down = of('down').sort((a, b) => b.by - a.by), early = of('new'), J = up.length + stuck.length + down.length;
  const away = last ? gapD(last, hi) : null, gone = last && away >= RULE.away, few1 = !gone && !young && per && n < per * RULE.few, low = J >= RULE.need && up.length / J < RULE.low, fall = down.length >= 2, nm = (l, k = 2) => `${list(l.slice(0, k).map(x => x.name))}${l.length > k ? ` and ${l.length - k} more` : ''}`;
  const daysT = per ? `${n} of ${plural(per, 'day')} in the last 7` : `${plural(n, 'training day')} in the last 7`;
  const [k, why] = ended ? ['off', 'Stopped sharing, so nothing new comes'] : !last ? ['new', (c.start ? 'Starting numbers are in. ' : '') + 'No workout yet'] : gone ? ['look', `No workout for ${plural(away, 'day')}. They may have trained and not sent it`]
    : few1 ? ['look', `Trained ${n ? daysT : 'no day in the last 7'}${fall ? `, and ${down.length} exercises fell` : low ? `, and ${stuck.length + down.length} of ${J} exercises stopped` : ''}`] : fall ? ['look', `Lifting less on ${nm(down)}`] : low ? ['look', up.length ? `Only ${up.length} of ${J} exercises going up` : `None of ${J} exercises is going up`]
      : J < RULE.need ? ['new', `${plural(train.length, 'workout')} so far`] : up.length / J >= RULE.good ? ['up', `${up.length} of ${J} exercises going up`] : ['flat', `${up.length} of ${J} exercises going up, ${stuck.length + down.length} stopped`];
  // --- what the coach can do about it, the strongest first. d is the day a note goes on. ---
  const todo = [], add = (w, t, s, name, d) => { const from = back(TODAY(), RULE.said), q = (c.notes || []).filter(x => (x.exercise || '') === (name || '') && x.at && ymd(new Date(x.at)) >= from && (!d || name || x.date >= d)).pop(); todo.push({ w: q ? 0 : w, t, s: q ? `You wrote ${ago(ymd(new Date(q.at)))}. ${s}` : s, n: name || '', d: d || last, ok: !!q }); };
  if (last && !ended) {
    if (gone) add(6, 'No workout lately', `The last one was ${ago(last)}${per ? `, ${planned ? 'the plan is' : 'they usually do'} ${per} a week` : ''}`, '', last); else if (few1) add(5, 'Fewer days than planned', `${n} of ${per} in the last 7 days${planned ? '' : ', against what they usually do'}`, '', last);
    down.forEach(x => add(4, `${x.name} fell`, `${x.by}% under their best, two times in a row`, x.name, x.last.date)); if (stuck.length > 3) add(3, `${stuck.length} exercises stopped`, `${nm(stuck, 3)}: no better set in ${RULE.stuck} times or more`, '', last); else stuck.forEach(x => add(3, `${x.name} stopped`, `No better set in the last ${x.since} times`, x.name, x.last.date));
    train.filter(q => gapD(q, hi) < 7).forEach(q => c.days[q].workouts.forEach(w => w.exercises.forEach(e => { if (e.notes) add(3.5, `They wrote on ${e.name}`, `“${e.notes.slice(0, 90)}${e.notes.length > 90 ? '…' : ''}”`, e.name, q); })));
    const sh = clientShort(c, hi, first); if (sh.length) add(2, `Under ${GUIDE[0]} sets a week`, list(sh.slice(0, 4).map(x => `${x.q} ${h1(x.n)}`)) + (sh.length > 4 ? ` and ${sh.length - 4} more` : ''), '', last);
  }
  todo.sort((a, b) => b.w - a.w); const seen = new Set(), r = { k, why, n, per, planned, usual, young, last, first, away, lifts, up, stuck, down, early, J, todo: todo.filter(x => !seen.has(x.t) && seen.add(x.t)), daysT, all, train, easy: (c.easy || []).some(d => gapD(d, hi) >= 0 && gapD(d, hi) < 7) };
  had[key] = r; judged.set(c, had); return r;
}
// The guide on sets, for a client: the muscles in their plan or their workouts, over four weeks, after two weeks at least.
function clientShort(c, hi, first) {
  const days = first ? Math.min(28, gapD(first, hi) + 1) : 0; if (days < 14) return []; const lo = back(hi, days - 1), m = {}, own = new Set(((c.plan || {}).workouts || []).flatMap(t => t.exercises.map(e => e.muscle)));
  cDates(c).filter(k => k >= lo && k <= hi).forEach(k => c.days[k].workouts.forEach(w => w.exercises.forEach(e => { const q = e.muscle, x = (metaOf(e.name) || {}).secondary; m[q] = (m[q] || 0) + e.sets.length; if (TILE[x] && x !== q) m[x] = (m[x] || 0) + e.sets.length / 2; }))); Object.keys(m).forEach(q => { m[q] = Math.round(m[q] / (days / 7) * 10) / 10; });
  return underGuide(m, own.size ? [...own] : Object.keys(m));
}

// --- what it looks like ------------------------------------------------------------------------------------------------------
IC.flat = svg('<path d="M5 12h14"/>'); IC.eye = svg('<path d="M12 7v6M12 16.500v.5"/><circle cx="12" cy="12" r="9"/>');
const VD = { look: ['Needs a look', 'eye'], up: ['Progressing', 'up'], flat: ['Steady', 'flat'], new: ['Too early to say', 'clock'], off: ['Not sharing now', 'pause'] };
const vIcon = k => `<i class="vi v-${k}" role="img" aria-label="${VD[k][0]}">${IC[VD[k][1]]}</i>`;
function verdict(c) {
  const r = judge(c), three = [[r.per ? `${r.n} of ${r.per}` : r.n, 'days, last 7'], [r.up.length, 'going up'], [r.stuck.length + r.down.length, 'stopped or fell']];
  const reach = r.lifts.filter(x => x.k !== 'new').length, fill = `Each exercise needs ${RULE.times} workouts, the starting numbers count as one. ${reach} of ${RULE.need} exercises are there.`, first = r.k === 'new' && r.last ? firstSigns(r) : '';
  return `<button class="card pad vd" data-a="cwhy"><span class="vt">${vIcon(r.k)}<b>${VD[r.k][0]}</b><i class="chev">${IC.r}</i></span><span class="vr">${esc(r.why)}${/[.]$/.test(r.why) ? '' : '.'}</span>${r.easy ? '<span class="mute sm0 vq">A lighter week they planned. It isn’t counted as a drop.</span>' : ''}${r.k === 'new' ? r.last ? `${first ? `<span class="vq">${first}</span>` : ''}<span class="vq mute">${fill}</span>${meter(Math.min(1, reach / RULE.need))}` : '<span class="vq mute">After the first workouts, this says how they are doing and why.</span>' : r.k === 'off' && !r.J ? '' : `<span class="tri3">${three.map(([a, b]) => `<span><b>${a}</b><small>${b}</small></span>`).join('')}</span>`}</button>`;
}
// Before there is a direction: only what the first workouts really show.
function firstSigns(r) { const l = r.lifts.filter(x => x.l.length > 1), u = l.filter(x => better(x.l[x.l.length - 1].s, x.l[0].s)).length; return l.length ? `First signs: ${u} of ${plural(l.length, 'exercise')} above where ${l.length === 1 ? 'it' : 'they'} started.` : ''; }
const todoList = (c, r) => { const l = r.todo.slice(0, S.tall ? 99 : 4); return r.todo.length ? `<h3>What needs you</h3><div class="card ls tds">${l.map(x => `<button class="cell${x.ok ? ' said1' : ''}" data-a="cdo" data-n="${esc(x.n)}" data-d="${x.d}" data-w="${esc(`${x.t}. ${x.s}`)}"><p><b>${esc(x.t)}</b><span>${esc(x.s)}</span></p><i class="chev">${x.ok ? IC.ok : IC.pen}</i></button>`).join('')}</div>${r.todo.length > l.length ? `<button class="plain" data-a="ctall">Show all ${r.todo.length}</button>` : '<p class="mute sm">Tap one to write them a note about it.</p>'}` : r.last && r.k !== 'off' ? '<h3>What needs you</h3><div class="card pad"><p class="mute sm0">Nothing now. New points show here by themselves.</p></div>' : ''; };

// Days against the plan, week by week: a full dot is a workout, a ring is a planned day that passed without one.
function weekGrid(c, r) {
  if (!r.first) return ''; const now = weekKey(r.k === 'off' && r.last ? r.last : TODAY()), p = (c.plan || {}).week, sum = k => { const w = r.train.filter(d => weekKey(d) === k); return { n: w.length, sets: w.reduce((a, d) => a + wkSets(c.days[d]), 0), kg: w.reduce((a, d) => a + c.days[d].workouts.reduce((x, q) => x + q.volumeKg, 0), 0) }; };
  const ws = [...Array(6)].map((_, i) => back(now, 7 * i)).filter(k => back(k, -6) >= r.first), tw = k => k === weekKey(TODAY()), nm = ['S', 'S', 'M', 'T', 'W', 'T', 'F'];
  const row = (k, i) => { const x = sum(k), have = [...Array(7)].map((_, j) => { const d = back(k, -j), on = r.train.includes(d), due = p && p[parseYmd(d).getDay()] && !/^(rest|cardio)$/.test(p[parseYmd(d).getDay()]); return on ? 'on' : d > TODAY() ? due ? 'due' : 'no' : due && d < TODAY() && d >= r.first ? 'miss' : 'no'; });
    return `<button class="wgr" data-a="cwk" data-k="${k}" aria-label="${tw(k) ? 'This week' : `Week of ${shortDay(k)}`}: ${plural(x.n, 'day')}${r.per ? ` of ${r.per}` : ''}, ${few(Math.round(x.kg))} kg"><span class="wgl"><b>${tw(k) ? 'This week' : shortDay(k)}</b><small>${x.n ? `${few(Math.round(x.kg))} kg` : 'No workout'}</small></span><span class="wgd">${have.map(h => `<s class="${h}"></s>`).join('')}</span><em>${x.n}${r.per ? `<small>/${r.per}</small>` : ''}</em></button>`; };
  return `<h3>Days trained</h3><div class="card pad wg"><div class="wgh" aria-hidden="true"><span></span><span class="wgd">${nm.map(x => `<u>${x}</u>`).join('')}</span><em></em></div>${ws.map(row).join('')}<p class="mute sm">${p ? 'A ring is a day in their plan that passed without a workout.' : r.per ? `${r.planned ? `Their goal is ${plural(r.per, 'day')} a week.` : `They usually train ${plural(r.per, 'day')} a week.`} With days set in their plan, missed ones show too.` : 'Their plan has no days set, so gaps can’t be marked.'}</p></div>`;
}

// Strength: what fell and what stopped come first, because those are the ones a coach changes. Then what goes up, the newest best first.
const CR = [['28', '4 weeks'], ['84', '12 weeks'], ['all', 'All']];
function liftRow(x, lo) {
  const l = x.l.filter(q => !lo || q.date >= lo || q === x.last), a = l[0], z = x.last, v = q => scoreOf(q.s).v, three = l.slice(-RULE.stuck).filter(q => !q.start), b = three.length ? three.reduce((p, q) => better(q.s, p.s) ? q : p) : z, d = l.length > 1 ? Math.round(100 * (v(x.k === 'down' ? z : b) / v(a) - 1)) : 0;
  const say = x.k === 'down' ? `${x.by}% under their best` : x.k === 'stuck' ? `No better in ${x.since} times` : x.k === 'new' ? `Done ${plural(x.l.length, 'time')}, needs ${RULE.times}` : x.since ? `Best was ${ago(x.top.date)}` : 'Best ever last time';
  return `<button class="cell slr" data-a="clift" data-n="${esc(x.name)}"><p><b>${esc(x.name)}</b><span>${best1((x.k === 'down' ? z : b).s)}</span><span class="mute">${say}</span></p>${l.length > 1 ? spark(l.map(v), x.k) : ''}<em class="${d > 0 && x.k !== 'stuck' ? 'up' : d < 0 ? 'lo' : ''}">${l.length > 1 ? `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}%` : '–'}</em></button>`;
}
function spark(v, k) { const l = v.slice(-16), lo = Math.min(...l), hi = Math.max(...l), W = 56, H = 30, x = i => 3 + i / (l.length - 1) * (W - 6), y = q => hi === lo ? H / 2 : 4 + (1 - (q - lo) / (hi - lo)) * (H - 8); return `<svg class="spk v-${k}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${l.map((q, i) => `${x(i).toFixed(1)},${y(q).toFixed(1)}`).join(' ')}"/><circle cx="${x(l.length - 1).toFixed(1)}" cy="${y(l[l.length - 1]).toFixed(1)}" r="3"/></svg>`; }
function strengthBox(c, r) {
  if (!r.lifts.length) return ''; const rg = S.cr || '84', lo = rg === 'all' ? '' : back(TODAY(), +rg), inn = x => !lo || x.last.date >= lo, g = (t, l, cap) => { l = l.filter(inn); const m = S.lall ? l : l.slice(0, cap); return l.length ? `<h4>${t} <em>${l.length}</em></h4>${m.map(x => liftRow(x, lo)).join('')}` : ''; }, old = r.lifts.filter(x => x.old), shown = [r.down, r.stuck, r.up, r.early].map((l, i) => [l.filter(inn).length, [99, 99, 5, 4][i]]), more = !S.lall && (shown.some(([a, b]) => a > b) || old.filter(inn).length);
  const body = g('Fell', r.down, 99) + g('Stopped', r.stuck, 99) + g('Going up', r.up, 5) + g('Too early to say', r.early, 4) + (S.lall ? g('Not done for four weeks', old, 99) : '');
  return `<h3>Strength</h3>${seg(CR, rg, 'crange', 'Range')}<div class="card ls sbx">${body || '<p class="mute sm0">Nothing done in this range.</p>'}</div>${more ? '<button class="plain" data-a="clall">Show every exercise</button>' : ''}<p class="mute sm">The change is in the best set, weight times reps, from the start of the range to their best of the last three.</p>`;
}
function clientPage(c) {
  const r = judge(c), dates = cDates(c), st = (c.start || {}).workouts || [], bw = [...dates].reverse().filter(k => c.days[k].bodyweightKg).map(k => ({ date: k, v: c.days[k].bodyweightKg })), n = S.all ? 400 : 5;
  return `${liveNote(c)}${verdict(c)}${todoList(c, r)}${planCells(c)}${weekGrid(c, r)}${strengthBox(c, r)}${bw.length > 1 ? `<h3>Body weight</h3><div class="card pad">${curve(bw)}</div>` : ''}${clientCard(c)}${Follow.cells(c)}
  ${dates.length ? `<h3>Day by day</h3><div class="card ls">${dates.slice(0, n).map(k => clientDay(c, k)).join('')}</div>${dates.length > n ? `<button class="plain" data-a="call">Show all ${dates.length} days</button>` : ''}` : ''}${st.length ? `<h3>Where they started</h3><div class="card ls">${st.map((w, i) => cell(esc(w.name), `${plural(w.exercises.length, 'exercise')}${w.asOf ? `, ${dayOf(w.asOf)}` : ''}`, `data-a="cstart" data-i="${i}"`)).join('')}</div>` : ''}`;
}
const clientDay = (c, k) => { const d = c.days[k], t = d.workouts.map(w => title({ label: w.name })).join(', '); return cell(dayOf(k), `${esc(t) || 'No workout'}${t ? `, ${plural(wkSets(d), 'set')}` : ''}${d.bodyweightKg ? `, ${kg(d.bodyweightKg)} kg body weight` : ''}`, `data-a="cday" data-d="${k}"`, c.notes.some(x => x.date === k) ? '<em>Noted</em>' : ''); };

SHEETS.cwk = ({ k }) => {
  const c = Share.clients[S.client], r = c && judge(c); if (!c) return null; const w = x => cDates(c).filter(d => weekKey(d) === x), sum = l => l.reduce((a, d) => { const q = c.days[d]; a.n += q.workouts.length ? 1 : 0; a.s += wkSets(q); a.kg += q.workouts.reduce((x, y) => x + y.volumeKg, 0); return a; }, { n: 0, s: 0, kg: 0 }), l = w(k), a = sum(l), b = sum(w(back(k, 7))), now = k === weekKey(TODAY()), ch = a.kg && b.kg && !now ? Math.round(100 * (a.kg / b.kg - 1)) : null;
  return { cls: '', h: `${hd(now ? 'This week' : `Week of ${shortDay(k)}`)}<div class="tri3 pd0"><span><b>${a.n}${r.per ? ` of ${r.per}` : ''}</b><small>days</small></span><span><b>${a.s}</b><small>sets</small></span><span><b>${few(Math.round(a.kg))}</b><small>kg lifted</small></span></div>${ch == null ? '' : `<p class="mute sm0 ctr">${ch ? `${ch > 0 ? '+' : '−'}${Math.abs(ch)}% kg against the week before` : 'The same kg as the week before'}</p>`}<div class="card ls gapt">${l.map(d => clientDay(c, d)).join('') || '<p class="mute sm0">No day came for this week.</p>'}</div>` };
};
SHEETS.clift = ({ n }) => {
  const c = Share.clients[S.client], r = c && judge(c), x = r && r.lifts.find(q => q.name === n); if (!x) return null; const real = x.l.filter(q => !q.start).slice().reverse();
  const said = x.k === 'down' ? `Fell. The last two were ${x.by}% or more under their best, ${best1(x.top.s)}.` : x.k === 'stuck' ? `Stopped. No better set in the last ${x.since} times. Their best is ${best1(x.top.s)}${x.top.date ? `, ${ago(x.top.date)}` : ''}.` : x.k === 'up' ? `Going up. Their best set, ${best1(x.top.s)}, was ${x.since ? ago(x.top.date) : 'the last one'}.` : `Too early to say. Done ${plural(x.l.length, 'time')}${x.l.some(q => q.start) ? ', the starting numbers counted' : ''}, and it takes ${RULE.times}.`, src = clientSrc(c);
  return { cls: 'tall-p', h: `${hd(n)}<div class="lst">${vIcon(x.k === 'stuck' ? 'flat' : x.k === 'down' ? 'look' : x.k)}<p>${esc(said)}</p></div>${liftGraph(n, src)}<button class="go" data-a="cdo" data-n="${esc(n)}" data-d="${x.last.date}" data-w="${esc(said)}">Write a note on it</button><h3>Every time</h3><div class="card ls">${real.slice(0, 30).map((q, i) => { const p = real[i + 1] || x.l.find(z => z.start), g = p ? gain(q.s, p.s) : null; return cell(best1(q.s), `${dayOf(q.date)}${q.easy ? ', a lighter week' : ''}`, `data-a="cday" data-d="${q.date}"`, g && g.up ? `<em class="up">${g.text}</em>` : ''); }).join('')}</div>` };
};
const clientSrc = c => { const sets = (d, n) => c.days[d].workouts.flatMap(w => w.exercises.filter(e => e.name === n).flatMap(e => e.sets.map(s => Share.toSet(s)))); return {
  pts: (n, m) => cDates(c).slice().reverse().map(d => { const l = sets(d, n), q = l.length ? liftVal(l, m) : null; return q && q.v ? Object.assign(q, { id: d, date: d, t: +parseYmd(d) }) : null; }).filter(Boolean),
  start: (n, m) => ((c.start || {}).workouts || []).map(w => { const e = w.exercises.find(x => x.name === n), q = e ? liftVal(e.sets.map(s => Share.toSet(s)), m) : null; return q && q.v ? Object.assign(q, { asOf: w.asOf || '' }) : null; }).filter(Boolean).sort((a, b) => b.v - a.v)[0] || null, from: 'their notes', open: q => `<button class="gop" data-a="cday" data-d="${q.date}">Open that day</button>` }; };
// The rule beside the numbers, so a verdict is never a black box.
SHEETS.cwhy = () => {
  const c = Share.clients[S.client], r = c && judge(c); if (!c) return null; const kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`;
  return { cls: 'tall-p', h: `${hd(`Why “${VD[r.k][0]}”`)}<p class="fp">${esc(r.why)}${/[.]$/.test(r.why) ? '' : '.'}</p><h3>Days</h3>${kv('Trained in the last 7 days', r.n)}${kv(r.planned ? 'Their plan asks for' : 'They usually do', r.per ? `${r.per} a week` : 'Not known yet')}${kv('Last workout', r.last ? Cap(ago(r.last)) : 'None yet')}<p class="mute sm">Under two thirds of the days, or ${RULE.away} days with no workout, needs a look. Their first week never does.</p>
  <h3>Exercises</h3>${kv('Going up', r.up.length)}${kv('Stopped', r.stuck.length)}${kv('Fell', r.down.length)}${kv('Too early to say', r.early.length)}<p class="mute sm">Half or more going up is Progressing. Less is Steady. Under a quarter, or two that fell, needs a look. It takes ${RULE.need} exercises with a direction.</p>
  <h3>One exercise</h3><p class="fp"><b>Going up:</b> a better best set in the last ${RULE.stuck} times.</p><p class="fp"><b>Stopped:</b> ${RULE.stuck} times or more with none.</p><p class="fp"><b>Fell:</b> two times in a row, ${Math.round(100 - RULE.fell * 100)}% or more under their best of the last eight weeks.</p><p class="fp"><b>Too early:</b> done fewer than ${RULE.times} times, the starting numbers counted as one.</p><p class="mute sm">One low day never counts, and a lighter week they planned is left out.</p>
  <h3>Where the lines come from</h3><p class="mute sm">Fell: the same lifter tested twice differs by about 4%, and at times 12% (Grgic, 2020). Days: studies count about two thirds and more as keeping to a plan (Hawley-Hague, 2016). Sets: ${GUIDE[0]} a week for each muscle, the guide the rest of ${BRAND.name} uses. Half and a quarter are ${BRAND.name}’s own lines, not from a study.</p><button class="go" data-a="close">Got it</button>` };
};
Object.assign(act, {
  cwhy: () => openS('cwhy', {}), cwk: e => openS('cwk', { k: e.k }), clift(e) { S.gsel = null; openS('clift', { n: e.n }); }, crange(e) { S.cr = e.v; render(); }, clall() { S.lall = true; render(); }, ctall() { S.tall = true; render(); },
  cdo(e) { const c = Share.clients[S.client]; openS('cnote', { day: e.d && c.days[e.d] ? e.d : cDates(c)[0] || TODAY(), n: e.n || '', set: 0, v: '', w: e.w || '' }); const i = $('#cnt'); if (i) i.focus(); }
});
