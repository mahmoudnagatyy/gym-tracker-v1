// cloud.js: the strap's numbers without copying. When Zepp closes, an iPhone Shortcut reads sleep, resting heart rate and HRV from Health and sends
// them to the person's own private database; this file fetches them and fills the day. Only those three kinds of number ever go there.
// The address and key below are public by design: they open nothing. Reading needs a long secret this phone made, which lives under its own name in this
// browser only: not in settings, so never in a backup, a coach's day, the action log or the code. The Shortcut has another one, that can only add.
// It never takes the place of a number the person typed or cleared.
const CLOUD = { url: 'https://duaickutxgbozrngxbvl.supabase.co', key: 'sb_publishable_w7inohfLYbRML2ElmRCRXw_u0Ys47Y9' };
const Cloud = {
  K: NS('axis_strap_link'), err: '', why: '', busy: false, last: 0, tries: 0, timer: 0,
  get() { try { const o = JSON.parse(localStorage.getItem(this.K)); return o && o.key ? o : null; } catch (e) { return null; } },
  put(o) { try { o ? localStorage.setItem(this.K, JSON.stringify(o)) : localStorage.removeItem(this.K); return true; } catch (e) { return false; } },
  secret(p) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(160)); let s = ''; for (const x of b) if (x < 224 && s.length < 40) s += a[x % 56]; return p + s; },     // 224 = 4 x 56, so every letter is as likely
  async call(fn, args) {                           // throws 'no' (the secret isn't known there) or 'far'
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); let r, j;
    try { r = await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: c.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }); j = await r.json().catch(() => null); }
    catch (e) { throw 'far'; } finally { clearTimeout(t); }
    this.why = !r.ok && j && j.message || ''; if (!r.ok) throw r.status === 401 && j && /not in use/.test(j.message || '') ? 'no' : 'far'; return j;
  },
  async open(invite) {                             // the secrets are kept before the call, so a lost answer can be asked for again with the same ones
    const w = this.get() || {}, o = w.key && !w.on ? w : { key: this.secret('r'), code: this.secret('w') }; if (!this.put(o)) throw 'full';
    try { await this.call('strap_open', { p_invite: invite, p_key: o.key, p_code: o.code }); } catch (e) { if (e === 'no') this.put(null); throw e; } this.put(Object.assign(o, { on: Date.now() })); this.err = '';
  },
  async forget() { const o = this.get(); clearTimeout(this.timer); this.put(null); this.err = ''; if (!o || !o.on) return true; try { await this.call('strap_delete', { p_key: o.key }); return true; } catch (e) { return e === 'no'; } },
  linked() { const o = this.get(); return !!(o && o.on); },
  // Fills days from what came. A value already handed over once is not put back: if it differs now, the person changed it.
  fill(lines) {
    const by = Strap.nights(lines), put = []; Object.keys(by).sort().forEach(k => { const r = recOf(k), z = r.z || {}; SROW.forEach(([f]) => { const v = by[k][f]; if (v && v !== num(z[f]) && !Strap.typed(r, f)) put.push([k, f, v]); }); }); if (!put.length) return 0;
    Log.as('Your strap', () => { put.forEach(([k, f, v]) => { const r = recFor(k); r.z = Object.assign({}, r.z, { [f]: v }); r[f] = v; }); keepDay(); }); return put.length;
  },
  newest(lines) { const by = Strap.nights(Array.isArray(lines) ? lines : []); return Object.keys(by).filter(k => by[k].sl).sort().pop() || ''; },        // the last day the database has a night for
  async pull(again) {
    const o = this.get(); if (!o || !o.on || this.busy) return; if (!again && Date.now() - this.last < 3e4) return; if (!again) this.tries = 0; this.busy = true; this.last = Date.now(); clearTimeout(this.timer); let n = 0, was = this.err, sent = o.sent || '';
    try { const j = await this.call('strap_read', { p_key: o.key, p_days: 14 }), now = this.get(); if (!now || now.key !== o.key) return; n = this.fill(Array.isArray(j.lines) ? j.lines : []); this.err = ''; this.put(Object.assign(now, { sent: j.sent_at || '', night: this.newest(j.lines), got: Date.now() })); sent = sent !== (j.sent_at || ''); }
    catch (e) { this.err = e === 'no' ? 'no' : 'far'; sent = false; } finally { this.busy = false; }
    // Zepp was closed a moment ago and the Shortcut is still sending: look again a few times while today is still empty.
    if (!this.err && !num((recOf(TODAY()).z || {}).sl) && new Date().getHours() >= 4 && this.tries < 5 && !document.hidden) this.timer = setTimeout(() => this.pull(true), [8, 12, 20, 40, 90][this.tries++] * 1000);
    if ((n || sent || was !== this.err || again === 'show') && (!S.sheet || S.sheet === 'slink') && S.view !== 'log' && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) render();
  },
  when() { const o = this.get(), t = o && o.sent ? new Date(o.sent) : null; if (!t || isNaN(t)) return ''; const k = ymd(t); return `${k === TODAY() ? 'today' : k === back(TODAY(), 1) ? 'yesterday' : dayOf(k)}, ${hm(+t)}`; }
};
const CERR = { no: 'This link was closed or replaced. Set it up again with a new invite.', far: 'I can’t reach your database right now. I’ll try again when you open ' + BRAND.name + '.' };
// Says apart: the shortcut never ran, it stopped running, or it runs and Health has no night (strap off, or Zepp not saving there).
const cloudLine = () => {
  const o = Cloud.get(); if (Cloud.err) return CERR[Cloud.err]; if (!o.sent) return 'Connected, and nothing has arrived yet.'; const ran = `Last checked ${Cloud.when()}`, day = o.night === back(TODAY(), 1) ? 'yesterday' : o.night && dayOf(o.night);
  if (Date.now() - new Date(o.sent) > 36 * 36e5) return `Nothing has arrived since ${Cloud.when()}. Open Zepp, then close it.`; if (o.night === TODAY()) return `Last night came in by itself. ${ran}.`;
  return `${o.night ? `The last night in Health is ${day}` : 'Health has no nights from the last week'}. If you wore the strap since, open Zepp and let it sync. ${ran}.`;
};
SHEETS.slink = (a = {}) => {
  const o = Cloud.get(), st = l => l.map(([x, y], i) => `<div class="kv stpr"><b class="no">${i + 1}</b><span><strong>${x}</strong>${y}</span></div>`).join('');
  if (!o || !o.on || Cloud.err === 'no') return { cls: 'tall-p', h: `${hd('Zepp by itself')}<p class="fp">Close Zepp in the morning, and last night is already in ${BRAND.name}.</p>${a.err || Cloud.err === 'no' ? `<p class="bkp er mt8">${esc(a.err || CERR.no)}</p>` : ''}<label class="fl mt8">Your invite<input id="sinv" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="Paste it here" data-go="slinkok" value="${esc(a.t || '')}"></label><p class="mute sm">It works once, on this phone.</p><button class="go"${a.wait ? ' disabled' : ''} data-a="slinkok">${a.wait ? 'Wait…' : 'Connect'}</button>
    <h3>Where the numbers go</h3><p class="fp">Sleep, resting heart rate and HRV go to your own private database. Everything else stays on this phone.</p><button class="plain" data-a="strapset">Copy and paste instead</button>` };
  const gap = !Cloud.err && o.sent && o.night !== TODAY(), help = '<button class="go two" data-a="szepp">Night missing in Health?</button>';
  return { cls: 'tall-p', h: `${hd('Zepp by itself')}<p class="${Cloud.err ? 'bkp er' : 'gap1'}">${cloudLine()}</p><button class="go two" data-a="slinknow">${Cloud.busy ? 'Looking…' : 'Look now'}</button>${gap ? help : ''}
    <h3>Shortcut, once</h3>${st([['Copy your code', 'The shortcut asks for it when you add it.'], ['Add the AXIS strap shortcut', 'Paste the code, then Add Shortcut.'], ['Run it once on your iPhone', 'Allow Health, and Always Allow for the sending.']])}<button class="go two" data-a="slinkcopy">${a.copied ? 'Copied' : 'Copy your code'}</button>
    <h3>Automation, once</h3>${st([['Shortcuts, Automation, New', 'Pick App, then Zepp.'], ['Is Closed, Run Immediately', 'Turn Is Opened off.'], ['Pick AXIS strap', 'From then on it runs when you close Zepp.']])}<p class="mute sm">Your phone has to be unlocked, because Health is closed while it’s locked. Zepp also has to save its sleep in Apple Health.</p>${gap ? '' : help}
    <button class="plain" data-a="slinknew">Make a new code</button><button class="plain" data-a="slinkoff">Disconnect and delete them there</button>` };
};
SHEETS.szepp = () => ({ cls: 'tall-p', h: `${hd('Zepp to Health')}<p class="fp">If Zepp shows a night that the Health app doesn’t, the link between them has stopped. Go in this order, and look in Health after each one.</p>${[['Open Zepp and pull down', 'It saves to Health only after it syncs with the strap.'], ['Health, your photo, Apps, Zepp', 'Turn on Sleep, Heart Rate and what else is there. If they’re on, turn them off, then on.'], ['Zepp, Profile, Add accounts, Apple Health', 'Turn each type off, then on.'], ['Settings, General, Background App Refresh', 'Turn it on for Zepp.'], ['Restart the iPhone and update Zepp', 'Then sync once more.']].map(([x, y], i) => `<div class="kv stpr"><b class="no">${i + 1}</b><span><strong>${x}</strong>${y}</span></div>`).join('')}
  <h3>Nights already missed</h3><p class="fp">They usually stay in Zepp. You can put the hours in yourself: in Body, go back to that day, then Sleep.</p><p class="mute sm">Some straps don’t give Health their HRV or resting heart rate at all.</p><button class="go" data-a="close">Back</button>` });
