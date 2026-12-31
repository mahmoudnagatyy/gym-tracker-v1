// undo.js: taking things away again. A drop, a hold or a mark on a set; a whole workout started by mistake; a finished one that shouldn't be there.
// Whatever is taken away here shows a line with Undo, and comes back exactly as it was.

// --- a part or a mark of the set you are on ------------------------------------------------------------------------------
const partName = (p, k) => k ? p.steps[k].sec != null ? 'Hold' : 'Drop' : 'First part';
const marked = (was, msg) => { S.last = { was, now: Log.hash(JSON.stringify(D.exercises)) }; S.said = Object.assign({ msg, text: '', at: Date.now() }, S.last); live.textContent = msg; };
// What is already saved of this set follows what is on the card.
function resave() {
  const ex = cur(), p = D.pad, now = Date.now(); if (p.edit) { if (valid(p.steps[0])) put(ex, p.i, p.steps, p.rpe, true, now); return; }
  const got = p.steps.filter(x => x.d), left = p.steps.filter(x => !x.d); if (got.length) { const s = put(ex, p.i, got, p.rpe, false, now, left); if (left.length) s.open = left.map(x => Object.assign(step(x), x.x ? { x: true } : {})); else delete s.open; } else if (ex.sets[p.i]) ex.sets[p.i] = { w: 0, r: 0, rpe: null };
}
function partGone(k, how) {
  const p = D.pad, ex = cur(); if (!p || p.steps.length < 2 || !p.steps[k] || S.hold) return; drop(); const was = JSON.stringify(D), x = p.steps[k], name = partName(p, k), msg = `${name} off: ${short(x)}`; S.sheet = null;
  p.steps.splice(k, 1); if (p.k > k || p.k >= p.steps.length) p.k = Math.max(0, p.k - 1); const left = p.steps.filter(q => !q.d);
  if (!p.edit && p.steps.some(q => q.d) && !left.some(q => !q.x)) { const i = p.i, now = Date.now(); put(ex, i, p.steps.filter(q => q.d), p.rpe, false, now); delete ex.sets[i].open; marked(was, msg); if (how) return true; return after(ex, [i], false, now); }      // that was the last thing left of this set
  resave(); if (!p.edit) p.k = Math.max(0, nextPart(p, p.k)); save(); marked(was, msg); if (!how) render(); return true;
}
const OFFS = { slow: 'Slow', side: 'One side', sec: 'In seconds' };
function markOff(f, how) {
  const p = D.pad, st = p && p.steps[p.k]; if (!st || S.hold) return; if (f === 'part') return partGone(p.k); drop(); const was = JSON.stringify(D); S.sheet = null;
  if (f === 'sec') { delete st.sec; const l = stepsOf(prevOf(cur()).sets[p.i] || {})[p.k]; st.r = num(st.r) || (l && num(l.r)) || 10; } else delete st[f];
  if (st.d || p.edit) resave(); save(); marked(was, `${OFFS[f]} is off`); if (!how) render(); return true;
}
// On the card: what this part is, each with its own way off.
const chips = (p, st) => { const c = [p.k ? ['part', partName(p, p.k)] : st.sec != null ? ['sec', OFFS.sec] : 0, st.slow && ['slow', OFFS.slow], st.side === 'one' && ['side', OFFS.side]].filter(Boolean); return c.length && !S.hold ? `<div class="mks">${c.map(([f, t]) => `<button data-a="markoff" data-f="${f}" aria-label="Remove: ${t}">${t}${IC.x}</button>`).join('')}</div>` : ''; };
const partX = (p, k) => k && !S.hold ? `<button class="rx" data-a="partdel" data-k="${k}" aria-label="Remove ${partName(p, k).toLowerCase()}, part ${k + 1}">${IC.x}</button>` : '';

