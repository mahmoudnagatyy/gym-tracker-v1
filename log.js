// log.js: a record of every action. One place hears every save (Store.set), compares it with what was there, and writes one line:
// when, who, what, before and after. Photos, videos and long notes are named, never copied in. It stays on this phone and in the
// full backup; it is never in what goes to a coach. An entry: { i, t, w (who, empty = you), g (group), h (what), b (before), n (after), u (how to undo), x (undone) }
const LOGK = 'kinetic_axis_log';
const Log = {
  list: [], was: {}, mute: 0, who: '', how: '', timer: 0, MAX: 900, live: false,
  begin() { const l = Store.get(LOGK, []); this.list = Array.isArray(l) ? l.filter(x => x && x.t && x.h).slice(-this.MAX) : []; ['kinetic_sessions', 'kinetic_supps', 'kinetic_axis_settings', 'kinetic_custom_templates', 'kinetic_axis_profile', 'kinetic_axis_clients', 'kinetic_axis_coach_notes', DRAFT].forEach(k => this.snap(k)); this.live = true; },
  snap(k) { const t = Store.text(k); this.was[k] = t != null ? t : Store.mem[k] === undefined ? null : JSON.stringify(Store.mem[k]); },
  quiet(f) { this.mute++; try { return f(); } finally { this.mute--; Object.keys(this.was).forEach(k => this.snap(k)); } },
  as(who, f) { const w = this.who; this.who = who; try { return f(); } finally { this.who = w; } },
  hash(s) { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; },
  cut: (v, n = 90) => { v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); return v.length > n ? v.slice(0, n - 1) + '…' : v; },
  add(e) {
    const now = Date.now(), z = this.list[this.list.length - 1];
    // Ten taps on the water card are one change: the same thing again within two minutes keeps its first "before".
    if (z && e.k && z.k === e.k && now - z.t < 12e4 && !z.x && !e.x && (z.w || '') === this.who) { z.t = now; z.n = e.n; if (z.u && e.u) { z.u.h = e.u.h; } else delete z.u; if (z.b === z.n && z.b !== undefined) this.list.pop(); }
    else this.list.push(Object.assign({ i: now.toString(36) + Math.random().toString(36).slice(2, 5), t: now }, this.who ? { w: this.who } : {}, this.how ? { m: this.how } : {}, e));
    if (this.list.length > this.MAX) this.list.splice(0, this.list.length - this.MAX); if (!this.timer) this.timer = setTimeout(() => this.save(), 600);      // writing it down waits until the tap is over
  },
  save() { clearTimeout(this.timer); this.timer = 0; if (!Store.set(LOGK, this.list)) { this.list = this.list.slice(-200); Store.set(LOGK, this.list); } },
  // --- what changed in one save --------------------------------------------------------------------------------------------
  hear(k, v) {
    if (!this.live || !(k in this.was)) return; const old = this.was[k], now = v === undefined ? null : JSON.stringify(v); if (old === now) return; this.was[k] = now; if (this.mute) return;
    let a = null; try { a = old == null ? null : JSON.parse(old); } catch (e) {} try { this[{ kinetic_sessions: 'sessions', kinetic_supps: 'days', kinetic_axis_settings: 'settings', kinetic_custom_templates: 'workouts', kinetic_axis_profile: 'profile', kinetic_axis_clients: 'clients', kinetic_axis_coach_notes: 'notes', [DRAFT]: 'draft' }[k]](a, v === undefined ? null : v); } catch (e) {}
  },
  set: s => s ? setText(s) : '',
  sets(name, a, b, put) {                          // two versions of one exercise
    const x = a.sets || [], y = b.sets || [], n = Math.max(x.length, y.length);
    // One set taken out from between the others: said once, not as a change to every set after it.
    if (y.length === x.length - 1) { const J = JSON.stringify, k = y.findIndex((s, i) => J(s) !== J(x[i])); if (k >= 0 && isDone(x[k]) && y.slice(k).every((s, i) => J(s) === J(x[k + 1 + i]))) return put({ g: 'sets', h: `Took out ${name}, set ${k + 1}`, b: this.set(x[k]), n: '' }); }
    for (let i = 0; i < n; i++) { const p = isDone(x[i]) ? x[i] : null, q = isDone(y[i]) ? y[i] : null, P = p ? this.set(p) : '', Q = q ? this.set(q) : ''; if (P === Q) { if (p && q && (p.rpe || 0) !== (q.rpe || 0)) put({ g: 'sets', h: `Effort, ${name}, set ${i + 1}`, b: p.rpe ? String(p.rpe) : '', n: q.rpe ? String(q.rpe) : '' }); continue; } put({ g: 'sets', h: `${p ? q ? 'Changed' : 'Took out' : 'Logged'} ${name}, set ${i + 1}`, b: P, n: Q, i, p: p || null, q: q || null }); }
    if ((a.notes || '') !== (b.notes || '')) put({ g: 'sets', h: `Note on ${name}`, b: this.note(a.notes), n: this.note(b.notes) });
  },
  note: t => { t = String(t || ''); return t.length > 80 ? `A note of ${t.length} letters` : t; },
  draft(a, b) {
    if (!a && b) { if (!b.editing) this.add({ g: 'work', h: `Started ${title(b)}` }); return; }
    if (a && !b) { if (a.editing || Data.sessions.some(s => s.id === a.id)) return; const n = a.exercises.reduce((t, e) => t + doneSets(e).length, 0); if (n) { this.list.forEach(e => { if (e.u && e.u.y === 'toss') delete e.u; }); this.add({ g: 'work', h: `Cancelled ${title(a)}`, b: plural(n, 'logged set'), n: '', u: { y: 'toss', v: a } }); } else this.add({ g: 'work', h: `Closed ${title(a)}`, b: '', n: 'Nothing was logged' }); return; }
    if (!a || !b || a.id !== b.id || b.editing) return;
    const A = a.exercises, B = b.exercises, nm = l => l.map(e => e.name), gone = A.filter(e => !nm(B).includes(e.name)), come = B.filter(e => !nm(A).includes(e.name));
    come.forEach(e => { const from = gone.find(g => e.was && (g.name === e.was || g.was === e.was)) || (e.was ? A.find(x => x.name === e.was) : null), ren = !e.was && gone.find(g => JSON.stringify(g.sets) === JSON.stringify(e.sets) && A.indexOf(g) === B.indexOf(e)); if (ren) return void gone.splice(gone.indexOf(ren), 1); this.add({ g: 'work', h: from ? `Swapped an exercise` : `Added ${e.name}`, b: from ? from.name : '', n: from ? e.name : '' }); if (from && gone.includes(from)) gone.splice(gone.indexOf(from), 1); });
    gone.forEach(e => { const n = doneSets(e).length; this.add({ g: 'work', h: `Took out ${e.name}`, b: n ? plural(n, 'logged set') : '', n: '' }); });
    B.forEach(e => { const p = A.find(x => x.name === e.name) || { sets: [] }; this.sets(e.name, p, e, x => { const y = Object.assign({}, x); delete y.i; delete y.p; delete y.q; if (x.i != null) y.u = { y: 'draft', id: b.id, e: e.name, i: x.i, v: x.p, h: this.hash(JSON.stringify(x.q)) }; this.add(y); }); });
  },
  sessions(a, b) {
    a = a || []; b = b || []; const A = new Map(a.map(s => [s.id, s])), B = new Map(b.map(s => [s.id, s])), out = [], T = s => `${title({ label: Data.labelOf(s) })}, ${dayOf(s.date)}`;
    A.forEach((s, id) => { if (!B.has(id)) out.push({ g: 'work', h: `Deleted ${T(s)}`, b: `${plural(num(s.totalSets), 'set')}, ${few(Math.round(num(s.totalVolume)))} kg`, n: '', u: { y: 'session', v: s } }); });
    B.forEach((s, id) => { const p = A.get(id); if (!p) return void out.push({ g: 'work', h: `Finished ${T(s)}`, b: '', n: `${plural(num(s.totalSets), 'set')}, ${few(Math.round(num(s.totalVolume)))} kg` }); if (JSON.stringify(p) === JSON.stringify(s)) return;
      s.exercises.forEach((e, k) => { const q = p.exercises.find(x => x.name === e.name) || (p.exercises.length === s.exercises.length && JSON.stringify(p.exercises[k].sets) === JSON.stringify(e.sets) ? e : { sets: [] }); this.sets(e.name, q, e, x => { const y = Object.assign({}, x, { h: `${x.h}, ${dayOf(s.date)}` }); delete y.i; delete y.p; delete y.q; if (x.i != null && x.p && x.q) y.u = { y: 'past', id, e: e.name, i: x.i, v: x.p, h: this.hash(JSON.stringify(x.q)) }; out.push(y); }); });
      p.exercises.forEach((e, k) => { if (!s.exercises.some(x => x.name === e.name) && !(p.exercises.length === s.exercises.length && JSON.stringify(s.exercises[k].sets) === JSON.stringify(e.sets))) out.push({ g: 'sets', h: `Took out ${e.name}, ${dayOf(s.date)}`, b: plural(doneSets(e).length, 'set'), n: '' }); }); });
    if (out.length > 12) return this.add({ g: 'work', h: `Changed ${plural(out.length, 'thing')} in your workouts at once` }); out.forEach(x => this.add(x));
  },
  F: { p: ['Protein', v => `${num(v)} g`], water: ['Water', v => plural(num(v), 'glass').replace('glasss', 'glasses')], sl: ['Sleep', v => `${hrs(num(v))} hours`], bw: ['Body weight', v => `${kg(v)} kg`], hr: ['Resting heart rate', v => `${num(v)} bpm`], hv: ['HRV', v => `${num(v)} ms`] },
  days(a, b) {
    a = a || {}; b = b || {}; const on = k => k === TODAY() ? '' : `, ${dayOf(k)}`, T = { c: 'Creatine', m: 'Multivitamin', o: 'Omega-3', d: 'Vitamin D3' };
    [...new Set(Object.keys(a).concat(Object.keys(b)))].forEach(k => { const x = a[k] || {}, y = b[k] || {}; if (JSON.stringify(x) === JSON.stringify(y)) return;
      const eq = f => JSON.stringify(x[f]) === JSON.stringify(y[f]), u = f => ({ y: 'day', d: k, f, v: x[f] === undefined ? null : x[f], h: this.hash(JSON.stringify(y[f] === undefined ? null : y[f])) });
      const eat = !eq('e'); Object.entries(this.F).forEach(([f, [n, t]]) => { if (num(x[f]) !== num(y[f]) && !(eat && f === 'p')) this.add(Object.assign({ g: 'body', k: `day.${k}.${f}`, h: n + on(k), b: num(x[f]) ? t(x[f]) : '', n: num(y[f]) ? t(y[f]) : '' }, (y.z || {})[f] ? {} : { u: u(f) })); });
      if (eat) { const n = v => plural(v && typeof v === 'object' ? Object.values(v).filter(Boolean).length : 0, 'plan meal'); this.add({ g: 'body', h: 'Meals eaten' + on(k), b: `${n(x.e)}, ${num(x.p)} g`, n: `${n(y.e)}, ${num(y.p)} g` }); }
      Object.keys(T).forEach(f => { if (!!x[f] !== !!y[f]) this.add({ g: 'body', k: `day.${k}.${f}`, h: T[f] + on(k), b: x[f] ? 'Taken' : 'Not taken', n: y[f] ? 'Taken' : 'Not taken', u: u(f) }); });
      if (!eq('x')) [...new Set(Object.keys(x.x || {}).concat(Object.keys(y.x || {})))].forEach(q => { if (!!(x.x || {})[q] !== !!(y.x || {})[q]) this.add({ g: 'body', k: `day.${k}.x.${q}`, h: (suppList().find(z => z.k === q) || { n: 'Supplement' }).n + on(k), b: (x.x || {})[q] ? 'Taken' : 'Not taken', n: (y.x || {})[q] ? 'Taken' : 'Not taken' }); });
      if (!eq('ms')) { const t = m => Object.entries(m || {}).map(([q, v]) => `${q} ${kg(v)}`).join(', '); this.add({ g: 'body', h: 'Measurements' + on(k), b: this.cut(t(x.ms)), n: this.cut(t(y.ms)), u: u('ms') }); }
      if (!eq('cd')) this.add({ g: 'body', h: 'Cardio' + on(k), b: cdText(x.cd).join('. '), n: cdText(y.cd).join('. '), u: u('cd') });
    });
  },
  S: { rest: ['Rest between sets', v => v ? mmss(v) : 'Off'], sound: ['Sound', v => v ? 'On' : 'Off'], palette: ['Colors', v => (PALS.find(p => p[0] === v) || BRAND.pal)[1]], easy: ['Lighter week', v => v ? `From ${dayOf(v)}` : 'Off'], supps: ['What you take', v => Array.isArray(v) ? v.map(x => x.n).join(', ') : 'The first list'], meals: ['Meals you repeat', v => (v || []).map(x => `${x.n} ${num(x.g)} g`).join(', ')], sore: ['Sore', v => Object.keys(v || {}).map(k => (JOINTS.find(j => j[0] === k) || ['', k])[1]).join(', ') || 'Nothing'], order: ['Order of your workouts', null], gone: ['Hidden workouts', v => plural((v || []).length, 'workout')], plan: ['Meal plan', v => v ? `${v.n}${v.cook ? `, cooked ${dayOf(v.cook)}` : ''}, ${Object.values(v.have || {}).filter(Boolean).length} bought` : 'None'], week: ['Your week', v => v ? [6, 0, 1, 2, 3, 4, 5].map(d => { const t = Week.workout(v[d]); return `${'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[d]} ${t ? title(t) : v[d] === 'cardio' ? 'Cardio' : 'Rest'}`; }).join(', ') : 'Off'] },
  settings(a, b) {
    a = a || {}; b = b || {}; const J = JSON.stringify, G = { days: ['Training goal', v => `${v} days a week`], protein: ['Protein goal', v => `${v} g`], water: ['Water goal', v => plural(v, 'glass').replace('glasss', 'glasses')], sleep: ['Sleep goal', v => `${hrs(v)} hours`], weight: ['Weight goal', v => `${kg(v)} kg`] };
    Object.entries(this.S).forEach(([k, [n, t]]) => { if (J(a[k]) === J(b[k])) return; const B = t ? this.cut(t(a[k])) : '', N = t ? this.cut(t(b[k])) : ''; if (t && B === N && k !== 'plan') return; const small = (J(a[k]) || '').length < 1500; this.add(Object.assign({ g: 'set', k: 'set.' + k, h: n, b: B, n: N }, small && k !== 'plan' && k !== 'gone' ? { u: { y: 'set', f: k, v: a[k] === undefined ? null : a[k], h: this.hash(J(b[k] === undefined ? null : b[k])) } } : {})); });
    const map = (k, f) => { const x = a[k] || {}, y = b[k] || {}; if (J(x) === J(y)) return; [...new Set(Object.keys(x).concat(Object.keys(y)))].forEach(q => { if (J(x[q]) !== J(y[q])) f(q, x[q], y[q], { y: 'sub', f: k, q, v: x[q] === undefined ? null : x[q], h: this.hash(J(y[q] === undefined ? null : y[q])) }); }); }, ren = J(a.names) !== J(b.names);
    map('goals', (q, x, y, u) => { const [n, t] = G[q] || [q, String]; this.add({ g: 'set', k: 'goal.' + q, h: n, b: x == null ? '' : t(x), n: y == null ? '' : t(y), u }); });
    if (!ren) { map('lg', (q, x, y, u) => this.add({ g: 'set', h: `Goal, ${q}`, b: x ? `${kg(x)} kg` : '', n: y ? `${kg(y)} kg` : '', u })); map('own', (q, x, y, u) => { const t = o => Object.entries(o || {}).map(([k, v]) => k === 'note' ? v : `${k} ${v}`).join(', '); this.add({ g: 'set', k: 'own.' + q, h: `Setup of ${q}`, b: this.cut(t(x)), n: this.cut(t(y)), u }); }); }
    map('two', (q, x, y) => { const t = o => !o || o.on == null && o.b == null ? '' : o.on === 0 ? 'One number' : `Each side, bar ${kg(o.b == null ? Two.bar(q) : o.b)} kg`; if (t(x) !== t(y)) this.add({ g: 'set', k: 'load.' + q, h: `How you load ${q}`, b: t(x), n: t(y) }); });
    map('muscles', (q, x, y) => this.add({ g: 'set', h: `Muscle of ${q}`, b: x || '', n: y || '' })); if (ren) map('names', (q, x, y) => { if (y && y !== x) this.add({ g: 'work', h: 'Renamed an exercise', b: q, n: y, u: { y: 'name', a: q, b: y } }); });
  },
  workouts(a, b) {
    a = a || []; b = b || []; const t = w => this.cut(w.exercises.map(e => `${e.name} × ${num(e.maxSets) || num(e.sets) || (e.base || []).length || 3}`).join(', '), 160);
    b.forEach(w => { const p = a.find(x => x.id === w.id); if (!p) { const st = w.from && Data.starter().workouts.find(x => x.id === w.from); if (!st || t(st) !== t(w)) this.add({ g: 'work', h: `New workout, ${title(w)}`, b: '', n: t(w) }); return; } if (JSON.stringify(p) === JSON.stringify(w)) return; if (title(p) !== title(w)) this.add({ g: 'work', h: 'Renamed a workout', b: title(p), n: title(w) }); if (t(p) !== t(w)) this.add({ g: 'work', h: `Changed ${title(w)}`, b: t(p), n: t(w), u: { y: 'tpl', id: w.id, v: p, h: this.hash(JSON.stringify(w)) } }); });
    a.forEach(w => { if (!b.some(x => x.id === w.id)) this.add({ g: 'work', h: `Deleted the workout ${title(w)}`, b: t(w), n: '', u: { y: 'tpl', id: w.id, v: w, h: null } }); });
  },
  profile(a, b) { a = a || {}; b = b || {}; if (a.name !== b.name) this.add({ g: 'set', k: 'name', h: 'Your name', b: a.name || '', n: b.name || '' }); if (a.role !== b.role) this.add({ g: 'set', h: 'Clients page', b: a.role === 'coach' ? 'On' : 'Off', n: b.role === 'coach' ? 'On' : 'Off' }); const x = (a.coach || {}).name || '', y = (b.coach || {}).name || ''; if ((a.coach || {}).id !== (b.coach || {}).id) this.add({ g: 'coach', h: 'Coach', b: x, n: y || (b.coach ? 'Connected' : '') }); },
  notes(a, b) { a = a || []; (b || []).forEach(n => { const p = a.find(x => x.id === n.id); if (!p) this.as(n.from || 'Coach', () => this.add({ g: 'coach', h: `Note${n.exercise ? ` on ${n.exercise}` : ''}`, b: '', n: this.note(n.text) })); }); },
  clients(a, b) {
    a = a || {}; b = b || {}; Object.values(b).forEach(c => { const p = a[c.id], nm = c.name || 'Client'; const d = Object.keys(c.days || {}).filter(k => !p || JSON.stringify((p.days || {})[k]) !== JSON.stringify(c.days[k])).length; if (!p) this.as(nm, () => this.add({ g: 'coach', h: 'Joined your clients', b: '', n: d ? `${plural(d, 'day')} received` : '' })); else if (d) this.as(nm, () => this.add({ g: 'coach', h: 'Sent you their days', b: '', n: plural(d, 'day') })); if (p) { const was = (p.notes || []); (c.notes || []).forEach(n => { const o = was.find(x => x.id === n.id); if (!o) this.add({ g: 'coach', h: `Note for ${nm}${n.exercise ? `, ${n.exercise}` : ''}`, b: '', n: this.note(n.text) }); else if (!o.sent && n.sent) this.add({ g: 'coach', k: 'sent.' + c.id, h: `Sent your notes to ${nm}` }); }); } });
    Object.values(a).forEach(c => { if (!b[c.id]) this.add({ g: 'coach', h: `Removed the client ${c.name || ''}`.trim(), b: plural(Object.keys(c.days || {}).length, 'day'), n: '' }); });
  },
  // --- undo: only while what is there now is still what this entry left behind --------------------------------------------------
  at(u) {                                          // the value now, as text
    const J = v => JSON.stringify(v === undefined ? null : v);
    if (u.y === 'day') return J((Data.supps[u.d] || {})[u.f]); if (u.y === 'set') return J(Data.settings[u.f]); if (u.y === 'sub') return J((Data.settings[u.f] || {})[u.q]); if (u.y === 'tpl') return u.h == null ? null : J(Data.customs.find(w => w.id === u.id));
    if (u.y === 'draft') { const e = D && !D.editing && D.id === u.id && D.exercises.find(x => x.name === u.e), s = e && e.sets[u.i]; return e ? J(isDone(s) ? s : null) : undefined; } if (u.y === 'past') { const s = Data.sessions.find(x => x.id === u.id), e = s && s.exercises.find(x => x.name === u.e); return e ? J(e.sets[u.i]) : undefined; }
  },
  can(e) { const u = e.u; if (!u || e.x) return false; try { if (u.y === 'toss') return !D; if (u.y === 'session') return !Data.sessions.some(s => s.id === u.v.id); if (u.y === 'name') return Data.nameNow(u.a) === u.b && !D; if (u.y === 'tpl' && u.h == null) return !Data.customs.some(w => w.id === u.id); if (D && D.editing) return false; const v = this.at(u); return v !== undefined && this.hash(v) === u.h; } catch (x) { return false; } },
  undo(e) {
    if (!this.can(e)) return false; const u = e.u, put = (o, k, v) => { if (v == null) delete o[k]; else o[k] = clone(v); };
    this.quiet(() => {
      if (u.y === 'toss') uncancel(u.v);
      if (u.y === 'day') { put(recFor(u.d), u.f, u.v); if (u.f === 'water' && u.v == null) recFor(u.d).water = 0; keepDay(); } if (u.y === 'set') { put(Data.settings, u.f, u.v); Data.saveSettings(); if (u.f === 'palette') setPal(); }
      if (u.y === 'sub') { const m = Object.assign({}, Data.settings[u.f]); put(m, u.q, u.v); Data.settings[u.f] = m; Data.saveSettings(); } if (u.y === 'tpl') { const i = Data.customs.findIndex(w => w.id === u.id); if (i >= 0) Data.customs[i] = clone(u.v); else Data.customs.push(clone(u.v)); Data.saveCustoms(); }
      if (u.y === 'session') { Data.sessions.push(clone(u.v)); Data.hydratePRs(); Data.saveSessions(); Sync.push(); } if (u.y === 'name') { const m = Data.rename(u.b, u.a); Media.rename(u.b, u.a); void m; }
      if (u.y === 'past') { const s = Data.sessions.find(x => x.id === u.id), q = s.exercises.find(x => x.name === u.e); q.sets[u.i] = clone(u.v); s.totalVolume = Math.round(s.exercises.reduce((n, x) => n + exVolume(x), 0) * 100) / 100; Data.prs = {}; Data.hydratePRs(); Data.saveSessions(); Sync.push(); }
      if (u.y === 'draft') { const q = D.exercises.find(x => x.name === u.e); if (u.v) q.sets[u.i] = clone(u.v); else if (u.i === q.sets.length - 1) q.sets.pop(); else q.sets[u.i] = { w: 0, r: 0, rpe: null }; const s = lastSet(); if (!u.v) { D.rest = null; D.lastLogAt = s ? +new Date(s.s.at) : null; } fill(); save(); }
    });
    e.x = 1; delete e.u; this.add({ g: e.g, h: `Undid: ${e.h}`, b: e.n, n: e.b }); return true;
  }
};
const set0 = Store.set, del0 = Store.del; Store.set = function (k, v) { const ok = set0.call(this, k, v); if (k !== LOGK) Log.hear(k, v); return ok; }; Store.del = function (k) { del0.call(this, k); if (k !== LOGK) Log.hear(k, undefined); };
window.addEventListener('pagehide', () => { if (Log.timer) Log.save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && Log.timer) Log.save(); });
// Files are not in Store: name what happened to them, never copy them.
const fileOf = x => `${{ photo: 'photo', video: 'video', link: 'link' }[x.kind] || 'file'}`, whose = x => x.ex === Media.key(PHOTOS) ? 'your body' : x.name || x.ex || 'an exercise';
['add', 'addLink', 'remove', 'caption'].forEach(k => { const f = Media[k]; Media[k] = async function (...a) {
  const x = k === 'remove' || k === 'caption' ? this.list.find(q => q.id === a[0]) : null, cap = x && x.caption, r = await f.apply(this, a), it = r && r.item; if (Log.mute) return r;
  if (it) Log.add({ g: 'set', h: `Added a ${fileOf(it)} of ${a[0] === PHOTOS ? 'your body' : a[0]}` }); if (k === 'remove' && x) Log.add({ g: 'set', h: `Deleted a ${fileOf(x)} of ${whose(x)}` }); if (k === 'caption' && x && (cap || '') !== (x.caption || '')) Log.add({ g: 'set', h: `Caption on a ${fileOf(x)} of ${whose(x)}`, b: Log.note(cap), n: Log.note(x.caption) }); return r;
}; });

