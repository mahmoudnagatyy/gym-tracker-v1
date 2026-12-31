// follow.js: one plan, two people. A person's workouts, exercises, order and number of sets show on their coach's side by themselves (link.js brings them),
// and the coach trains the same plan with their own weights. What the coach logs is theirs alone and stays on their phone.
// Home shows one plan, the coach's own. Training along is turned on, and off, from the client's page: then the client's plan is the coach's plan.
// Turning it on or off changes what home shows, never what was logged. docs/day-record.md has the shape.
const PDAY = '2000-01-02';                        // not a day: the place where the plan travels
const ownW = mine, FID = (c, w) => `F-${c}-${w}`;
const Follow = {
  // --- the person's side: the plan as it goes out. No weights in it.
  out() {
    const nm = Data.settings.names || {}, l = ownW().filter(t => t.exercises.length).slice(0, 20).map(t => { const g = {}; let k = 0; return { id: t.from || t.id, name: title(t), exercises: t.exercises.slice(0, 40).map(e => { const o = { name: e.name, muscle: muscleOf(e), sets: planned(e) }, was = Object.keys(nm).filter(a => a !== e.name && Data.nameNow(a) === e.name).slice(0, 5); if (e.ss && t.exercises.filter(x => x.ss === e.ss).length > 1) o.superset = g[e.ss] = g[e.ss] || 'abcdefghijklmnopqrstuvwxyz'[k++] || 'z'; if (was.length) o.was = was; return o; }) }; });
    if (!l.length) return null; const w = Data.settings.week, ids = new Set(l.map(t => t.id)), wk = w && Object.keys(w).length ? Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, ids.has(w[d]) || w[d] === 'cardio' ? w[d] : 'rest'])) : null; return Object.assign({ workouts: l, goal: goalOf('days') }, wk ? { week: wk } : {}, Data.settings.easy ? { easy: Data.settings.easy } : {});      // days a week, and the lighter week they planned, so a coach never reads it as a drop
  },
  clean(o) {
    if (!o || !Array.isArray(o.workouts)) return null; const s = Share.str, id = v => s(v, 60).replace(/[^\w-]/g, ''), seen = new Set();
    const l = o.workouts.slice(0, 20).map(t => ({ id: id(t && t.id), name: s(t && t.name, 60).trim(), exercises: (Array.isArray(t && t.exercises) ? t.exercises : []).slice(0, 40).map(e => { const x = { name: s(e && e.name, 80).trim(), muscle: s(e && e.muscle, 40), sets: Math.min(12, Math.max(1, Math.round(num(e && e.sets)) || 3)) }; if (e && e.superset) x.superset = s(e.superset, 4); if (e && Array.isArray(e.was)) x.was = e.was.slice(0, 5).map(a => s(a, 80)).filter(Boolean); return x; }).filter(e => e.name) })).filter(t => t.id && t.name && t.exercises.length && !seen.has(t.id) && seen.add(t.id));
    if (!l.length) return null; const w = o.week && typeof o.week === 'object' ? Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, id(o.week[d]) || 'rest'])) : null; return Object.assign({ workouts: l, goal: Math.min(7, Math.round(num(o.goal))) || 0 }, w ? { week: w } : {}, /^20\d\d-\d\d-\d\d$/.test(o.easy || '') ? { easy: o.easy } : {});
  },

  // --- the coach's side ---------------------------------------------------------------------------------------------------
  has: id => Share.has(id) && !!Share.clients[id].plan, all() { return Object.values(Share.clients).filter(c => c.plan); },
  get() { const f = Data.settings.follow; return f && this.has(f.id) ? Share.clients[f.id] : null; },                 // whose plan it is, on or off
  who() { const f = Data.settings.follow; return f && f.on ? this.get() : null; }, on() { return !!this.who(); },      // whose plan is on now
  name: c => (c.name || 'Your client').split(' ')[0], poss: c => `${Follow.name(c)}’s plan`,
  set(id, on) { Data.settings.follow = { id, on: !!on }; Data.saveSettings(); S.pick = null; },
  tpl: (c, t) => { const seen = new Set(); return { id: FID(c.id, t.id), src: t.id, label: t.name, day: t.name, family: 'Follow', follow: c.id, exercises: t.exercises.map(e => { const name = Data.nameNow(e.name), m = metaOf(name) || {}, own = Data.muscle(name); return Object.assign({ name, primary: own !== 'Other' ? own : e.muscle || 'Other', secondary: m.secondary || 'General', sets: e.sets, maxSets: e.sets, reps: '8-12' }, e.superset ? { ss: e.superset } : {}, e.was ? { was: e.was } : {}); }).filter(e => !seen.has(norm(e.name)) && seen.add(norm(e.name))) }; },
  list(c) { return c.plan.workouts.map(t => this.tpl(c, t)); },
  find(id) { const m = /^F-(p[a-z0-9]+)-(.+)$/.exec(id || ''), c = m && this.has(m[1]) && Share.clients[m[1]], t = c && c.plan.workouts.find(x => x.id === m[2]); return t ? this.tpl(c, t) : null; },
  is: id => /^F-p/.test(id || ''),
  // The last workout of theirs that is one of the plan's: { date, i }
  last(c) { const n = c.plan.workouts.map(t => norm(t.name)); for (const k of Object.keys(c.days).sort().reverse().slice(0, 40)) for (const w of [...c.days[k].workouts].reverse()) { const i = n.indexOf(norm(title({ label: w.name }))); if (i >= 0) return { date: k, i }; } return null; },
  // They train together: the one the client did today is the coach's for today; after that, the next in the plan.
  today() { const c = this.who(), l = this.list(c), at = s => l.findIndex(t => t.id === s.type), s = Data.byDate(true).find(x => at(x) >= 0), h = this.last(c); if (h && (!s || h.date > s.date)) return l[h.date === TODAY() ? h.i : (h.i + 1) % l.length]; return s ? l[(at(s) + 1) % l.length] : l[0]; },
  // A new version arrived. A workout in progress holds its own copy, so nothing moves under the coach's hands.
  got(c, plan) {
    const was = c.plan; if (plan && plan.easy) c.easy = [...new Set((c.easy || []).concat(plan.easy))].sort().slice(-8); if (plan) c.plan = plan; else delete c.plan; if (!plan) { delete c.pnew; return; } if (!was) return;
    const d = this.diff(was, plan); if (d.length) { c.pnew = { at: Date.now(), l: d }; Log.as(c.name || 'Client', () => Log.add({ g: 'coach', h: `Changed the plan: ${d.map(x => x.n).join(', ')}` })); }
  },
  diff(a, b) {
    const A = Object.fromEntries(a.workouts.map(t => [t.id, t])), out = []; b.workouts.forEach(t => {
      const o = A[t.id]; delete A[t.id]; if (!o) return out.push({ n: t.name, t: 'New workout' }); if (JSON.stringify(o) === JSON.stringify(t)) return; const l = [], had = Object.fromEntries(o.exercises.map(e => [e.name, e])), now = new Set(t.exercises.map(e => e.name)), left = o.exercises.filter(e => !now.has(e.name) && !t.exercises.some(x => (x.was || []).includes(e.name)));
      t.exercises.forEach(e => { const p = had[e.name] || o.exercises.find(x => (e.was || []).includes(x.name)); if (!p) l.push(`${e.name} is in`); else { if (p.name !== e.name) l.push(`${p.name} is called ${e.name}`); if (p.sets !== e.sets) l.push(`${e.name} has ${plural(e.sets, 'set')}`); else if (p.t !== e.t) l.push(`${e.name} has a new target`); } }); left.forEach(e => l.push(`${e.name} is out`)); if (o.name !== t.name) l.unshift(`it was ${o.name}`);
      out.push({ n: t.name, t: l.slice(0, 4).join(', ') + (l.length > 4 ? ` and ${l.length - 4} more` : '') || 'The order or the supersets changed' });
    }); Object.values(A).forEach(t => out.push({ n: t.name, t: 'Not in the plan any more' })); return out.slice(0, 12);
  },
  // --- home ------------------------------------------------------------------------------------------------------------------
  // One quiet line, low on the page. What changed is behind it, not on top of the coach's day.
  line() {
    const c = this.who(); if (!c || D) return ''; const x = Live.of(c.id), l = !x || x.ended ? 'They share nothing new now' : c.pnew ? `Changed ${ago(ymd(new Date(c.pnew.at)))}: ${list(c.pnew.l.slice(0, 3).map(q => q.n))}` : 'Exercises and sets, with your own weights';
    return `<div class="card ls gapt">${cell(`Follows ${esc(this.poss(c))}`, esc(l), `data-a="cplan" data-id="${c.id}"`)}</div>`;
  },
  // On the client's own page: their plan, and training it with them.
  cells(c) { if (!c.plan) return ''; const on = this.on() && this.who().id === c.id; return `<h3>What they train now</h3><div class="card ls">${cell(`${plural(c.plan.workouts.length, 'workout')}`, esc(c.plan.workouts.map(t => t.name).join(', ')), `data-a="cplan" data-id="${c.id}"`)}${check('fwt', c.id, on, 'Train this plan with them', on ? 'Your home shows it, with your own weights' : 'Your home shows your own plan now')}</div>`; }
};
mine = () => { const c = Follow.who(); return c ? Follow.list(c) : ownW(); };
{ const w = Data.workout, l = Data.last, oc = Data.ownCopy; Data.workout = function (id) { return Follow.is(id) ? Follow.find(id) : w.call(this, id); };
  Data.ownCopy = function (id) { return Follow.is(id) ? null : oc.call(this, id); };                               // a client's plan is never changed from here
  // An exercise the client renamed: the coach's own numbers under the old name still count.
  Data.last = function (name, tpl, before) { const r = l.call(this, name, tpl, before); if (r && r.date || !tpl || !tpl.follow) return r; const e = tpl.exercises.find(x => x.name === name); for (const a of (e && e.was) || []) { const q = l.call(this, a, null, before); if (q && q.date) return q; } return r; }; }
{ const t2 = today, g = Week.get; today = () => Follow.on() && !Week.get() ? Follow.today() : t2(); Week.get = function () { const c = Follow.who(); if (!c) return g.call(this); return c.plan.week ? Object.fromEntries(Object.entries(c.plan.week).map(([d, v]) => [d, v === 'rest' || v === 'cardio' ? v : FID(c.id, v)])) : null; }; }
const planRow = e => `<div class="kv"><span class="t1">${esc(e.name)}</span><em>${plural(planned(e), 'set')}</em></div>`;
const planText = t => { const o = [], seen = new Set(); t.exercises.forEach(e => { if (seen.has(e)) return; const g = e.ss ? t.exercises.filter(x => x.ss === e.ss) : [e]; g.forEach(x => seen.add(x)); o.push(g.length > 1 ? `<div class="fss"><p>Superset</p>${g.map(planRow).join('')}</div>` : planRow(e)); }); return o.join(''); };
SHEETS.cplan = ({ id }) => {
  const c = Follow.has(id) ? Share.clients[id] : null; if (!c) return null; const on = Follow.on() && Follow.who().id === id;
  return { cls: 'tall-p', h: `${hd(Follow.poss(c))}<p class="mute sm0">${on ? 'You train it with your own weights. It changes when they change it, never in the middle of your workout.' : 'Their workouts, exercises and sets. No weights in it.'}</p>${c.pnew ? `<div class="card pad fnw"><div class="ch"><b>Changed ${ago(ymd(new Date(c.pnew.at)))}</b><button class="tx" data-a="fwok" data-id="${id}">Got it</button></div>${c.pnew.l.slice(0, 6).map(q => `<p><b>${esc(q.n)}</b> ${esc(q.t)}</p>`).join('')}${c.pnew.l.length > 6 ? `<p>and ${c.pnew.l.length - 6} more</p>` : ''}</div>` : ''}${Follow.list(c).map(t => `<section class="exb"><div class="fwh"><h3>${esc(t.day)}</h3><button class="tx" data-a="fwcopy" data-id="${esc(t.id)}">Copy to my plan</button></div>${planText(t)}</section>`).join('')}<button class="go${on ? ' two' : ''}" data-a="fwon" data-id="${id}" data-v="${on ? '' : '1'}">${on ? 'Go back to my own plan' : 'Train this plan with them'}</button><p class="mute sm">${on ? 'Your own workouts are kept, and so is all you logged.' : 'It takes the place of your own plan on Train. Your own workouts are kept, and so is all you logged.'}</p>` };
};
{ const w0 = SHEETS.workouts; SHEETS.workouts = a => { const c = Follow.who(); return c ? SHEETS.cplan({ id: c.id }) : w0(a); }; const p0 = SHEETS.wkplan; SHEETS.wkplan = a => { const q = p0(a); if (Follow.on()) q.h = q.h.replace(/<button class="plain" data-a="wkoff">.*?<\/button>/, '').replace(/data-a="wday"/g, 'data-a="fwday"'); return q; }; }
Object.assign(act, {
  fwon(e) { const c = Follow.has(e.id) ? Share.clients[e.id] : null, on = e.v === '1'; if (!c) return; if (D && !D.editing) return toast('Finish the workout in progress first'); const was = Follow.on() && Follow.who().id === e.id; Follow.set(e.id, on); if (was !== on) Log.add({ g: 'coach', h: on ? `Training ${Follow.name(c)}’s plan` : 'Back to my own plan' }); S.sheet = null; S.arg = null; S.back = null; render(); toast(on ? `Train shows ${Follow.poss(c)} now` : 'Train shows your own plan now'); }, fwt(e) { act.fwon({ id: e.k, v: Follow.on() && Follow.who().id === e.k ? '' : '1' }); },
  fwok(e) { const c = Share.clients[e.id]; if (c) { delete c.pnew; Share.saveClients(); } render(); }, fwday() { toast(`This is ${Follow.name(Follow.who())}’s week. It follows theirs.`); }, cplan: e => openS('cplan', { id: e.id }),
  fwcopy(e) { const t = Follow.find(e.id); if (!t) return; const same = ownW().find(x => norm(title(x)) === norm(t.day)), day = same ? `${t.day} 2` : t.day; Data.customs.push({ id: cid(), label: 'Custom • ' + day, day, family: 'Custom', exercises: t.exercises.map(x => { const q = Object.assign({}, x); delete q.was; return q; }) }); Data.saveCustoms(); toast(`${day} is in your own plan`); }
});