// --- a workout that shouldn't have started ---------------------------------------------------------------------------------
// Nothing of a workout is counted until it is finished, so cancelling only has to put back the one thing that can change on the way:
// the saved workout itself, when an exercise was swapped "from now on". D.pre holds it as it was, null when there was no copy of it yet.
const keepPre = d => { if (d && !d.editing && !d.pre) { const t = Data.customs.find(x => x.id === d.type); d.pre = { type: d.type, tpl: t ? clone(t) : null }; } };
const putTpl = (id, t) => { const i = Data.customs.findIndex(x => x.id === id); if (t) { if (i >= 0) Data.customs[i] = clone(t); else Data.customs.push(clone(t)); } else if (i >= 0) Data.customs.splice(i, 1); Data.saveCustoms(); };
let gone = null;                                   // the last thing taken away, while the app is open: { msg, sub, at, back }
const goneBar = () => gone && (!D || gone.on) && Date.now() - gone.at < (gone.for || 6e5) ? `<div class="hrd" role="status"><p><b>${esc(gone.msg)}</b><span>${esc(gone.sub)}</span></p><button data-a="goneback">Undo</button></div>` : '';
function cancelNow() {
  const d = D, n = logged(); drop(); if (d.pre) { const now = Data.customs.find(x => x.id === d.type); d.post = now ? clone(now) : null; Log.quiet(() => putTpl(d.type, d.pre.tpl)); }
  const t = clone(d); D = null; S.hold = null; S.sheet = null; S.back = null; S.said = null; S.last = null; S.view = 'home'; S.pick = t.pre ? t.pre.type : t.type; awake(false); save(); gone = { msg: `${title(t)} cancelled`, sub: n ? `${plural(n, 'logged set')} went with it` : 'Nothing was logged', at: Date.now(), back: () => uncancel(t) }; live.textContent = gone.msg; render(); const s = $('.scroll'); if (s) s.scrollTop = 0;
}
function uncancel(t) {                             // the workout goes on where it stopped
  if (D) return false; const d = clone(t); if (d.pre) { if (d.post) Log.quiet(() => putTpl(d.type, d.post)); delete d.post; } d.rest = null; D = d; Log.quiet(() => save()); gone = null; S.view = 'log'; S.sheet = null; awake(true); render(); return true;
}

// --- a finished workout ---------------------------------------------------------------------------------------------------------
// Data.finish keeps what the records were before it (pb) and what it added to the saved workout (added), so deleting it leaves neither behind.
function deleteNow(id) {
  const s = Data.sessions.find(x => x.id === id); if (!s) return; const b = clone(s), back = Data.remove(id), done = S.view === 'done'; S.sheet = null; S.back = null; if (done) { S.view = 'home'; S.end = null; S.pick = null; }
  gone = { msg: `${title({ label: Data.labelOf(b) })} deleted`, sub: `${dayOf(b.date)}, ${plural(num(b.totalSets), 'set')}`, at: Date.now(), back: () => { if (Data.sessions.some(x => x.id === b.id)) return false; back(); gone = null; Log.add({ g: 'work', h: `Put back ${title({ label: Data.labelOf(b) })}, ${dayOf(b.date)}` }); return true; } }; render();
}
Object.assign(act, {
  partdel: e => partGone(+e.k), markoff: e => markOff(e.f), stepdel: () => partGone(D.pad.k),
  ssoff() { const ex = cur(), g = mates(ex), was = JSON.stringify(D); S.sheet = null; if (g.length < 3) g.forEach(x => { x.ss = null; }); else ex.ss = null; save(); marked(was, 'Superset is off'); render(); },
  cancelw() { drop(); if (S.hold) S.hold = null; const n = logged(); if (!n) return cancelNow(); ask('Cancel this workout?', `${plural(n, 'logged set')} go${n === 1 ? 'es' : ''} with it. Nothing stays in your history or records.`, 'Cancel it', cancelNow, 'Keep training'); },
  goneback() { const g = gone; if (g && g.back()) { render(); toast('Put back'); } else { const was = !!gone; gone = null; render(); if (was) toast('It changed since, so nothing was taken out'); } }
});