Object.assign(act, {
  szepp: () => openS('szepp'),
  slink() { openS('slink', {}); Cloud.pull(true); },
  async slinkok() {
    const t = $('#sinv').value.trim(), c = t.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (c.length !== 24) { S.arg = { t, err: 'That isn’t a whole invite. It has 24 letters and numbers.' }; return render(); } drop(); S.arg = { t, wait: 1 }; render();
    try { await Cloud.open(c); Log.add({ g: 'set', h: 'Connected your strap' }); if (S.sheet === 'slink') { S.arg = {}; render(); } Cloud.pull(true); }
    catch (e) { if (S.sheet === 'slink') { S.arg = { t, err: e === 'no' ? 'This invite was used or is too old. Ask for a new one.' : e === 'full' ? 'This browser can’t save anything right now.' : 'I can’t reach your database. Check the signal and try again.' }; render(); } }
  },
  slinknow() { Cloud.tries = 0; const p = Cloud.pull('show'); render(); return p; },
  async slinkcopy() { const o = Cloud.get(); if (await copy(o.code)) { S.arg = { copied: 1 }; render(); } else toast('I couldn’t copy it. Try again'); },
  slinknew: () => ask('Make a new code?', 'The code in your shortcut stops working at once. You paste the new one in it.', 'Make a new code', async () => { act.slink(); const o = Cloud.get(), n = Cloud.secret('w'); try { await Cloud.call('strap_code', { p_key: o.key, p_code: n }); Cloud.put(Object.assign(Cloud.get(), { code: n })); Log.add({ g: 'set', h: 'Made a new code for the strap shortcut' }); toast('New code ready. Copy it'); } catch (e) { toast('That didn’t work. Your old code still does'); } render(); }),
  slinkoff: () => ask('Disconnect and delete?', 'The strap numbers in your database are deleted. The ones already in ' + BRAND.name + ' stay.', 'Delete them there', async () => { const o = Cloud.get(); try { await Cloud.call('strap_delete', { p_key: o.key }); } catch (e) { if (e !== 'no') { act.slink(); return toast('I can’t reach your database, so nothing was deleted'); } } clearTimeout(Cloud.timer); Cloud.put(null); Cloud.err = ''; Log.add({ g: 'set', h: 'Disconnected your strap' }); act.close(); render(); toast('Disconnected'); })
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) Cloud.pull(); else clearTimeout(Cloud.timer); }); window.addEventListener('online', () => Cloud.pull());
