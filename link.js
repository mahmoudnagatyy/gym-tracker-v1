// link.js: a person's workouts reach their coach by themselves, and the coach's notes come back. One invite joins the two phones, once.
// Each phone makes its own long secret and keeps it under its own name in this browser: never in settings, a backup, the action log or the code.
// The person's secret can add days and read notes, the coach's can read days and add notes, and the database keeps only their fingerprints.
// Nothing here marks what still has to go: every day is compared with what the coach has, so a workout that was edited, deleted, cancelled,
// renamed or brought back follows by itself, and one finished with no signal goes when there is some. docs/day-record.md has the whole picture.
const day2 = t => { const k = ymd(new Date(t)); return `${k === TODAY() ? 'today' : k === back(TODAY(), 1) ? 'yesterday' : dayOf(k)}, ${hm(+new Date(t))}`; };
const SDAY = '2000-01-01';                        // not a day: the place where the starting numbers travel
const Live = {
  AK: NS('axis_coach_link'), CK: NS('axis_client_links'), err: '', cerr: '', busy: false, cbusy: false, again: false, cagain: false, timer: 0, ctimer: 0, tries: 0, looked: 0, full: false,
  read(k, no) { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === 'object' ? o : no; } catch (e) { return no; } },
  write(k, o) { try { o && Object.keys(o).length ? localStorage.setItem(k, JSON.stringify(o)) : localStorage.removeItem(k); return true; } catch (e) { return false; } },
  me() { const o = this.read(this.AK, null); return o && o.key ? o : null; }, keep(o) { return this.write(this.AK, o); },
  on() { const o = this.me(); return !!(o && o.on && !o.ended && !o.stop); },
  rows() { const o = this.read(this.CK, {}); return Array.isArray(o) ? {} : o; }, keepRows(o) { return this.write(this.CK, o); },
  row(id, f) { const o = this.rows(); if (!o[id]) return null; Object.assign(o[id], f); this.keepRows(o); return o[id]; },      // read again before each write: another call may have changed the rest
  of(client) { const l = Object.entries(this.rows()).filter(([, x]) => x.id === client && !x.stop).sort((a, b) => (a[1].ended ? 1 : 0) - (b[1].ended ? 1 : 0)); return l.length ? Object.assign({ lid: l[0][0] }, l[0][1]) : null; },
  // What lets this phone make an invite: a client who is already linked, or the person's own strap link.
  by() { const c = Object.values(this.rows()).find(x => x.on && !x.ended && !x.stop); if (c) return c.key; const s = Cloud.get(); return s && s.on ? s.key : ''; },
  async call(fn, a) { try { return await Cloud.call(fn, a); } catch (e) { throw e === 'no' ? 'no' : /full/.test(Cloud.why || '') ? 'full' : /Too many/.test(Cloud.why || '') ? 'many' : 'far'; } },

  // --- the person's side -------------------------------------------------------------------------------------------------
  want: o => ({ notes: true, body: !!o.body, daily: !!o.body }),
  // Every day the coach should have, and what differs from what they have.
  diff(o) {
    const want = this.want(o), sent = o.sent || {}, lo = o.all ? '' : o.since, hi = TODAY(), keys = new Set(Data.sessions.map(s => s.date)); if (o.body) Object.keys(Data.supps).forEach(k => keys.add(k));
    const list = [...keys].filter(k => /^20\d\d-\d\d-\d\d$/.test(k) && k >= lo && k <= hi).sort().slice(-1500), out = [], have = {};
    list.forEach(k => { const d = Share.dayOut(k, want, lo); if (!d) return; const h = Log.hash(JSON.stringify(d)); have[k] = 1; if (sent[k] !== h) out.push({ d: k, v: d, h }); });
    const st = o.all ? Share.start() : null; if (st) { const h = Log.hash(JSON.stringify(st)); have[SDAY] = 1; if (sent[SDAY] !== h) out.unshift({ d: SDAY, v: { date: SDAY, workouts: [], start: st }, h }); }
    const pl = Follow.out(); if (pl) { const h = Log.hash(JSON.stringify(pl)); have[PDAY] = 1; if (sent[PDAY] !== h) out.unshift({ d: PDAY, v: { date: PDAY, workouts: [], plan: pl }, h }); }      // the plan goes whatever "from today" says: it has no numbers in it
    const lost = Object.keys(sent).filter(k => !have[k]); if (!(lost.length > 2 && !Data.sessions.length)) lost.forEach(k => out.push({ d: k, v: null }));      // a phone that lost its data must not empty the coach's copy
    return out;
  },
  head: o => Log.hash(JSON.stringify([Data.settings.names || {}, Data.profile.name, !!o.body])),
  waits() { const o = this.me(); return o && o.on && !o.ended && !o.stop ? this.diff(o).length : 0; },
  // A save that changed nothing for the coach asks the network nothing.
  nudge() { clearTimeout(this.nt); this.nt = setTimeout(() => { const o = this.me(); if (o && o.on && !o.ended && !o.stop && (this.diff(o).length || this.head(o) !== o.head)) this.go(); }, 1200); },
  soon(ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.go(), ms == null ? 1500 : ms); },
  later() { if (this.tries < 4) this.soon([15, 40, 120, 300][this.tries++] * 1000); },
  ended(o, by) { this.keep(Object.assign(o, { ended: by || 'gone', sent: {}, at: Date.now() })); Log.add({ g: 'coach', h: `${(o.coach || {}).name || 'Your coach'} ended the sharing` }); },
  async go() {
    let o = this.me(); if (!o || o.ended || !o.until && !o.on && !o.stop) return; if (this.busy) { this.again = true; return; } this.busy = true; clearTimeout(this.timer); const was = this.face();
    const mine = () => { const n = this.me(); return n && n.key === o.key && !!n.stop === !!o.stop ? n : null; };        // null when the person changed their mind meanwhile
    try {
      if (o.stop) { try { await this.call('link_stop', { p_key: o.key, p_wipe: !!o.wipe }); } catch (e) { if (e !== 'no') throw e; } if (mine()) this.keep(null); this.err = ''; return; }
      let j = await this.call('link_notes', { p_key: o.key, p_since: o.rev || 0 }); if (!(o = mine())) return; if (j.state === 'stopped') return this.ended(o, j.by); if (j.state !== 'on') { this.err = ''; return; }
      if (!o.on) { o.on = Date.now(); o.coach = { id: Share.validId(j.id) ? j.id : 'pcoach0000', name: Share.str(j.name, 60) }; this.keep(o); Data.profile.coach = Object.assign({}, o.coach); Data.saveProfile(); Log.add({ g: 'coach', h: `${o.coach.name || 'Your coach'} sees your workouts now` }); }
      for (let n = 0; n < 60; n++) { this.notesIn(o, j); o.rev = num(j.rev); this.keep(o); if (!j.more) break; j = await this.call('link_notes', { p_key: o.key, p_since: o.rev }); if (!(o = mine()) || j.state !== 'on') return; }
      const head = this.head(o), list = this.diff(o); let first = head !== o.head;
      while (list.length || first) {
        const part = []; let size = 0; while (list.length && part.length < 20 && size < 3e5) { const x = list.shift(); size += JSON.stringify(x).length; part.push(x); }
        const r = await this.call('link_put', { p_key: o.key, p_days: part.map(x => ({ d: x.d, v: x.v })), p_body: !!o.body, p_names: first ? Data.settings.names || {} : null, p_name: Data.profile.name || '' }), body = !!o.body;
        if (!(o = mine())) return; if (r.state === 'stopped') return this.ended(o, r.by); if (!!o.body !== body) { this.again = true; return; }      // the switch moved while this was on its way: start over with the new choice
        o.sent = o.sent || {}; part.forEach(x => { if (x.v) o.sent[x.d] = x.h; else delete o.sent[x.d]; }); if (first) o.head = head; o.at = Date.now(); first = false; this.keep(o);
      }
      this.err = ''; this.tries = 0;
    } catch (e) { if (e === 'no' && (o = mine())) { if (o.on || o.until) this.ended(o, 'gone'); } else if (typeof e === 'string') { this.err = e; this.later(); } else throw e; }
    finally { this.busy = false; if (this.again) { this.again = false; this.soon(50); } if (was !== this.face()) this.paint(); }
  },
  notesIn(o, j) {
    const l = Array.isArray(j.notes) ? j.notes : [], add = l.map(x => x && x.v ? Share.cleanNote(Object.assign({}, x.v, { id: x.id })) : null).filter(Boolean), off = new Set(l.filter(x => x && !x.v).map(x => x.id)); if (!add.length && !off.size) return;
    const name = Share.str(j.name, 60) || (o.coach || {}).name || 'Coach'; Log.as(name, () => { if (off.size) { Share.notes = Share.notes.filter(n => !off.has(n.id)); Share.saveNotes(); } if (add.length) Share.addNotes({ from: { name }, notes: add }); });
  },
  // A new link. role: whose phone this is. The secrets are kept before the call, so a lost answer can be asked for again with the same ones.
  async make(set, code) {
    let o = this.me(); if (!o || o.on || o.ended) o = { key: Cloud.secret('a'), inv: Cloud.secret('i') }; Object.assign(o, set); if (!this.keep(o)) throw 'full';
    const j = await this.call('link_new', { p_by: code || this.by(), p_role: 'athlete', p_key: o.key, p_invite: o.inv, p_id: Data.profile.id, p_name: Data.profile.name || '' }); o.until = j.until; this.keep(o); this.err = '';
  },
  async join(inv, from, set) {                        // the person opened their coach's invite
    const was = this.me(); if (was && was.on && !was.ended && was.inv !== inv) { try { await this.call('link_stop', { p_key: was.key, p_wipe: false }); } catch (e) { if (e !== 'no') throw e; } }
    const o = was && was.inv === inv && !was.on ? was : { key: Cloud.secret('a'), inv }; Object.assign(o, set, { until: 0 }); if (!this.keep(o)) throw 'full';
    try { await this.call('link_join', { p_invite: inv, p_role: 'athlete', p_key: o.key, p_id: Data.profile.id, p_name: Data.profile.name || '' }); } catch (e) { if (e === 'no') this.keep(null); throw e; }
    this.keep(Object.assign(o, { on: Date.now(), coach: from, sent: {}, rev: 0 })); Data.profile.coach = { id: from.id, name: from.name }; Data.saveProfile(); Log.add({ g: 'coach', h: `${from.name || 'Your coach'} sees your workouts now` }); this.err = ''; this.soon(0);
  },
  stop(wipe) { const o = this.me(); if (!o) return; const nm = (o.coach || {}).name || 'your coach'; if (!o.until && !o.on) return this.keep(null); this.keep({ key: o.key, stop: Date.now(), wipe: !!wipe, coach: o.coach }); Log.add({ g: 'coach', h: o.on ? `Stopped sharing with ${nm}` : 'Took back the invite for your coach' }); if (this.busy) this.again = true; else this.soon(0); },

  // --- the coach's side ----------------------------------------------------------------------------------------------------
  async invite() {                                 // one invite is one client; an invite nobody was given yet is used again
    const all = this.rows(); let id = Object.keys(all).find(k => !all[k].on && !all[k].ended && !all[k].stop && !all[k].used); if (!id) { id = 'l' + Cloud.secret('').slice(0, 10); all[id] = { key: Cloud.secret('c'), inv: Cloud.secret('i'), at: Date.now() }; if (!this.keepRows(all)) throw 'full'; } const x = all[id];
    if (!x.until || new Date(x.until) - Date.now() < 5 * 864e5) { if (x.until) { x.inv = Cloud.secret('i'); const j = await this.call('link_invite', { p_key: x.key, p_invite: x.inv }); this.row(id, { inv: x.inv, until: j.until }); } else { try { const j = await this.call('link_new', { p_by: this.by(), p_role: 'coach', p_key: x.key, p_invite: x.inv, p_id: Data.profile.id, p_name: Data.profile.name || '' }); this.row(id, { until: j.until }); } catch (e) { if (e === 'no') { const r = this.rows(); delete r[id]; this.keepRows(r); } throw e; } } }
    return { id, inv: this.rows()[id].inv };
  },
  async take(inv, from) {                             // the coach opened a client's invite
    const all = this.rows(); let id = Object.keys(all).find(k => all[k].inv === inv); if (!id) { id = 'l' + Cloud.secret('').slice(0, 10); all[id] = { key: Cloud.secret('c'), inv, at: Date.now(), used: 1 }; if (!this.keepRows(all)) throw 'full'; }
    try { await this.call('link_join', { p_invite: inv, p_role: 'coach', p_key: all[id].key, p_id: Data.profile.id, p_name: Data.profile.name || '' }); } catch (e) { if (e === 'no') { const r = this.rows(); delete r[id]; this.keepRows(r); } throw e; }
    this.begun(id, from.id, from.name);
  },
  begun(id, client, name) {                          // the client is there, with whatever days they sent by hand before
    const r = this.rows(); Object.keys(r).forEach(k => { if (k !== id && r[k].id === client) { if (r[k].ended) delete r[k]; else r[k].stop = Date.now(); } }); Object.assign(r[id], { on: Date.now(), id: client, rev: 0, got: {} }); this.keepRows(r);
    if (!Share.has(client)) { Share.clients[client] = { id: client, name, days: {}, notes: [], gotAt: new Date().toISOString() }; Share.saveClients(); }
  },
  owed: (c) => c.notes.filter(n => !n.sent),
  csoon(ms) { clearTimeout(this.ctimer); this.ctimer = setTimeout(() => this.look(), ms == null ? 800 : ms); },
  async look() {
    const ids = Object.keys(this.rows()).filter(k => { const x = this.rows()[k]; return !x.ended && (x.until || x.on || x.stop); }); if (this.cbusy) { this.cagain = true; return; } if (!ids.length) return; this.cbusy = true; clearTimeout(this.ctimer); this.looked = Date.now(); const was = this.cface(); let dirty = false; const next = {};
    try {
      for (const id of ids) { const x = this.rows()[id]; if (x && x.stop) { try { await this.call('link_stop', { p_key: x.key, p_wipe: false }); } catch (e) { if (e !== 'no') throw e; } const r = this.rows(); delete r[id]; this.keepRows(r); } }
      const live = ids.filter(id => (this.rows()[id] || {}).key && !this.rows()[id].stop), news = {};
      for (let i = 0; i < live.length; i += 50) { const part = live.slice(i, i + 50), j = await this.call('link_look', { p_keys: part.map(id => (this.rows()[id] || {}).key || '') }); part.forEach((id, n) => { news[id] = (Array.isArray(j) && j[n]) || {}; }); }
      for (const id of live) {
        let x = this.rows()[id]; const n = news[id]; if (!x || x.stop) continue; if (n.s === 'none') { this.over(id, 'gone'); continue; }
        if (n.s === 'on' && (!x.on || num(n.r) > num(x.rev)) || n.s === 'stopped') {
          let rev = num(x.rev); for (let t = 0; t < 80; t++) {
            const j = await this.call('link_days', { p_key: x.key, p_since: rev }); x = this.rows()[id]; if (!x || x.stop) break; if (j.state === 'stopped') { dirty = this.over(id, j.by, j.wipe) || dirty; delete next[id]; break; } if (j.state !== 'on') break;
            if (!x.on) { if (!Share.validId(j.id) || j.id === Data.profile.id) break; this.begun(id, j.id, Share.str(j.name, 60)); x = this.rows()[id]; Log.as(Share.str(j.name, 60) || 'Client', () => Log.add({ g: 'coach', h: 'Joined with your invite' })); }
            const got = this.daysIn(x.id, j); dirty = dirty || got.n > 0 || got.named; rev = num(j.rev); next[id] = { rev, got: Object.assign((next[id] || x).got || {}, got.days), last: j.at ? Date.parse(j.at) || Date.now() : x.last }; if (!j.more) break;
          }
        }
        x = this.rows()[id]; const c = x && x.on && !x.stop && !x.ended && Share.has(x.id) ? Share.clients[x.id] : null, owed = c ? this.owed(c).slice(0, 50) : [];
        if (owed.length) { const j = await this.call('link_note', { p_key: x.key, p_notes: owed.map(q => ({ id: q.id, v: { date: q.date, exercise: q.exercise, set: q.set, text: q.text, at: q.at } })), p_name: Data.profile.name || '' }); if (j.state === 'on') { owed.forEach(q => { q.sent = true; }); dirty = true; if (this.owed(c).length) this.csoon(100); } }
      }
      this.cerr = '';
    } catch (e) { if (typeof e !== 'string') throw e; this.cerr = e === 'no' ? 'far' : e; }
    finally {
      if (dirty) this.full = !this.store(); if (!this.full) Object.entries(next).forEach(([id, f]) => { if ((this.rows()[id] || {}).key) this.row(id, f); });      // "I have these" is only written down once they are really kept
      this.cbusy = false; if (this.cagain) { this.cagain = false; this.csoon(50); } if (dirty || was !== this.cface()) this.cpaint();
    }
  },
  // One client's changes. A day is kept without its empty fields, and without "last time" when that day is here already: many clients fit that way.
  daysIn(cid, j) {
    const c = Share.clients[cid] || (Share.clients[cid] = { id: cid, name: '', days: {}, notes: [] }), l = (Array.isArray(j.days) ? j.days : []).filter(x => x && /^20\d\d-\d\d-\d\d$/.test(x.d || '')), nm = Share.str(j.name, 60), days = {}, named = !!nm && nm !== c.name; if (named) c.name = nm; let n = 0;
    l.forEach(x => { if (x.d === SDAY) { const s = x.v ? Share.cleanStart(x.v.start) : null; if (s) c.start = s; else delete c.start; days[SDAY] = s ? 1 : 0; n++; return; } if (x.d === PDAY) { const s = x.v ? Follow.clean(x.v.plan) : null; delete c.days[PDAY]; Follow.got(c, s); days[PDAY] = s ? 1 : 0; n++; return; } const d = x.v ? Share.cleanDay(Object.assign({}, x.v, { date: x.d })) : null; if (d) { c.days[x.d] = Share.slim(d); days[x.d] = 1; n++; } else if (x.v == null) { days[x.d] = 0; if (c.days[x.d]) { delete c.days[x.d]; n++; } } });
    l.forEach(x => { const d = c.days[x.d]; if (d) d.workouts.forEach(w => w.exercises.forEach(e => { if (e.previous && Share.prev(c, x.d, e.name)) delete e.previous; })); });
    Share.renamed(c, Share.cleanNames(j.names)); if (n) c.gotAt = new Date().toISOString(); return { n, days, named };
  },
  // Full phone: the oldest days that came by themselves make room, never the last 60 days, a hand-sent day or a note.
  store() {
    for (let t = 0; t < 12; t++) { if (Share.saveClients()) return true; const old = []; Object.values(this.rows()).forEach(x => { const c = x.on && Share.has(x.id) ? Share.clients[x.id] : null; if (c) Object.keys(c.days).forEach(k => { if ((x.got || {})[k] && k < back(TODAY(), 60)) old.push([k, c]); }); }); if (!old.length) return false; old.sort((a, b) => a[0] < b[0] ? -1 : 1).slice(0, Math.max(5, Math.ceil(old.length / 8))).forEach(([k, c]) => { delete c.days[k]; }); }
    return false;
  },
  over(id, by, wipe) {                               // they stopped, or the link is gone
    const x = this.rows()[id]; if (!x) return false; if (!x.on) { const r = this.rows(); delete r[id]; this.keepRows(r); return false; } const c = Share.has(x.id) ? Share.clients[x.id] : null; let n = 0;
    if (wipe && c) Object.keys(x.got || {}).forEach(k => { if (x.got[k] && c.days[k]) { delete c.days[k]; n++; } if (k === SDAY && x.got[k] && c.start) { delete c.start; n = n || 1; } if (k === PDAY && x.got[k] && c.plan) { delete c.plan; delete c.pnew; n = n || 1; } }); this.row(id, { ended: by || 'gone', at: Date.now(), wiped: n, got: {}, inv: '' }); Log.as((c || {}).name || 'Client', () => Log.add({ g: 'coach', h: by === 'gone' ? 'The link was closed' : `Stopped sharing${n ? ` and took back ${plural(n, 'day')}` : ''}` })); return n > 0;
  },
  drop(client) { const r = this.rows(); let n = 0; Object.keys(r).forEach(k => { if (r[k].id !== client) return; n++; if (r[k].ended) delete r[k]; else r[k] = { key: r[k].key, stop: Date.now() }; }); this.keepRows(r); if (n) this.csoon(0); },
  // Everything erased: both sides are closed at the database too. With no signal, only what is needed to close them stays.
  async forget() { const o = this.me(), r = this.rows(); this.keep(o && !o.ended && (o.on || o.until || o.stop) ? { key: o.key, stop: Date.now() } : null); Object.keys(r).forEach(k => { if (r[k].ended) delete r[k]; else r[k] = { key: r[k].key, stop: Date.now() }; }); this.keepRows(r); for (let i = 0; i < 60 && (this.busy || this.cbusy); i++) await new Promise(f => setTimeout(f, 100)); await this.go(); await this.look(); return !this.me() && !Object.keys(this.rows()).length; },

  // --- what the screens say ---------------------------------------------------------------------------------------------------
  face() { const o = this.me(); return o ? [this.err, !!o.on, o.ended, !!o.stop, o.at, o.rev, Share.notes.length].join() : ''; }, cface() { return this.cerr + this.full + Object.values(this.rows()).map(x => [!!x.on, x.ended, x.rev, x.stop].join()).join(); },
  free: () => (!S.sheet || /^l(share|wait|one)$/.test(S.sheet)) && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || ''),
  paint() { const e = $('#lsent'); if (e) e.textContent = sentLine(); else if (this.free() && /^(home|you)$/.test(S.view)) render(); }, cpaint() { if (this.free() && (S.view === 'clients' && !S.find || S.view === 'home' && Follow.all().length)) render(); },
  wake() { if (document.hidden) return; this.tries = 0; this.go(); if (Date.now() - this.looked > 15e3) this.look(); }
};
const LERR = { far: 'No connection right now. It goes by itself when there is.', full: 'The database has no room for more.', many: 'Too many at once. It tries again later.', no: 'This invite was used or is too old. Ask for a new one.' };
const coachIs = () => { const o = Live.me(), c = o && o.coach || Data.profile.coach; return (c && c.name) || 'your coach'; }, Cap = s => s.replace(/^./, x => x.toUpperCase());
const sentLine = () => { const o = Live.me(); if (!o) return ''; const n = Live.waits(); return n ? Live.err ? `${plural(n, 'day')} ${n === 1 ? 'waits' : 'wait'} here. ${LERR[Live.err]}` : `Sending to ${coachIs()}…` : `${Cap(coachIs())} has everything${o.at ? `. Last sent ${day2(o.at)}` : ''}`; };
const shareCell = () => { const o = Live.me(); return cell('Share with my coach automatically', !o || o.stop || !o.on && !o.until && !o.ended ? 'Every finished workout, and their notes back' : o.ended ? 'It has ended. Tap to see' : !o.on ? 'Your invite waits for them' : esc(sentLine()), 'data-a="lshare"', o && o.on && !o.ended && !o.stop ? '<em>On</em>' : ''); };
const inviteLeft = u => { const t = new Date(u); return isNaN(t) ? '' : t < Date.now() ? '' : dayOf(ymd(t)); };
const bodyCk = on => check('lbody', 'body', on, 'Body weight, sleep and protein', on ? 'They go too, with water, cardio and measurements' : 'Off, so they stay on this phone'), fromSeg = all => `${seg([['1', 'Everything I saved'], ['', 'From today']], all ? '1' : '', 'lfrom', 'Which workouts')}`;
const sendBox = (t, ready) => `<div class="out">${ready ? esc(t) + '(the invite)' : 'Getting it ready…'}</div><div class="act">${navigator.share && !inClaude() ? `<button class="go two" data-a="lcopy"${off(!ready, 'Still getting the message ready.')}>Copy</button><button class="go" data-a="lsend"${off(!ready, 'Still getting the message ready.')}>Share</button>` : `<button class="go" data-a="lcopy"${off(!ready, 'Still getting the message ready.')}>Copy the message</button>`}</div>`;
SHEETS.lshare = (a = {}) => {
  const o = Live.me(), nm = coachIs(), err = a.err ? `<p class="bkp er mt8" role="alert">${esc(a.err)}</p>` : '';
  if (o && o.stop) return { cls: '', h: `${hd('Sharing is off')}<p class="fp">Nothing more goes out. There’s no connection right now, so it’s closed at the database as soon as there is.</p><button class="go" data-a="close">Done</button>` };
  if (o && o.on && !o.ended) return { cls: 'tall-p', h: `${hd(`${esc(Cap(nm))} sees your workouts`)}<p class="${Live.err ? 'bkp er' : 'gap1'}" id="lsent">${esc(sentLine())}</p><p class="fp">Finish a workout and it’s on their phone. Change or delete it, and theirs follows. Your plan is there too, so they can train the same one with their own weights. Their notes show on your home screen when you open ${BRAND.name}.</p><div class="card ls">${bodyCk(o.body)}</div><p class="mute sm">${o.all ? 'What was saved before is shared too, your starting numbers with it.' : `Shared from ${dayOf(o.since)} on. Older workouts stay here.`} Photos and videos never go.</p>${o.all ? '' : '<button class="go two" data-a="lall">Share the older ones too</button>'}<button class="plain" data-a="lstop">Stop sharing</button>` };
  if (o && o.until && !o.on && !o.ended) { const left = inviteLeft(o.until); return { cls: 'tall-p', h: left ? `${hd('Send it to your coach')}<p class="fp">Once they open it, you’re linked. It works once, until ${left}.</p>${sendBox(a.text || '', a.msg)}<p class="mute sm">Whoever opens it first sees your workouts, so send it to your coach only.</p><button class="plain" data-a="lcancel">Take the invite back</button>` : `${hd('Your invite is too old')}<p class="fp">Nobody opened it in time, so nothing was shared.</p>${err}<button class="go"${a.wait ? ' disabled' : ''} data-a="lagain">Make a new one</button><button class="plain" data-a="lcancel">Leave it</button>` }; }
  const past = o && o.ended ? `<p class="bkp mt8">${o.ended === 'coach' ? `${esc(Cap(nm))} ended the sharing.` : 'The link was closed.'} Nothing goes out now.</p>` : '', need = !Live.by() || a.code != null;
  return { cls: 'tall-p', h: `${hd('Share with your coach')}<p class="fp">Every workout you finish shows on their phone by itself, and their notes come back here. You can stop at any time.</p>${past}${Data.profile.name ? '' : `<label class="fl gap">Your name<input id="lname" type="text" autocomplete="name" enterkeyhint="done" maxlength="60" placeholder="So they know who it is" value="${esc(a.name || '')}"></label>`}
  <h3>Which workouts</h3>${fromSeg(a.all)}${a.all ? '<p class="mute sm">Every workout saved here, and the numbers you started from.</p>' : ''}<h3>Also share</h3><div class="card ls">${bodyCk(a.body)}</div><p class="mute sm">Your notes on the exercises go with the workouts, and your plan: exercises and number of sets. Photos and videos never go.</p>${need ? `<label class="fl mt8">Your ${BRAND.name} code<input id="lcode" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="Paste it here" value="${esc(a.code || '')}"></label><p class="mute sm">No code? Ask your coach for an invite instead. You only open it.</p>` : ''}${err}<button class="go"${a.wait ? ' disabled' : ''} data-a="lmake">${a.wait ? 'Wait…' : 'Make the invite'}</button><p class="mute sm0">What you share is kept in ${BRAND.name}’s private database, so it can reach them.</p>` };
};
SHEETS.lstop = (a = {}) => ({ cls: '', h: `${hd('Stop sharing?')}<p class="fp">${esc(Cap(coachIs()))} gets nothing more, from this moment. What is in the database is deleted.</p><p class="fp">What already reached their phone stays there, unless you ask for it back.</p><div class="card ls">${check('lwipe', '', a.wipe, 'Take it back from their app too', 'It goes the next time they open ' + BRAND.name + ' with a connection')}</div><button class="go" data-a="lstopok">Stop sharing</button><button class="plain" data-a="close">Keep sharing</button>` });
// Opening an invite. In the browser on a phone, the copy on the home screen keeps its own data, so say so before the only use of the invite is spent.
const elsewhere = a => a.hash && Share.web() && !(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) ? `<p class="bkp mt8">Is ${COACH ? BRAND.name + ' Coach' : BRAND.name} on your home screen? That copy keeps its own data. Copy this, then open it there: ${COACH ? 'Clients, Paste an invite' : 'You, Open what I got'}.</p><button class="go two" data-a="lcode2">${a.copied ? 'Copied' : 'Copy it for the app'}</button>` : '';
SHEETS.ljoin = a => ({ cls: 'tall-p', h: `${hd(`Train with ${esc(a.from.name || 'this coach')}?`)}<p class="fp">Every workout you finish shows on their phone, and their notes come back here. You can stop at any time.</p>${elsewhere(a)}${Live.on() ? `<p class="bkp mt8">You share with ${esc(coachIs())} now. Joining this one stops that.</p>` : ''}<label class="fl gap">Your name<input id="lname" type="text" autocomplete="name" enterkeyhint="done" maxlength="60" value="${esc(a.name == null ? Data.profile.name : a.name)}"></label>
  <h3>Which workouts</h3>${fromSeg(a.all)}<h3>Also share</h3><div class="card ls">${bodyCk(a.body)}</div><p class="mute sm">Your plan goes too: workouts, exercises and number of sets. Photos and videos never go. What you share is kept in ${BRAND.name}’s private database, so it can reach them.</p>${a.err ? `<p class="bkp er mt8" role="alert">${esc(a.err)}</p>` : ''}<button class="go"${a.wait ? ' disabled' : ''} data-a="ljoinok">${a.wait ? 'Wait…' : 'Join and share'}</button><button class="plain" data-a="close">Not now</button>` });