// --- the page -----------------------------------------------------------------------------------------------------------
const LOGG = [['', 'All'], ['sets', 'Sets'], ['work', 'Workouts'], ['body', 'Body'], ['coach', COACH ? 'Clients' : 'Coach'], ['set', 'Settings']], hhmm = t => new Date(t).toTimeString().slice(0, 5);
SHEETS.log = a => {
  const g = a.g || '', n = a.n || 40, l = Log.list.filter(e => !g || e.g === g).reverse(), by = new Map(); l.slice(0, n).forEach(e => { const k = ymd(new Date(e.t)); if (!by.has(k)) by.set(k, []); by.get(k).push(e); });
  const row = e => `<div class="lge${e.x ? ' un' : ''}"><u>${hhmm(e.t)}</u><p><b>${esc(e.h)}</b>${e.b || e.n ? `<span>${e.b ? `<del>${esc(e.b)}</del>` : ''}${e.b && e.n ? ' ' : ''}${e.n ? `<ins>${esc(e.n)}</ins>` : e.b ? '<ins>Removed</ins>' : ''}</span>` : ''}<small>${esc(e.w || 'You')}${e.m ? `, by ${esc(e.m)}` : ''}${e.x ? ', undone' : ''}</small></p>${Log.can(e) ? `<button class="tx" data-a="logundo" data-i="${e.i}">Undo</button>` : ''}</div>`;
  return { cls: 'tall-p', h: `${hd('Action log')}<div class="egs np">${LOGG.filter(([k]) => !k || k === g || Log.list.some(e => e.g === k)).map(([k, t]) => `<button data-a="logg" data-v="${k}" class="${g === k ? 'on' : ''}" aria-pressed="${g === k}">${t}</button>`).join('')}</div>${[...by].map(([k, m]) => `<h3>${k === TODAY() ? 'Today' : dayOf(k)}</h3>${m.map(row).join('')}`).join('') || '<p class="mute">Nothing yet. From now on, everything you change is written here.</p>'}${l.length > n ? '<button class="plain" data-a="logmore">Show more</button>' : ''}<p class="mute sm">It keeps the last ${Log.MAX} actions on this phone and goes into a full backup. ${COACH ? 'Nobody else gets it.' : 'Your coach never gets it.'} Undo shows only where it’s still safe.</p>${Log.list.length ? '<button class="plain" data-a="logclear">Clear the log</button>' : ''}` };
};
Object.assign(act, {
  log1: () => openS('log', {}), logg(e) { S.arg = { g: e.v }; render(); $('.panel').scrollTop = 0; }, logmore() { S.arg.n = (S.arg.n || 40) + 60; render(); },
  logundo(e) { const x = Log.list.find(q => q.i === e.i); if (x && Log.undo(x)) { render(); toast('Put back'); } else { render(); toast('It changed again since, so I left it'); } },
  logclear: () => ask('Clear the action log?', 'Your workouts and numbers stay. Only this record of changes goes.', 'Clear it', () => { Log.list = []; Log.save(); act.close(); })
});
