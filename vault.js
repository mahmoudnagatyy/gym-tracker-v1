// vault.js: the second copy. Every change is on this phone first, at once. When the app runs inside Claude, the same
// data is also kept in the page's own private store (data/users/<you>), so closing it or clearing the browser loses nothing.
// One document per workout and per setting, each with the time it changed; the newer one wins, a deleted one leaves a marker.
const Vault = {
  state: 'off', col: null, led: {}, timer: 0, busy: null, dirty: false, LED: 'kinetic_axis_vault',
  KEYS: ['kinetic_custom_templates', 'kinetic_pr_records', 'kinetic_supps', 'kinetic_axis_settings', 'kinetic_axis_profile', 'kinetic_axis_coach_notes', 'kinetic_axis_draft', 'kinetic_vitD_last'],
  watched(k) { return this.KEYS.includes(k) || k === 'kinetic_sessions' || k === 'kinetic_axis_clients'; },
  safe: id => String(id).replace(/[^A-Za-z0-9_.~:@+-]/g, '_').slice(0, 150),
  hash(s) { let h = 5381, g = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = (h * 33) ^ c; g = (g * 31) ^ c; } return s.length + '.' + (h >>> 0).toString(36) + (g >>> 0).toString(36); },
  raw(k) { try { const v = localStorage.getItem(NS(k)); if (v != null) return v; } catch (e) {} return k in Store.mem ? JSON.stringify(Store.mem[k]) : null; },
  read(k) { const v = this.raw(k); if (v == null) return null; if (k === 'kinetic_vitD_last') return v; try { return JSON.parse(v); } catch (e) { return null; } },
  // What this phone holds now, as documents: { id: value }.
  docs() {
    const o = {}; this.KEYS.forEach(k => { const v = this.read(k); if (v != null) o['k_' + k] = v; });
    (this.read('kinetic_sessions') || []).forEach(s => { if (s && s.id) o['s_' + this.safe(s.id)] = s; });
    Object.values(this.read('kinetic_axis_clients') || {}).forEach(c => { if (!c || !c.id) return; const h = Object.assign({}, c); delete h.days; o['c_' + c.id] = h; const m = {}; Object.keys(c.days || {}).forEach(d => { (m[d.slice(0, 7)] = m[d.slice(0, 7)] || {})[d] = c.days[d]; }); Object.keys(m).forEach(k => { o[`d_${c.id}_${k}`] = m[k]; }); });
    return o;
  },
  // Call before the app writes anything: what was already here is older than anything saved on purpose, and what the app makes up itself is older still.
  begin() {
    this.had = {}; this.KEYS.concat('kinetic_sessions', 'kinetic_axis_clients').forEach(k => { try { this.had[k] = localStorage.getItem(NS(k)) != null; } catch (e) { this.had[k] = false; } });
    let l = null; try { l = JSON.parse(localStorage.getItem(NS(this.LED))); } catch (e) {} this.led = l && typeof l === 'object' ? l : null; this.fresh = !this.led;
  },
  ready() {                                        // after the first load
    const d = this.docs(), old = this.led; if (this.fresh) { this.led = {}; Object.keys(d).forEach(id => { const key = id[0] === 'k' ? id.slice(2) : id[0] === 's' ? 'kinetic_sessions' : 'kinetic_axis_clients'; this.led[id] = [this.hash(JSON.stringify(d[id])), this.had[key] ? 1 : 0]; }); } else this.led = old;
    this.note(); Store.changed = k => { if (this.watched(k)) this.touch(); }; this.connect();
  },
  // Compare with the ledger: anything different changed now.
  note() {
    const d = this.docs(), now = Date.now(), out = []; Object.keys(d).forEach(id => { const h = this.hash(JSON.stringify(d[id])), l = this.led[id]; if (!l || l[0] !== h) { this.led[id] = [h, now]; out.push(id); } });
    Object.keys(this.led).forEach(id => { if (!(id in d) && this.led[id][0] !== 'x') { this.led[id] = ['x', now]; out.push(id); } });
    try { localStorage.setItem(NS(this.LED), JSON.stringify(this.led)); } catch (e) {} return { d, out };
  },
  touch() { this.dirty = true; if (this.timer) return; this.timer = setTimeout(() => { this.timer = 0; this.flush(); }, 1200); },
  flush() { if (this.muted) return; clearTimeout(this.timer); this.timer = 0; if (this.dirty) { this.dirty = false; const { out } = this.note(); out.forEach(id => this.todo.add(id)); } this.send(); },
  todo: new Set(),
  async send() {                                   // one write at a time
    if (this.busy || !this.col || this.state !== 'on') return; this.busy = true;
    try {
      while (this.todo.size) {
        const id = this.todo.values().next().value; this.todo.delete(id); const l = this.led[id]; if (!l) continue; const v = this.docs()[id], body = l[0] === 'x' || v === undefined ? { gone: true, t: l[1] } : { v: JSON.stringify(v), t: l[1] };
        try { await this.col.doc(id).set(body); this.fails = 0; } catch (e) {
          if (e && e.code === 'invalid_argument') { this.err = 'part'; continue; }                                             // too large for one document: it stays on the phone
          this.todo.add(id); this.err = (e && e.code) || 'unavailable'; if (/quota|revoked|not_granted|disabled|removed/.test(this.err)) { this.set('stopped'); return; }
          this.fails = (this.fails || 0) + 1; setTimeout(() => this.send(), Math.min(60000, 2000 * 2 ** this.fails)); return;
        }
      }
      this.at = Date.now(); this.err = this.err === 'part' ? 'part' : ''; this.onstate && this.onstate();
    } finally { this.busy = false; }
  },
  set(s) { if (this.state !== s) { this.state = s; this.onstate && this.onstate(); } },
  async connect() {
    const c = window.claude; if (!c || !c.use) return; this.set('wait');
    let db = null, id = null; try { [db, id] = await Promise.all([c.use('db'), c.use('user').then(u => u && u.id())]); } catch (e) {}
    if (!db || !id) return this.set('off');
    this.col = db.collection('data/users/' + id); const slow = setTimeout(() => { if (this.state === 'wait') this.set('slow'); }, 10000);
    this.col.onSnapshot(s => { if (s.metadata && s.metadata.fromCache) return; clearTimeout(slow); this.merge(s.docs); }, e => { clearTimeout(slow); this.err = e && e.code; this.set('stopped'); });
  },
  merge(list) {
    if (this.dirty) { this.dirty = false; this.note().out.forEach(id => this.todo.add(id)); }
    const first = this.state !== 'on', far = {}, put = {}; list.forEach(x => { const b = x.data(); if (b && num(b.t)) far[x.id] = b; });
    Object.keys(far).forEach(id => { const l = this.led[id], b = far[id]; if (l && l[1] >= b.t) { if (l[1] > b.t) { const u = first && this.fresh && !b.gone && this.union(id, b); if (u) { put[id] = u; this.led[id] = [this.hash(JSON.stringify(u)), Date.now()]; } this.todo.add(id); } return; } if (b.gone) { if (l && l[0] !== 'x') put[id] = undefined; this.led[id] = ['x', b.t]; return; } let v; try { v = JSON.parse(b.v); } catch (e) { return; } if (l && l[0] === this.hash(JSON.stringify(v))) { l[1] = b.t; return; } put[id] = v; this.led[id] = [this.hash(JSON.stringify(v)), b.t]; });
    if (first) Object.keys(this.led).forEach(id => { if (!far[id] && this.led[id][0] !== 'x') { if (!this.led[id][1]) this.led[id][1] = 1; this.todo.add(id); } });
    this.set('on'); if (Object.keys(put).length) this.apply(put); try { localStorage.setItem(NS(this.LED), JSON.stringify(this.led)); } catch (e) {} this.send();
  },
  // A cleared browser where something was changed before the saved copy arrived: keep both, the change on top.
  union(id, b) {
    let far; try { far = JSON.parse(b.v); } catch (e) { return null; } const k = id.slice(2), here = this.read(k); if (!far || !here) return null;
    if (k === 'kinetic_custom_templates' || k === 'kinetic_axis_coach_notes') return Array.isArray(far) ? far.filter(x => !here.some(y => y.id === x.id || (x.from && y.from === x.from))).concat(here) : null;
    if (k === 'kinetic_supps' || k === 'kinetic_axis_settings') return Object.assign({}, far, here); return null;
  },
  apply(put) {                                     // newer data from another device, or everything after this browser was cleared
    const on = Store.changed; Store.changed = () => {};
    let ses = this.read('kinetic_sessions') || [], cl = this.read('kinetic_axis_clients') || {}, s = false, c = false;
    Object.keys(put).forEach(id => {
      const v = put[id];
      if (id[0] === 'k') { const k = id.slice(2); if (!this.KEYS.includes(k)) return; if (v === undefined) Store.del(k); else if (k === 'kinetic_vitD_last') Store.setText(k, String(v)); else Store.set(k, v); }
      else if (id[0] === 's') { s = true; ses = ses.filter(x => 's_' + this.safe(x.id) !== id); if (v) ses.push(v); }
      else if (id[0] === 'c') { c = true; const k = id.slice(2); if (v) cl[k] = Object.assign({ days: {} }, cl[k], v, { days: (cl[k] || {}).days || {} }); else delete cl[k]; }
      else if (id[0] === 'd') { c = true; const m = /^d_(.+)_(\d{4}-\d\d)$/.exec(id); if (!m) return; const k = cl[m[1]] = cl[m[1]] || { id: m[1], name: '', days: {}, notes: [] }; Object.keys(k.days).forEach(d => { if (d.startsWith(m[2])) delete k.days[d]; }); if (v) Object.assign(k.days, v); }
    });
    if (s) Store.set('kinetic_sessions', ses); if (c) Store.set('kinetic_axis_clients', cl);
    this.onapply && this.onapply(put); Store.changed = on;
    // Loading can tidy what came in (records, ids); that is not a change of the person's, so it takes no new time.
    const d = this.docs(); Object.keys(d).forEach(id => { const h = this.hash(JSON.stringify(d[id])), l = this.led[id]; if (!l) this.led[id] = [h, 1]; else if (l[0] !== h && l[0] !== 'x') l[0] = h; });
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) Vault.flush(); });
window.addEventListener('pagehide', () => Vault.flush());
