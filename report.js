// report.js: the coach's week. One line for every client, the ones who need a word first, each with its reason. Who needs one is judge() in progress.js.
// It knows only what a client sent, and says so. Nothing here is sent anywhere by itself.
const wkSets = d => d.workouts.reduce((n, w) => n + w.exercises.reduce((a, e) => a + e.sets.length, 0), 0);
function clientWeek(c, off = 0) {                  // the seven days that end today, or a week or more before
  const hi = back(TODAY(), off * 7), lo = back(hi, 6), all = cDates(c).slice().reverse(), inn = all.filter(k => k >= lo && k <= hi), days = inn.map(k => c.days[k]), w = days.filter(d => d.workouts.length);
  const j = judge(c, hi), usual = j.usual, inW = l => l.filter(x => x.last.date >= lo).map(x => ({ n: x.name, b: x.k === 'up' ? x.top.s : x.last.s, since: x.since }));
  const mean = f => { const l = days.map(f).filter(Boolean); return l.length >= 3 ? l.reduce((a, b) => a + b, 0) / l.length : null; }, bw = k => { const l = all.filter(q => q <= k && c.days[q].bodyweightKg); return l.length ? { d: l[l.length - 1], v: c.days[l[l.length - 1]].bodyweightKg } : null; }, b1 = bw(hi), b0 = bw(back(lo, 1)), hard = days.flatMap(d => d.workouts.flatMap(x => x.exercises.flatMap(e => e.sets.map(s => s.rpe)))).filter(Boolean);
  return { c, j, lo, hi, last: all.filter(k => k <= hi).pop() || null, any: all.length > 0, n: w.length, sets: w.reduce((a, d) => a + wkSets(d), 0), kg: Math.round(w.reduce((a, d) => a + d.workouts.reduce((x, q) => x + q.volumeKg, 0), 0)), usual, up: inW(j.up), down: inW(j.down), stuck: inW(j.stuck), sleep: mean(d => d.sleepHours), prot: mean(d => d.proteinG), goalP: (days.map(d => (d.goals || {}).proteinG).filter(Boolean).pop()) || null, bw: b1, dbw: b1 && b0 && b1.d >= lo && b0.d !== b1.d ? { v: Math.round((b1.v - b0.v) * 10) / 10, days: Math.max(1, Math.round((parseYmd(b1.d) - parseYmd(b0.d)) / DAY)), from: b0.v } : null, hard: hard.length >= 5 ? hard.filter(x => x >= 9.5).length / hard.length : 0, rest: mid(w.flatMap(d => d.workouts.flatMap(x => x.exercises.flatMap(e => e.sets.map(s => s.restSec).filter(Boolean))))) };
}
function followUp(r) {                             // the reasons, the strongest first: the verdict's own points, then what else they shared
  const o = []; if (!r.any) return [];
  r.j.todo.filter(x => !x.ok && x.w < 5).forEach(x => o.push([x.t, x.w]));      // days missed are the verdict itself
  if (r.sleep && r.sleep < 6) o.push([`Slept ${hrs(Math.round(r.sleep * 4) / 4)} hours a night on average`, 3]); if (r.prot && r.goalP && r.prot < r.goalP * .7) o.push([`Protein ${Math.round(r.prot)} g a day, the goal is ${kg(r.goalP)}`, 2]);
  if (r.dbw && Math.abs(r.dbw.v) / r.dbw.from / (r.dbw.days / 7) > .012 && Math.abs(r.dbw.v) >= 1) o.push([`Body weight ${dl(r.dbw.v, 'kg')} in ${plural(r.dbw.days, 'day')}`, 3]); if (r.hard > .6) o.push(['Most sets were at full effort', 2]);
  return o.sort((a, b) => b[1] - a[1]);
}
const good = r => [r.up.length ? `${plural(r.up.length, 'exercise')} went up${r.up[0].b ? `, like ${r.up[0].n} to ${short(r.up[0].b)}` : ''}` : '', r.n ? `${plural(r.n, 'training day')}, ${plural(r.sets, 'set')}, ${few(r.kg)} kg` : ''].filter(Boolean);
// The same order everywhere: who needs a look, then the rest, the most points first.
const weekAll = off => Object.values(Share.clients).map(c => { const r = clientWeek(c, off); r.why = followUp(r); r.look = r.j.k === 'look'; r.p = VG.findIndex(g => g[0] === r.j.k) * -1000 + r.why.reduce((a, x) => a + x[1], 0); return r; }).sort((a, b) => b.p - a.p || (a.c.name || '').localeCompare(b.c.name || ''));
const needs = l => { const n = l.filter(r => r.look).length; return n ? `${plural(n, 'client')} ${n === 1 ? 'needs' : 'need'} a look` : 'Nobody needs a look now'; };
const reportCard = () => { const l = weekAll(0); return l.length > 1 ? `<div class="card ls">${cell('Weekly report', needs(l), 'data-a="report"')}</div>` : ''; };
const span = r => `${shortDay(r.lo)} to ${shortDay(r.hi)}`;
SHEETS.report = ({ off = 0 }) => {
  const l = weekAll(off), row = r => `<button class="rpr" data-a="rclient" data-id="${esc(r.c.id)}">${vIcon(r.j.k)}<p><b>${who(r.c)}</b><span>${esc(r.j.why)}</span>${r.why.length ? `<span class="${r.look ? 'wy' : ''}">${esc(r.why.slice(0, 4).map(x => x[0]).join('. '))}${r.why.length > 4 ? `. And ${r.why.length - 4} more` : ''}</span>` : ''}${good(r).map(x => `<span class="mute">${esc(x)}</span>`).join('')}</p><i class="chev">${IC.r}</i></button>`;
  return { cls: 'tall-p', h: `${hd('Weekly report')}${seg([[0, 'Last 7 days'], [1, 'Week before']], off, 'roff', 'Which week')}<p class="mute sm0">${l.length ? `${span(l[0])}. ${plural(l.length, 'client')}, ${plural(l.reduce((a, r) => a + r.n, 0), 'training day')} in all.` : ''}</p>${VG.map(([k, t]) => { const m = l.filter(r => r.j.k === k); return m.length ? `<h3>${t}</h3>${m.map(row).join('')}` : ''; }).join('')}<p class="mute sm">Made from the days your clients sent. It can’t see what they didn’t send.</p><button class="go two" data-a="rcopy">Copy the report</button>` };
};
const reportText = off => { const l = weekAll(off); return l.length ? `Week of ${span(l[0])}\n\n` + l.map(r => `${r.c.name || 'Client'}: ${VD[r.j.k][0]}. ${r.j.why}\n${r.why.map(x => '- ' + x[0]).concat(good(r).map(x => '- ' + x)).join('\n')}`).join('\n\n') : ''; };
function clientCard(c) {                           // what else they shared this week, on their own page. Only what is there.
  const r = clientWeek(c); if (!r.any) return ''; const f = [r.sleep ? ['Sleep', `${hrs(Math.round(r.sleep * 4) / 4)} h a night`] : 0, r.prot ? ['Protein', `${Math.round(r.prot)} g a day${r.goalP ? `, goal ${kg(r.goalP)}` : ''}`] : 0, r.dbw ? ['Body weight', `${kg(r.bw.v)} kg, ${dl(r.dbw.v, 'kg')}`] : 0, r.rest ? ['Rest between sets', `About ${mmss(r.rest)}`] : 0].filter(Boolean), y = followUp(r).filter(x => /^(Slept|Protein|Body weight|Most sets)/.test(x[0]));
  return f.length ? `<h3>The last 7 days, besides lifting</h3><div class="card pad cwk">${y.map(x => `<p class="wy">${esc(x[0])}</p>`).join('')}${f.map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>` : '';
}
Object.assign(act, {
  report: () => openS('report', { off: 0 }), roff(e) { S.arg = { off: +e.v }; render(); }, rclient(e) { S.sheet = null; S.client = e.id; S.all = S.lall = S.tall = false; const c = Share.clients[e.id]; c.seenAt = new Date().toISOString(); Share.saveClients(); S.view = 'clients'; render(); },
  async rcopy() { toast(await copy(reportText(S.arg.off || 0)) ? 'Report copied' : 'This phone didn’t let me copy'); }
});
