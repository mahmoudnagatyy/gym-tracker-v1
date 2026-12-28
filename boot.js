// boot.js: load what is saved, come back to where the person was, then draw.
Vault.begin(); Data.load(); Two.boot(); Share.load(); setPal();
const openDraft = () => { const d = Store.get(DRAFT, null); if (!d || !Array.isArray(d.exercises) || !d.startMs) return false; D = d; D.active = Math.min(Math.max(0, num(D.active)), Math.max(0, D.exercises.length - 1)); if (D.exercises.length && (!D.pad || !Array.isArray(D.pad.steps) || !D.pad.steps.length)) fill(); return true; };
// Closed or reloaded in the middle of a workout: the same set is on the screen again. After a long break, home offers to continue.
if (openDraft()) { S.view = Date.now() - num(D.savedAt || D.startMs) < 3 * 36e5 ? 'log' : 'home'; if (S.view === 'log') awake(true); }
Log.begin(); Vault.ready();
Vault.onstate = () => { const k = $('#kept'); if (k) k.textContent = kept(); };
Vault.onapply = put => Log.quiet(() => { const mineNow = D && Date.now() - num(D.savedAt) < 6e5, had = !!D; Data.load(); Two.boot(); Share.load(); setPal(); if (!mineNow && ('k_' + DRAFT) in put) { D = null; if (openDraft() && !had && S.view === 'home' && Date.now() - num(D.savedAt) < 3 * 36e5) S.view = 'log'; } if (!S.sheet && !$('.log.kb') && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) render(); });
render(); setInterval(tick, 250);
Media.load().then(() => { if (Media.list.length && !S.sheet && !$('.log.kb')) render(); });
const incoming = () => { if (!/^#in=/.test(location.hash)) return; const h = location.hash; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} receive(h); };
Cloud.pull(); Live.wake(); incoming(); window.addEventListener('hashchange', incoming);
try { if (navigator.storage && navigator.storage.persist && Store.get(DRAFT, null)) navigator.storage.persist().catch(() => {}); } catch (e) {}
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active && r.active.postMessage({ palette: S.pal })).catch(() => {});
