// swap.js: which exercise to do instead, and why. It reads the setup data in form.js, today's workout, this week and your own history.
// settings.sore = { shoulder: '2026-12-28' }: marked by the person, stays until they take it off or two weeks pass.
const Sore = {
  on() { const s = Data.settings.sore || {}; return Object.keys(s).filter(k => JOINTS.some(j => j[0] === k) && daysAgo(s[k]) < 14); },
  flip(k) { const s = Object.assign({}, Data.settings.sore); if (this.on().includes(k)) delete s[k]; else s[k] = TODAY(); if (Object.keys(s).length) Data.settings.sore = s; else delete Data.settings.sore; Data.saveSettings(); }
};
const jointOf = (f, k) => f ? +f.j[JOINTS.findIndex(x => x[0] === k)] : null, jointName = k => JOINTS.find(x => x[0] === k)[1].toLowerCase();
// Movements that train a muscle from the same side. Used only to say what is close and what is a new angle.
const KIN = [['incline press', 'horizontal press', 'dip'], ['vertical pull', 'horizontal pull'], ['squat', 'lunge'], ['hip hinge', 'hip thrust', 'knee flexion'], ['curl', 'neutral curl', 'reverse curl'], ['pushdown', 'overhead extension', 'lying extension'], ['vertical press', 'front raise'], ['trunk flexion', 'anti-extension']];
const kin = (a, b) => a === b ? 2 : KIN.some(l => l.includes(a) && l.includes(b)) ? 1 : 0;
const EQN = { machine: 'machine', cable: 'cables', barbell: 'bar', dumbbell: 'dumbbells', bodyweight: 'nothing but your body' };
const mvName = v => ({ fly: 'fly', dip: 'dip', squat: 'squat', curl: 'curl' }[v] || v);

