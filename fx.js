// fx.js: motion that answers a tap. Three rules:
//   1. The screen is already in its final state before anything moves, so the next tap always works.
//   2. Everything that flies lives in #fx, which takes no taps.
//   3. "Reduce motion" on the phone switches all of it off.
const Fx = (() => {
  const layer = () => document.getElementById('fx');
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const OUT = 'cubic-bezier(.16,.9,.24,1)', SPRING = 'cubic-bezier(.2,1.5,.4,1)';
  function move(el, frames, o) { if (!el || !el.animate || calm()) return null; return el.animate(frames, Object.assign({ duration: 280, easing: OUT, fill: 'backwards' }, o)); }
  function put(cls, x, y, html) { const e = document.createElement('div'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = html || ''; layer().appendChild(e); return e; }
  function fly(e, frames, o) { const a = move(e, frames, Object.assign({ fill: 'both' }, o)); if (!a) { e.remove(); return; } a.onfinish = a.oncancel = () => e.remove(); }
  const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const on = () => !!document.body.animate && !calm();
  return {
    on, move,
    // A number changes like a counter wheel: the old one leaves, the new one arrives from the side it is heading to.
    roll(b, old, dir) {
      if (!on() || !b || old == null || old === b.textContent) return; const box = b.parentNode;
      box.querySelectorAll('.ghost').forEach(x => x.remove()); b.getAnimations && b.getAnimations().forEach(a => a.cancel());
      const g = b.cloneNode(false); g.textContent = old; g.className = 'ghost'; g.style.left = b.offsetLeft + b.offsetWidth / 2 + 'px'; g.style.top = b.offsetTop + 'px'; g.style.fontSize = b.style.fontSize; box.appendChild(g);
      const h = 58 * (dir < 0 ? -1 : 1), a = g.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: `translate(-50%,${-h}px)`, opacity: 0 }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => g.remove();
      move(b, [{ transform: `translateY(${h}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: SPRING });
    },
    // The list flows: the set you logged shrinks to its row while the next one grows into place, from wherever each one was.
    flow(box, tops) {
      if (!on() || !box) return;
      box.querySelectorAll('[data-key]').forEach(e => { const was = tops[e.dataset.key]; if (was == null) return void move(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); const d = was - e.getBoundingClientRect().top; if (Math.abs(d) > 1) move(e, [{ transform: `translateY(${Math.round(d)}px)` }, { transform: 'none' }], { duration: 340 }); });
    },
    // Home, logging and the finish are one place: the big button stays where the thumb is, the rest of the screen moves around it.
    page(el, dir, tabs) {
      if (!el) return; let i = 0; const go = e => move(e, [{ transform: `translate${tabs ? 'X' : 'Y'}(${30 * dir}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: Math.min(i++, 7) * 30 });
      [...el.children].forEach(c => { if (c.classList.contains('scroll') || c.classList.contains('sets')) [...c.children].forEach(go); else if (!c.classList.contains('foot') && !c.classList.contains('nav')) go(c); });
      el.querySelectorAll('.lad s').forEach((b, k) => move(b, [{ transform: 'scaleY(.1)' }, { transform: 'none' }], { duration: 420, delay: 120 + Math.min(k, 24) * 12 }));
    },
    // Bars stand up one after another, the ones that beat last time jump a little higher.
    grow(bars) { bars.forEach((b, i) => move(b, b.classList.contains('u') ? [{ transform: 'scaleY(.05)' }, { transform: 'scaleY(1.14)', offset: .6 }, { transform: 'none' }] : [{ transform: 'scaleY(.05)' }, { transform: 'none' }], { duration: 460, delay: Math.min(i, 30) * 16 })); },
    settle(row) {
      if (!row) return; const r = row.querySelector('.res'); if (r && r.textContent) move(r, [{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 160 });
      move(row.querySelector('.what'), [{ opacity: .2, transform: 'scale(1.25)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
      const c = row.querySelector('.no path'); if (c && on()) { c.style.strokeDasharray = 24; move(c, [{ strokeDashoffset: 24 }, { strokeDashoffset: 0 }], { duration: 260, delay: 120, easing: 'ease-out' }).onfinish = () => { c.style.strokeDasharray = ''; }; }
    },
    // Better than last time: the loudest moment on the screen, and still under a second.
    win(at, text, to) {
      if (!on()) return;
      fly(put('glow', 0, 0), [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 850, easing: 'ease-out' });
      [0, 110].forEach(d => fly(put('ring', at.x, at.y), [{ transform: 'translate(-50%,-50%) scale(.15)', opacity: .95 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 720, delay: d }));
      for (let i = 0; i < 18; i++) { const a = i / 18 * 360 + (i % 2) * 6, r = i % 3 === 0 ? 150 : i % 3 === 1 ? 118 : 92; fly(put('spark', at.x, at.y), [{ transform: `translate(-50%,-50%) rotate(${a}deg) translateY(-34px) scaleY(.3)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(-50%,-50%) rotate(${a}deg) translateY(${-r}px) scaleY(1)`, opacity: 0 }], { duration: 640, delay: 60 }); }
      const t = put('boom', 0, 0, text), f = (x, y, s) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`;
      fly(t, [{ transform: f(at.x, at.y + 20, .4), opacity: 0 }, { transform: f(at.x, at.y, 1.12), opacity: 1, offset: .24 }, { transform: f(at.x, at.y, 1), opacity: 1, offset: .68 }, { transform: to ? f(to.x, to.y, .32) : f(at.x, at.y - 26, .9), opacity: 0 }], { duration: 950, easing: 'ease-out' });
    },
    // The next exercise comes in from the side it sits on.
    turn(root, dir) {
      const x = 46 * dir; move(root.querySelector('.nm'), [{ transform: `translateX(${x}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320 });
      root.querySelectorAll('.sets [data-key]').forEach((r, i) => move(r, [{ transform: `translateX(${x * 1.4}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 30 + Math.min(i, 6) * 30 }));
    },
    // The exercise changed in place: the old name drops out, the new one drops in.
    change(root) {
      move(root.querySelector('.nm'), [{ transform: 'translateY(-22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: SPRING });
      root.querySelectorAll('.sets [data-key]').forEach((r, i) => move(r, [{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 40 + Math.min(i, 6) * 35 }));
    },
    pump(img) { move(img, [{ transform: 'none' }, { transform: 'scale(1.05)', offset: .35 }, { transform: 'none' }], { duration: 420 }); },
    pop(el, d) { move(el, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: SPRING, delay: d || 0 }); },
    rise(el, y, d) { move(el, [{ transform: `translateY(${y || 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: d || 0 }); },
    nudge(el) { move(el, [{ transform: 'none' }, { transform: 'scale(1.045)', offset: .5 }, { transform: 'none' }], { duration: 420, iterations: 2 }); },
    // A total counts up to where it already is.
    count(el, to, ms) {
      if (!el || !on() || !to) return; const t0 = performance.now(), full = el.textContent; let n = 0;
      const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); if (!el.isConnected) return; if (k >= 1 || ++n > 400) { el.textContent = full; return; } el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-GB'); requestAnimationFrame(f); }; requestAnimationFrame(f);
    },
    mid
  };
})();