SHEETS.ltake = a => { const c = Share.has(a.from.id) ? Share.clients[a.from.id] : null, n = c ? cDates(c).length : 0; return { cls: 'tall-p', h: `${hd(`${esc(a.from.name || 'A client')} shares their training`)}<p class="fp">Every workout they finish shows here by itself, and the notes you write go back to them.</p>${n ? `<p class="fp">You have ${plural(n, 'day')} from them already. They stay, and no day shows twice.</p>` : ''}${elsewhere(a)}${Data.profile.name ? '' : `<label class="fl gap">Your name<input id="lname" type="text" autocomplete="name" enterkeyhint="done" maxlength="60" placeholder="They see it on your notes" value="${esc(a.name || '')}"></label>`}${a.err ? `<p class="bkp er mt8" role="alert">${esc(a.err)}</p>` : ''}<button class="go"${a.wait ? ' disabled' : ''} data-a="ltakeok">${a.wait ? 'Wait…' : 'Add them'}</button><button class="plain" data-a="close">Not now</button>` }; };
// A coach's invites that nobody has opened yet, under the list of clients.
const pendList = () => { const l = Object.entries(Live.rows()).filter(([, x]) => !x.on && !x.ended && !x.stop && (x.used || x.fs) && x.until && x.fs !== 'sent').sort((a, b) => b[1].at - a[1].at); return l.length ? `<h3>Invited</h3><div class="card ls">${l.map(([id, x]) => x.ask ? waitRow(Object.assign({ lid: id }, x)) : cell(`Sent ${day2(x.at)}`, inviteLeft(x.until) ? `Works until ${inviteLeft(x.until)}` : 'Too old now', `data-a="lone" data-id="${id}"`)).join('')}</div>` : ''; };
SHEETS.lone = ({ id }) => ({ cls: '', h: `${hd('An invite')}<p class="fp">Nobody has opened it yet.</p><button class="go" data-a="close">Leave it</button><button class="plain" data-a="lonedel" data-id="${id}">Take it back</button>` });
const liveNote = c => { const x = Live.of(c.id); if (!x) return ''; if (x.ended) return `<p class="bkp lnt">${x.ended === 'athlete' ? `${esc(c.name || 'They')} stopped sharing.${x.wiped ? ` ${plural(x.wiped, 'day')} went with it.` : ''}` : 'The link was closed.'} What’s here stays on this phone.</p>`; return `<p class="mute sm0 lnt">${Live.full ? 'This phone is full, so new days can’t be kept.' : Live.cerr ? LERR.far.replace('It goes', 'New days come') : `Comes by itself${x.last ? `. Last ${day2(x.last)}` : ', nothing yet'}`}</p>`; };
const nameKept = () => { const i = $('#lname'), v = i && i.value.trim().slice(0, 60); if (v && v !== Data.profile.name) { Data.profile.name = v; Data.saveProfile(); } return Data.profile.name; }, holdL = () => { const n = $('#lname'), c = $('#lcode'); if (n) S.arg.name = n.value; if (c) S.arg.code = c.value; };
async function invText(a) {                        // the person's own invite as a message, ready before the tap
  const o = Live.me(); if (!o || !o.inv || o.on || !o.until) return; a.text = `${Data.profile.name || 'I'} ${Data.profile.name ? 'wants' : 'want'} to share their training with you on ${BRAND.name}. Tap the link to say yes. If ${BRAND.name} Coach is on your home screen, copy this whole message, then in the app tap Clients, Paste an invite:\n`; const code = await Share.pack('l', { v: 1, from: { id: Data.profile.id, name: Data.profile.name }, k: o.inv }); a.msg = a.text + Share.link(code); if (S.sheet === 'lshare' && S.arg === a) render();
}
Object.assign(act, {
  lshare() { openS('lshare', { all: true }); invText(S.arg); Live.go(); },
  lbody() { holdL(); const o = Live.me(); if (S.sheet === 'lshare' && Live.on()) { o.body = !o.body; Live.keep(o); Log.add({ g: 'coach', h: 'Body weight, sleep and protein for your coach', b: o.body ? 'Off' : 'On', n: o.body ? 'On' : 'Off' }); if (Live.busy) Live.again = true; else Live.soon(0); } else S.arg.body = !S.arg.body; render(); },
  lfrom(e) { holdL(); S.arg.all = !!e.v; render(); }, lwipe() { S.arg.wipe = !S.arg.wipe; render(); },
  async lmake() {
    const a = S.arg; holdL(); const code = a.code ? a.code.toUpperCase().replace(/[^0-9A-Z]/g, '') : ''; if (!nameKept()) { a.err = 'Type your name first, so they know who it is.'; return render(); } if (!Live.by() && code.length !== 24) { a.err = 'That isn’t a whole code. It has 24 letters and numbers.'; return render(); } drop(); a.err = ''; a.wait = 1; render();
    try { await Live.make({ since: TODAY(), all: !!a.all, body: !!a.body }, code); Log.add({ g: 'coach', h: 'Made an invite for your coach' }); S.arg === a && (S.arg = {}, render(), invText(S.arg)); }
    catch (e) { Live.err = ''; if (S.arg === a) { a.wait = 0; if (e === 'no') a.code = a.code || ''; a.err = e === 'no' ? (code ? 'This code was used or is too old.' : 'This phone can’t make an invite by itself. Paste a code, or ask your coach for an invite.') : e === 'far' ? 'No connection. Try again when there is.' : LERR[e]; render(); } }
  },
  async lagain() { const a = S.arg, o = Live.me(), inv = Cloud.secret('i'); a.wait = 1; render(); try { const j = await Live.call('link_invite', { p_key: o.key, p_invite: inv }); Live.keep(Object.assign(Live.me(), { inv, until: j.until })); S.arg = {}; render(); invText(S.arg); } catch (e) { if (e === 'no') { Live.keep(null); S.arg = {}; } else { a.wait = 0; a.err = 'No connection. Try again when there is.'; } render(); } },
  lcancel() { Live.stop(false); act.close(); toast('The invite is off'); },
  async lcopy() { if (await copy(S.arg.msg)) toast('Copied. Paste it in WhatsApp'); }, async lsend() { try { await navigator.share({ text: S.arg.msg }); } catch (e) { if (e && e.name !== 'AbortError') act.lcopy(); } },
  async lcode2() { const a = S.arg; if (await copy(Share.link(a.pk))) { holdL(); a.copied = 1; render(); } },
  lall: () => ask('Share the older workouts too?', `${Cap(coachIs())} gets every workout saved here, and the numbers you started from.`, 'Share them', () => { const o = Live.me(); if (o) { o.all = true; Live.keep(o); } Log.add({ g: 'coach', h: 'Shared the older workouts too' }); if (Live.busy) Live.again = true; else Live.soon(0); act.close(); }),
  lstop: () => openS('lstop', {}), lstopok() { const w = S.arg.wipe; Live.stop(w); S.sheet = null; S.back = null; render(); toast('Sharing is off'); },
  async ljoinok() {
    const a = S.arg; holdL(); if (!nameKept()) { a.err = 'Type your name first, so they know who it is.'; return render(); } drop(); a.err = ''; a.wait = 1; render();
    try { await Live.join(a.k, a.from, { since: TODAY(), all: !!a.all, body: !!a.body }); if (S.arg === a) { S.sheet = null; S.back = null; } render(); toast(`You train with ${a.from.name || 'your coach'}`); } catch (e) { if (S.arg === a) { a.wait = 0; a.err = e === 'far' ? 'No connection. Try again when there is.' : LERR[e] || LERR.far; render(); } }
  },
  async ltakeok() {
    const a = S.arg; holdL(); if (!nameKept()) { a.err = 'Type your name first. They see it on your notes.'; return render(); } drop(); a.err = ''; a.wait = 1; render(); if (Data.profile.role !== 'coach') { Data.profile.role = 'coach'; Data.saveProfile(); }
    try { await Live.take(a.k, a.from); if (S.arg === a) { S.sheet = null; S.back = null; S.client = a.from.id; S.all = false; S.view = 'clients'; } render(); toast(`${a.from.name || 'They'} ${a.from.name ? 'is' : 'are'} linked`); Live.look(); } catch (e) { if (S.arg === a) { a.wait = 0; a.err = e === 'far' ? 'No connection. Try again when there is.' : LERR[e] || LERR.far; render(); } }
  },
  lone: e => openS('lone', { id: e.id }), lonedel(e) { const r = Live.rows(); if (r[e.id]) { r[e.id] = { key: r[e.id].key, stop: Date.now() }; Live.keepRows(r); Live.csoon(0); } act.close(); toast('The invite is off'); },
  lunlink() { const c = Share.clients[S.client]; ask(`Stop the updates from ${c.name || 'this client'}?`, 'Their new workouts stop coming, and what is in the database is deleted. What’s here stays.', 'Stop them', () => { Live.drop(c.id); Log.add({ g: 'coach', h: `Stopped the updates from ${c.name || 'a client'}` }); S.sheet = null; S.back = null; render(); }); }
});
// Any save that can change a day sends it on; hiding the app sends at once, because the phone may close it.
const save1 = Store.set; Store.set = function (k, v) { const ok = save1.call(this, k, v); if (/^kinetic_(sessions|supps|custom_templates|axis_settings|axis_profile)$/.test(k)) Live.nudge(); return ok; };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Live.on() && !Live.busy && Live.waits()) Live.go(); } else Live.wake(); }); window.addEventListener('online', () => Live.wake());
setInterval(() => { if (document.hidden) return; const o = Live.me(); if (o && !o.ended && (o.until || o.on) && !Live.busy) Live.go(); if (S.view === 'clients' || Object.values(Live.rows()).some(x => x.stop)) Live.look(); }, 6e4);