function alts(name, o = {}) {                      // o: { d (workout in progress), taken (the machine is busy), sore: [joints], n }
  const f = formOf(name), mu = o.muscle || Data.muscle(name), sec = (metaOf(name) || {}).secondary, d = o.d, gone = Data.settings.names || {}, seen = {}, out = [];
  const near = { Back: ['Upper Back'], 'Upper Back': ['Back', 'Shoulders'], Quads: ['Glutes'], Glutes: ['Hamstrings', 'Quads'], Hamstrings: ['Glutes'] }[mu] || [];
  const today = d ? d.exercises.filter(e => e.name !== name) : [], did = today.filter(e => doneSets(e).length), here = n => d && d.exercises.some(e => norm(e.name) === norm(n));
  const last = {}, times = {}; Data.byDate().forEach(s => s.exercises.forEach(e => { if (doneSets(e).length) { last[e.name] = s.date; times[e.name] = (times[e.name] || 0) + 1; } }));
  const low = shortOf().map(x => x.q), stuck = !!stall(name), names = [];
  mine().concat(Data.customs, Data.starter().workouts).forEach(t => t.exercises.forEach(e => names.push(e.name))); Object.keys(last).forEach(n => names.push(n)); ALL_EXERCISES.forEach(e => names.push(e.name));
  names.forEach(n => {
    const k = norm(n); if (!k || seen[k] || k === norm(name) || gone[n] || here(n)) return; seen[k] = 1;
    const m = Data.muscle(n), g = formOf(n); if (m === 'Other' || (m !== mu && !near.includes(m)) || (g && g === f)) return;
    let p = m === mu ? 40 : 12; const why = [], sm = (metaOf(n) || {}).secondary;
    const kn = f && g ? kin(f.v, g.v) : 0; if (kn === 2) p += 22; else if (kn === 1) p += 11;
    if (o.sore && o.sore.length) {                 // what hurts comes first: anything that asks a lot of it is left out
      if (!g) return; const w = o.sore.map(j => jointOf(g, j)), was = o.sore.map(j => f ? jointOf(f, j) : 2); if (w.some(x => x > 1)) return; const s = w.reduce((a, x) => a + x, 0), t = was.reduce((a, x) => a + x, 0); if (s > t) return; p += (t - s) * 14 - s * 10;
      const no = o.sore.filter((j, i) => !w[i]), less = o.sore.filter((j, i) => w[i] && w[i] < was[i]); if (no.length) why.push(`Asks little of your ${list(no.map(jointName))}`); else if (less.length) why.push(`Easier on your ${list(less.map(jointName))}`); else { p -= 24; why.push(`About the same on your ${list(o.sore.map(jointName))}`); }
    }
    if (o.taken && f) { if (!g) p -= 20; else if (g.q === f.q && g.q !== 'machine' && g.q !== 'bodyweight') return; else { p += g.q === f.q ? 0 : 10; why.push(g.q === 'machine' && f.q === 'machine' ? 'On another machine' : g.q === 'machine' ? 'Uses a machine' : `Needs ${EQN[g.q]}${g.q === 'bodyweight' ? '' : ' only'}`); } }
    if (f && g) why.push(kn === 2 ? `Same movement${!o.taken && g.q !== f.q && g.q !== 'bodyweight' ? `, with ${g.q === 'machine' ? 'a machine' : g.q === 'barbell' ? 'a bar' : EQN[g.q]}` : ''}` : m === mu ? `Same muscle, ${kn ? 'close movement' : 'another movement'}` : `${m} more than ${mu}`); else why.push(m === mu ? 'Same muscle' : `${m} more than ${mu}`);
    const same = g && did.find(e => { const q = formOf(e.name); return q && q.v === g.v; }); if (same) { p -= 16; } else if (g && did.some(e => muscleOf(e) === mu) && (!f || kn < 2)) { p += 6; why.push('A new angle today'); }
    if (last[n]) { const a = daysAgo(last[n]), t = Data.last(n, null), b = t && topSet(t.sets.filter(isDone)); p += 9 + Math.min(4, times[n]); if (a <= 1) { p -= 12; } if (b) why.push(`Last time ${short(b)}`); if (stall(n)) p -= 7; } else if (mine().some(t => t.exercises.some(e => e.name === n))) p += 5;
    if (sm && low.includes(sm) && sm !== mu) { p += 4; why.push(`Also helps your ${sm.toLowerCase()}, behind lately`); } if (sm && sm === sec) p += 3;
    if (stuck && f && g && g.q !== f.q) p += 5;
    if (!g) p -= 4; if (g && g.p && !last[n]) p -= 2;
    out.push({ n, m, p, why: why.slice(0, 3), last: last[n] || null });
  });
  return out.sort((a, b) => b.p - a.p || (a.n < b.n ? -1 : 1)).slice(0, o.n || 4);
}
const swapOpts = () => ({ d: D, taken: !!S.taken, sore: Sore.on(), muscle: muscleOf(cur()) });
const altRow = x => `<button class="line pick alt" data-a="swapto" data-n="${esc(x.n)}">${tile(x.m)}<p><b>${esc(x.n)}</b><span>${esc(x.why.join('. '))}</span></p></button>`;
function smart() {                                 // the top of the swap sheet
  const so = Sore.on(), l = alts(cur().name, swapOpts()), f = formOf(cur().name), hot = f && so.filter(j => jointOf(f, j) > 1);
  return `<div class="egs jt"><button data-a="taken" class="${S.taken ? 'on' : ''}" aria-pressed="${!!S.taken}">It’s taken</button>${JOINTS.map(([k, n]) => `<button data-a="sore" data-k="${k}" class="${so.includes(k) ? 'on' : ''}" aria-pressed="${so.includes(k)}">${n}</button>`).join('')}</div>
  ${so.length ? `<p class="soft">Sharp pain, or pain that stays: stop, and see a doctor or a physio. This list leaves out what asks a lot of your ${list(so.map(jointName))}. It’s a training estimate.${hot && hot.length ? ` ${esc(cur().name)} asks a lot of it.` : ''}</p>` : '<p class="mute sm0">Tap what’s in the way: the machine is taken, or a joint is sore.</p>'}
  ${l.length ? `<h3>Best swaps now</h3>${l.map(altRow).join('')}` : so.length ? `<p class="mute">Nothing for ${esc(muscleOf(cur()).toLowerCase())} is clearly easier on it. Skipping it today is a good choice too.</p>` : ''}`;
}
Object.assign(act, {
  taken() { S.taken = !S.taken; $('#picks').innerHTML = picklist(); }, sore(e) { Sore.flip(e.k); $('#picks').innerHTML = picklist(); }
});
