// boot.js: load what is saved, come back to where the person was, then draw.
// An app kept open for days never loads the page again by itself. Coming back to it, it asks which version is out there, and starts again with the new one,
// but only when nothing is under way: no workout, no open sheet, no typing. Once per version, so a slow network can't make it go round.
const Fresh = {
  mine: (/[?&]v=(\w+)/.exec(([...document.scripts].find(s => /boot\.js/.test(s.src)) || {}).src || '') || [])[1] || '', at: Date.now(), out: '',
  idle: () => !D && !S.sheet && !/^(log|done|join)$/.test(S.view) && !Voice.rec && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || ''),
  async look() { this.at = Date.now(); try { const r = await fetch(location.pathname, { cache: 'no-store', credentials: 'omit' }); if (!r.ok) return ''; const v = (/boot\.js\?v=(\w+)/.exec(await r.text()) || [])[1] || ''; this.out = v && v !== this.mine ? v : ''; return this.out; } catch (e) { return ''; } },
  turn(text) { const k = NS('axis_fresh'); try { if (sessionStorage.getItem(k) === this.out) return false; sessionStorage.setItem(k, this.out); if (text) sessionStorage.setItem(k + '_in', text); } catch (e) { return false; } location.reload(); return true; },
  async back() { if (!this.mine || document.hidden || Date.now() - this.at < 6e4 && !this.out) return; if ((this.out || await this.look()) && this.idle()) this.turn(); },
  async go(text) { return !!(this.mine && !D && (this.out || await this.look()) && this.turn(text)); },         // what was pasted may need the newer version: it is opened again there
  took() { const k = NS('axis_fresh_in'); try { const t = sessionStorage.getItem(k); sessionStorage.removeItem(k); return t; } catch (e) { return null; } }
};
Vault.begin(); Data.load(); Two.boot(); Share.load(); setPal();
const openDraft = () => { const d = Store.get(DRAFT, null); if (!d || !Array.isArray(d.exercises) || !d.startMs) return false; D = d; D.active = Math.min(Math.max(0, num(D.active)), Math.max(0, D.exercises.length - 1)); if (D.exercises.length && (!D.pad || !Array.isArray(D.pad.steps) || !D.pad.steps.length)) fill(); return true; };
// Closed or reloaded in the middle of a workout: the same set is on the screen again. After a long break, home offers to continue.
if (openDraft()) { S.view = Date.now() - num(D.savedAt || D.startMs) < 3 * 36e5 ? 'log' : 'home'; if (S.view === 'log') awake(true); }
Log.begin(); Vault.ready();
Vault.onstate = () => { const k = $('#kept'); if (k) k.textContent = kept(); };
Vault.onapply = put => Log.quiet(() => { const mineNow = D && Date.now() - num(D.savedAt) < 6e5, had = !!D; Data.load(); Two.boot(); Share.load(); setPal(); if (!mineNow && ('k_' + DRAFT) in put) { D = null; if (openDraft() && !had && S.view === 'home' && Date.now() - num(D.savedAt) < 3 * 36e5) S.view = 'log'; } if (!S.sheet && !$('.log.kb') && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) render(); });
if (S.view === 'home') Join.boot(); Extra.line(); render(); setInterval(tick, 250);
Media.load().then(() => { if (Media.list.length && !S.sheet && !$('.log.kb')) render(); });
const incoming = () => { if (!/^#in=/.test(location.hash)) return; const h = location.hash; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} receive(h); };
Cloud.pull(); Live.wake(); Join.wake(); Extra.look(); incoming(); window.addEventListener('hashchange', incoming); { const t = Fresh.took(); if (t) receive(t); }
document.addEventListener('visibilitychange', () => Fresh.back()); window.addEventListener('pageshow', e => { if (e.persisted) Fresh.back(); });
try { if (navigator.storage && navigator.storage.persist && Store.get(DRAFT, null)) navigator.storage.persist().catch(() => {}); } catch (e) {}
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage({ palette: S.pal })).catch(() => {});
