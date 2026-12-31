// order.js: the workout in progress is yours to rearrange. The order of its exercises, and how many sets each one has.
// Logged sets, supersets and the set you are on stay with their exercise; only places change. Nothing here touches the saved workout.

// --- order ----------------------------------------------------------------------------------------------------------------
// A superset moves as one: [first, last] of the block an exercise belongs to. Inside its block an exercise can still change places.
const blockOf = (i, a = D.exercises) => { let s = i, e = i; const g = a[i] && a[i].ss; if (g) { while (s > 0 && a[s - 1].ss === g) s--; while (e < a.length - 1 && a[e + 1].ss === g) e++; } return [s, e]; };
// Where an added exercise goes: after the one you are on. If you haven't started that one, before it, so it still comes next.
const addAt = () => { if (!cur()) return D.exercises.length; const [s, e] = blockOf(D.active); return D.exercises.slice(s, e + 1).some(x => doneSets(x).length) ? e + 1 : s; };
function placed(a, i, d) {                         // the same list with exercise i one place earlier (-1) or later (1); null when it can't
  const [s, e] = blockOf(i, a), l = a.slice(); if (i + d >= s && i + d <= e) { [l[i], l[i + d]] = [l[i + d], l[i]]; return l; }
  const j = d < 0 ? s - 1 : e + 1; if (j < 0 || j >= a.length) return null; const [s2, e2] = blockOf(j, a), run = l.splice(s, e - s + 1); l.splice(d < 0 ? s2 : s + e2 - s2 + 1, 0, ...run); return l;
}
function reorder(l, x) {                           // l: the same exercises in their new order; x: the one that moved
  const c = cur(), tops = {}; document.querySelectorAll('.lnr').forEach(r => { tops[r.dataset.n] = r.getBoundingClientRect().top; });
  D.exercises = l; D.active = Math.max(0, l.indexOf(c)); save(); live.textContent = `${x.name}, now ${l.indexOf(x) + 1} of ${l.length}`;
  render(() => document.querySelectorAll('.lnr').forEach(r => { const was = tops[r.dataset.n], dy = was == null ? 0 : was - r.getBoundingClientRect().top; if (Math.abs(dy) > 1) Fx.move(r, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260 }); }));
}
IC.grip = svg('<path d="M5 9h14M5 15h14"/>');
SHEETS.list = () => {
  const l = D.exercises, m = l.findIndex(e => e.name === S.mv), many = l.length > 1;
  return `${hd(title(D))}${many ? `<p class="mute sm0">${m < 0 ? 'Drag the lines to change the order.' : `Moving ${esc(l[m].name)}`}</p>` : ''}<div id="ord">${l.map((e, i) => `<div class="lnr${i === D.active ? ' here' : ''}${i === m ? ' sel' : ''}" data-i="${i}" data-n="${esc(e.name)}"><button class="line" data-a="go" data-i="${i}"><b>${esc(e.name)}${e.ss && mates(e).length > 1 ? '<small>Superset</small>' : ''}</b><span class="${full(e) >= target(e) ? 'up' : ''}">${e.free ? plural(full(e), 'set') : `${full(e)} of ${target(e)}`}</span></button>${many ? `<button class="grip" data-a="mvsel" data-i="${i}" aria-pressed="${i === m}" aria-label="Move ${esc(e.name)}, ${i + 1} of ${l.length}">${IC.grip}</button>` : ''}</div>`).join('')}</div>
  ${m >= 0 ? `<div class="act"><button class="go two" data-a="mvx" data-d="-1"${off(!placed(l, m, -1), 'It can’t go higher.')} aria-label="Move up">Up</button><button class="go two" data-a="mvx" data-d="1"${off(!placed(l, m, 1), 'It can’t go lower.')} aria-label="Move down">Down</button><button class="go" data-a="mvsel" data-i="${m}">Done</button></div>` : `<div class="act"><button class="go two" data-a="add">Add exercise</button><button class="go two" data-a="finish">${D.editing ? 'Save changes' : 'Finish workout'}</button></div>${D.editing ? '' : '<button class="plain" data-a="cancelw">Cancel this workout</button>'}`}`;
};
// Dragging: the block under the finger follows it, the others make room, and the order changes when it is let go.
let drag = null, dragAt = 0;
function dragEnd(ok) {
  const g = drag; drag = null; if (!g) return; clearInterval(g.t); if (!g.on) return; dragAt = Date.now();
  g.rows.forEach(r => { r.el.style.transform = ''; r.el.classList.remove('dgr'); }); const p = $('.panel'); if (p) p.classList.remove('drg'); if (!ok || g.at === g.home || !D) return;
  const run = g.blocks[g.home], rest = g.blocks.filter((_, k) => k !== g.home); rest.splice(g.at, 0, run); const l = rest.flatMap(([s, e]) => D.exercises.slice(s, e + 1)), x = D.exercises[g.i]; S.mv = null; reorder(l, x);
}
function dragMove(y) {
  const g = drag, p = $('.panel'); if (!g || !p) return; if (y != null) g.y = y; const dy = g.y - g.y0 + p.scrollTop - g.top; if (!g.on) { if (Math.abs(dy) < 5) return; g.on = true; S.mv = null; p.classList.add('drg'); }
  const h = g.box[g.home], mid = h.y + h.h / 2 + dy; let at = 0; g.box.forEach((b, k) => { if (k !== g.home && mid > b.y + b.h / 2) at++; }); g.at = at;
  g.rows.forEach(r => { const me = r.b === g.home; r.el.classList.toggle('dgr', me); const k = r.b < g.home ? r.b : r.b - 1; r.el.style.transform = `translateY(${me ? dy : r.b < g.home && k >= at ? h.h : r.b > g.home && k < at ? -h.h : 0}px)`; });
}
document.addEventListener('pointerdown', ev => {
  const el = ev.target.closest && ev.target.closest('.grip'), p = $('.panel'); if (!el || !D || !p || (ev.button || 0) > 0 || drag) return; const i = +el.dataset.i, blocks = []; for (let k = 0; k < D.exercises.length;) { const b = blockOf(k); blocks.push(b); k = b[1] + 1; }
  const els = [...document.querySelectorAll('.lnr')], y0 = p.getBoundingClientRect().top - p.scrollTop, box = blocks.map(([s, e]) => { const a = els[s].getBoundingClientRect(), z = els[e].getBoundingClientRect(); return { y: a.top - y0, h: z.bottom - a.top }; });
  const home = blocks.findIndex(([s, e]) => i >= s && i <= e); drag = { id: ev.pointerId, i, y: ev.clientY, y0: ev.clientY, top: p.scrollTop, blocks, box, home, at: home, on: false, rows: els.map((x, k) => ({ el: x, b: blocks.findIndex(([s, e]) => k >= s && k <= e) })) };
  try { el.setPointerCapture(ev.pointerId); } catch (e) {}
  el.addEventListener('touchmove', t => { if (t.cancelable) t.preventDefault(); }, { passive: false });       // only on the handle, so the page itself scrolls as before
  drag.t = setInterval(() => { const g = drag, q = $('.panel'); if (!g || !g.on || !q) return; const r = q.getBoundingClientRect(), v = g.y < r.top + 56 ? -7 : g.y > r.bottom - 56 ? 7 : 0; if (v) { const was = q.scrollTop; q.scrollTop += v; if (q.scrollTop !== was) dragMove(); } }, 16);
});
document.addEventListener('pointermove', ev => { if (drag && ev.pointerId === drag.id) dragMove(ev.clientY); });
document.addEventListener('pointerup', ev => { if (drag && ev.pointerId === drag.id) dragEnd(true); });
document.addEventListener('pointercancel', ev => { if (drag && ev.pointerId === drag.id) dragEnd(false); });
document.addEventListener('keydown', ev => { const g = ev.target.closest && ev.target.closest('.grip'), d = { ArrowUp: -1, ArrowDown: 1 }[ev.key]; if (!g || !d || !D) return; ev.preventDefault(); const x = D.exercises[+g.dataset.i], l = placed(D.exercises, +g.dataset.i, d); if (!l) return; reorder(l, x); const b = document.querySelector(`.grip[data-i="${l.indexOf(x)}"]`); if (b) b.focus({ preventScroll: true }); });

