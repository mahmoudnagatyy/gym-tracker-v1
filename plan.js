// plan.js: a meal plan that feeds Body. It comes in a link, so nobody's menu lives in this code.
// Settings hold it: plan = { n name, days [[breakfast, lunch]], m meals { id: [name, calories, protein, how] }, x extras [[name, protein]],
// s shopping [[id, name, how much, price, group, for what, 1 = optional]], t what to do each evening, c cooking steps [[minute, text]],
// r recipes, p where the prices come from, cook = the day you cook, have = what is bought }. You eat from the day after cooking.
// What was eaten is in the day record: e { b | l | x0..: grams }, and the same grams are in p, the day's protein. One number, two ways in.
const Plan = {
  get: () => { const p = Data.settings.plan; return p && Array.isArray(p.days) && p.days.length ? p : null; },
  at(k) { const p = this.get(); if (!p || !p.cook) return null; const i = Math.round((parseYmd(k) - parseYmd(p.cook)) / DAY) - 1; return i >= 0 && i < p.days.length ? i : null; },
  last() { const p = this.get(); return back(p.cook, -p.days.length); },
  clean(o) {
    if (!o || typeof o !== 'object' || !Array.isArray(o.days)) return null; const s = (v, n) => Share.str(v, n), id = v => /^[a-z0-9]{1,12}$/.test(v || ''), n0 = (v, m) => Math.round(Share.n0(v, m) * 100) / 100, arr = (a, n) => (Array.isArray(a) ? a : []).filter(Array.isArray).slice(0, n), m = Object.create(null);
    Object.entries(o.m && typeof o.m === 'object' ? o.m : {}).slice(0, 40).forEach(([k, v]) => { if (id(k) && Array.isArray(v) && s(v[0], 60)) m[k] = [s(v[0], 60), Math.round(n0(v[1], 5000)), Math.round(n0(v[2], 300)), s(v[3], 40)]; });
    const days = arr(o.days, 14).map(d => [m[d[0]] ? d[0] : '', m[d[1]] ? d[1] : '']).filter(d => d[0] || d[1]); if (!days.length) return null;
    return { n: s(o.n, 60) || 'Meal plan', days, m, x: arr(o.x, 6).map(v => [s(v[0], 40), Math.round(n0(v[1], 200))]).filter(v => v[0] && v[1]), s: arr(o.s, 60).filter(v => id(v[0])).map(v => [v[0], s(v[1], 60), s(v[2], 40), n0(v[3], 1e5), s(v[4], 40), s(v[5], 120), v[6] ? 1 : 0]), t: arr(o.t, 14).map(v => v.slice(0, 6).map(q => s(q, 160))), c: arr(o.c, 30).map(v => [Math.round(n0(v[0], 600)), s(v[1], 200)]), r: arr(o.r, 20).map(v => [s(v[0], 60), s(v[1], 40), s(v[2], 500)]), p: s(o.p, 160), cook: null, have: {} };
  },
  left() { const p = this.get(), l = p.s.filter(x => !x[6] && !p.have[x[0]]); return { n: l.length, sum: Math.round(l.reduce((a, x) => a + x[3], 0)), all: p.s.filter(x => !x[6]).length }; }
};
const planSave = f => { f(Data.settings.plan); Data.saveSettings(); };
const wday = k => parseYmd(k).toLocaleDateString('en-GB', { weekday: 'long' }), WHEN = { b: 'Breakfast', l: 'Lunch' };
function planCard(k) {                             // sits on top of Protein, because a tap here moves that number
  const p = Plan.get(); if (!p) return ''; const i = Plan.at(k), now = k === TODAY(), e = recOf(k).e || {}, head = `<div class="ch"><h2>${i == null ? 'Meal plan' : now ? 'Meals today' : 'Meals'}</h2><button class="tx" data-a="plan">Open plan</button></div>`, L = Plan.left();
  if (i != null) {
    const row = (w, id) => { const m = p.m[id]; return m ? check('eat', w, e[w], esc(m[0]), `${WHEN[w]}, ${m[2]} g protein${m[3] ? `. ${esc(m[3])}` : ''}`) : ''; }, t = now && Plan.at(back(k, -1)) != null ? p.t[i + 1] : null;
    return `<div class="card pad">${head}${row('b', p.days[i][0])}${row('l', p.days[i][1])}${p.x.length ? `<div class="egs">${p.x.map((x, j) => `<button data-a="eat" data-k="x${j}" class="${e['x' + j] ? 'on' : ''}" aria-pressed="${!!e['x' + j]}">${esc(x[0])} <em>${x[1]} g</em></button>`).join('')}</div>` : ''}${t && t.length ? `<div class="ton"><i>${IC.moon}</i><p><b>Tonight, for tomorrow</b>${t.map(q => `<span>${esc(q)}</span>`).join('')}</p></div>` : ''}</div>`;
  }
  if (!now) return '';
  const to = p.cook ? Math.round((parseYmd(p.cook) - parseYmd(k)) / DAY) : null, buy = L.n ? `${L.n} of ${L.all} things still to buy, about ${few(L.sum)} EGP.` : 'Everything is bought.';
  if (p.cook === k) return `<div class="card pad">${head}<p class="sm0">You cook today, and eat from tomorrow. ${buy}</p><div class="act"><button class="go" data-a="plan" data-v="cook">Start cooking</button></div>${p.t[0] ? `<div class="ton"><i>${IC.moon}</i><p><b>When you’re done</b>${p.t[0].map(q => `<span>${esc(q)}</span>`).join('')}</p></div>` : ''}</div>`;
  if (to > 0) return `<div class="card pad">${head}<p class="mute sm0">You cook ${to === 1 ? 'tomorrow' : 'on ' + wday(p.cook)}. ${buy}</p>${L.n ? '<div class="act"><button class="go two" data-a="plan" data-v="shop">Shopping list</button></div>' : ''}</div>`;
  return `<div class="card pad">${head}<p class="mute sm0">${p.cook ? 'This round is finished. Pick the next cooking day and it starts again.' : `${esc(p.n)} is in. Pick the day you cook, and your meals show here from the day after.`}</p><div class="act"><button class="go two" data-a="plan">Pick the day</button></div></div>`;
}
SHEETS.plan = ({ v }) => {
  const p = Plan.get(); if (!p) return null; const L = Plan.left(), g = id => p.m[id] ? p.m[id][2] : 0; let h = '';
  if (v === 'week') {
    const t = TODAY(), days = [...Array(7)].map((_, i) => back(t, 1 - i)); if (p.cook && !days.includes(p.cook)) days.unshift(p.cook);
    h = `<h3>I cook on</h3><div class="egs cks">${days.map(k => `<button data-a="cook" data-d="${k}" class="${p.cook === k ? 'on' : ''}" aria-pressed="${p.cook === k}">${k === t ? 'Today' : dayOf(k).replace(/,? \w+$/, '')}</button>`).join('')}</div>${p.days.map(([b, l], i) => { const k = p.cook ? back(p.cook, -i - 1) : null, e = k ? recOf(k).e || {} : {}; return `<div class="pd${k === t ? ' now' : ''}"><div class="ch"><b>${k ? `${wday(k)}<small>${shortDay(k)}</small>` : `Day ${i + 1}`}</b><span>${g(b) + g(l)} g protein</span></div>${[['b', b], ['l', l]].filter(x => p.m[x[1]]).map(([w, id]) => `<p>${e[w] ? `<i>${IC.ok}</i>` : '<i></i>'}<span>${esc(p.m[id][0])}</span><em>${few(p.m[id][1])} cal</em></p>`).join('')}</div>`; }).join('')}<button class="plain" data-a="planrm">Take this plan out</button>`;
  } else if (v === 'shop') {
    let grp = ''; h = `<p class="buy"><b>${L.n ? `${few(L.sum)} EGP` : 'All bought'}</b><span>${L.n ? `${L.n} of ${L.all} still to buy. Tick what you have.` : 'Ready to cook.'}</span></p>${p.s.map(x => { const top = x[4] !== grp ? `<h3>${esc(grp = x[4])}</h3>` : ''; return top + `<div class="shp">${check('have', x[0], p.have[x[0]], esc(x[1]), esc([x[2], x[5]].filter(Boolean).join('. ')))}<em>${h1(x[3])}</em></div>`; }).join('')}<p class="mute sm">${esc(p.p)}${p.s.some(x => x[6]) ? ' Extras aren’t in the total.' : ''}</p>${Object.keys(p.have).length ? '<button class="plain" data-a="havenot">Clear the ticks</button>' : ''}`;
  } else h = `<h3>In order</h3>${p.c.map(([m, t], i) => `<div class="kv stpr"><b>${i && p.c[i - 1][0] === m ? '' : m ? m + ' min' : 'Start'}</b><span>${esc(t)}</span></div>`).join('')}<h3>What goes in each</h3>${p.r.map(r => `<div class="rcp"><b>${esc(r[0])}<small>${esc(r[1])}</small></b><p>${esc(r[2])}</p></div>`).join('')}`;
  return { cls: 'tall-p', h: `${hd(p.n)}${seg([['week', 'Week'], ['shop', 'Shopping'], ['cook', 'Cooking']], v, 'planv', 'What to show')}${h}` };
};
Object.assign(act, {
  eat(e) { withRings(() => { const k = bk(), i = Plan.at(k), p = Plan.get(); if (i == null) return; const r = recFor(k), w = e.k, g = w[0] === 'x' ? (p.x[+w.slice(1)] || [])[1] : (p.m[p.days[i][w === 'b' ? 0 : 1]] || [])[2]; r.e = Object.assign({}, r.e); if (r.e[w]) { r.p = Math.max(0, num(r.p) - num(r.e[w])); delete r.e[w]; } else { r.e[w] = num(g); r.p = Math.min(600, num(r.p) + num(g)); } if (!Object.keys(r.e).length) delete r.e; keepDay(); }); const x = document.querySelector(`.ck.on[data-a=eat][data-k="${e.k}"] i svg`); if (x) Fx.pop(x); },
  plan: e => openS('plan', { v: e.v || 'week' }), planv(e) { S.arg.v = e.v; render(); $('.panel').scrollTop = 0; },
  cook(e) { const again = Plan.get().cook && Plan.last() < TODAY() && e.d >= TODAY(); planSave(p => { p.cook = p.cook === e.d ? null : e.d; if (again) p.have = {}; }); render(); },
  have(e) { planSave(p => { if (p.have[e.k]) delete p.have[e.k]; else p.have[e.k] = true; }); render(); }, havenot() { planSave(p => { p.have = {}; }); render(); },
  planrm: () => ask('Take this plan out?', 'What you ate stays in your days. The link puts the plan back.', 'Take it out', () => { delete Data.settings.plan; Data.saveSettings(); S.sheet = null; render(); })
});