// --- how many sets ----------------------------------------------------------------------------------------------------------
// Always under the sets: one more, or one less. Less takes the last set not logged yet; when all are logged, the last one, and that can be undone.
const setCount = ex => Math.max(target(ex), D.pad && ex === cur() && !D.pad.rest ? D.pad.i + 1 : 0);
const setsBar = ex => S.hold ? '' : `<div class="stn" role="group" aria-label="Number of sets"><button data-a="setless" aria-label="One set less">${IC.minus}</button><span>${plural(setCount(ex), 'set')}</span><button data-a="setmore" aria-label="One more set">${IC.plus}</button></div>`;
function moreSets() {
  const ex = cur(); if (!ex || S.hold) return; const n = setCount(ex); if (n >= 30) return; ex.maxSets = n + 1; delete ex.free; S.sheet = null; if (D.pad.rest) fill(); save(); live.textContent = plural(n + 1, 'set'); render();
}
function dropSet(i) {
  const ex = cur(); if (!ex || S.hold) return; const n = setCount(ex); if (i < 0 || i >= n) return; drop(); const old = ex.sets[i], in1 = isDone(old), was = JSON.stringify(D), z = lastSet(), last = in1 && z && z.i === i && D.exercises[z.k] === ex, p = D.pad;
  if (n < 2 && !in1) return ask(`Remove ${ex.name}?`, 'This is its last set, so the exercise goes too.', 'Remove it', () => act.dropex(), 'Keep it');
  S.sheet = null; if (i < ex.sets.length) ex.sets.splice(i, 1); ex.maxSets = Math.max(1, n - 1); delete ex.free;
  if (!p || p.rest || p.i === i) fill(); else if (p.i > i) p.i--;
  if (last) { const l = lastSet(); D.rest = null; D.lastLogAt = l ? +new Date(l.s.at) : null; }
  save(); if (in1) marked(was, `Set ${i + 1} removed: ${short(old)}`); else live.textContent = `Set ${i + 1} removed`; render();
}
function lessSets() { const ex = cur(); if (!ex) return; for (let i = setCount(ex) - 1; i >= 0; i--) if (!isDone(ex.sets[i])) return dropSet(i); dropSet(setCount(ex) - 1); }
Object.assign(act, {
  list() { S.mv = null; S.sheet = 'list'; render(); }, mvsel(e) { if (Date.now() - dragAt < 350) return; const n = D.exercises[+e.i].name; S.mv = S.mv === n ? null : n; render(); }, mvx(e) { const i = D.exercises.findIndex(x => x.name === S.mv), l = i < 0 ? null : placed(D.exercises, i, +e.d); if (l) reorder(l, D.exercises[i]); },
  setmore: () => moreSets(), setless: () => lessSets(), setdel: () => dropSet(D.pad.i), extra: () => moreSets()
});
