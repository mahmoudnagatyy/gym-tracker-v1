// strap.js: last night's numbers from a strap or watch, brought in by hand (cloud.js brings them by itself). A web app cannot read Zepp or Apple Health, so an iPhone Shortcut
// copies them from Health and the person pastes them here. Pasted text is data only: nothing in it is kept but the numbers found.
// It reads lines of "start | end | stage" for sleep, and the numbers after the words rest and hrv.
// Day record: sl (sleep, hours, the same number the buttons change), hr (resting heart rate), hv (HRV, ms), z { sl, hr, hv } = what came from the strap.
// Where sl is not z.sl, the person typed it, and a paste asks before taking its place.
const Strap = {
  up: /awake|in ?bed|[ée]veil|au lit|مستيقظ|استيقاظ|السرير|^[02]$/i,     // time in bed that isn't sleep
  date(t) {
    const m = /(\d{4})-(\d{1,2})-(\d{1,2})[T ,]+(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(Z|[+-]\d{2}:?\d{2})?/.exec(t); if (!m) return null; const [y, mo, d, h, mi] = m.slice(1, 6).map(Number);
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null; const off = !m[6] ? null : m[6] === 'Z' ? 0 : (m[6][0] === '-' ? -1 : 1) * (+m[6].slice(1, 3) * 60 + +m[6].slice(-2));
    return off == null ? +new Date(y, mo - 1, d, h, mi) : Date.UTC(y, mo - 1, d, h, mi) - off * 6e4;
  },
  read(text) {
    const o = { day: TODAY(), sl: 0, hr: 0, hv: 0, bed: 0, up: 0, n: 0, bad: 0 }, spans = [], num1 = { rest: [], hrv: [] }; let mode = '';
    String(text || '').slice(0, 2e5).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/٫/g, '.').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\u00a0\u202f]/g, ' ').split(/\r?\n/).slice(0, 5000).forEach(l => {
      l = l.trim(); const h = /^(sleep|rest|hrv)\b\s*:?\s*/i.exec(l); if (h) { mode = h[1].toLowerCase(); l = l.slice(h[0].length); } if (!l || /^axis$/i.test(l)) return;
      const p = l.split('|').map(x => x.trim()); if (p.length > 1) { const a = this.date(p[0]), b = this.date(p[1]); if (a && b && b > a && b - a <= DAY && b < Date.now() + 36e5) { if (!this.up.test(p[2] || '')) spans.push([a, b]); } else o.bad++; return; }
      const v = /^(\d{1,3}(?:[.,]\d+)?)(?![\d:\/-])/.exec(l), n = v && parseFloat(v[1].replace(',', '.')); if (n && mode === 'rest' && n >= 25 && n <= 150) num1.rest.push(n); else if (n && mode === 'hrv' && n >= 3 && n <= 400) num1.hrv.push(n); else o.bad++;
    });
    const by = {}; spans.forEach(s => { const k = ymd(new Date(s[0] + 6 * 36e5)); if (k <= TODAY()) (by[k] = by[k] || []).push(s); }); // a night runs from six to six, and belongs to the day you wake up
    const k = Object.keys(by).sort().pop(); if (k) { let ms = 0, end = 0; by[k].sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (b > end) { ms += b - Math.max(a, end); end = b; } }); const hr = Math.round(ms / 36e3) / 100; if (hr >= .5 && hr <= 18) Object.assign(o, { day: k, sl: hr, bed: by[k][0][0], up: end }); }
    o.hr = Math.round(num1.rest[0] || 0); o.n = num1.hrv.length; o.hv = o.n ? Math.round(num1.hrv.reduce((a, x) => a + x, 0) / o.n) : 0; return o;
  },
  nights(lines) {                                  // lines with a date each, as the database gives them -> { day: { sl, hr, hv } }
    const by = {}, at = k => by[k] = by[k] || { s: [], h: [], r: [] }, end = Date.now() + 36e5; lines.forEach(l => {
      const m = /^(sleep|rest|hrv) ([^|]+)\|([^|]+)(?:\|(.*))?$/.exec(String(l)); if (!m) return; const a = this.date(m[2]); if (!a || a > end) return; const wake = ymd(new Date(a + 6 * 36e5));
      if (m[1] === 'sleep') { const b = this.date(m[3]); if (b && b > a && b - a <= DAY && b < end && !this.up.test((m[4] || '').trim())) at(wake).s.push([a, b]); return; }
      const v = parseFloat(m[3]); if (m[1] === 'rest' && v >= 25 && v <= 150) at(ymd(new Date(a))).r.push([a, v]); if (m[1] === 'hrv' && v >= 3 && v <= 400) at(wake).h.push(v);
    });
    const out = {}; Object.keys(by).forEach(k => { if (k > TODAY()) return; const x = by[k], o = {}; let ms = 0, e = 0; x.s.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (b > e) { ms += b - Math.max(a, e); e = b; } }); const h = Math.round(ms / 36e3) / 100; if (h >= .5 && h <= 18) o.sl = h;
      if (x.r.length) o.hr = Math.round(x.r.sort((a, b) => a[0] - b[0]).pop()[1]); if (x.h.length) o.hv = Math.round(x.h.reduce((a, v) => a + v, 0) / x.h.length); if (o.sl || o.hr || o.hv) out[k] = o; }); return out;
  },
  typed: (r, k) => num(r[k]) > 0 && num((r.z || {})[k]) !== num(r[k]),
  usual(k, f) { const l = [...Array(14)].map((_, i) => num(recOf(back(k, i + 1))[f])).filter(Boolean); return l.length >= 5 ? Math.round(l.reduce((a, x) => a + x, 0) / l.length) : 0; }
};
const SROW = [['sl', 'Sleep', v => `${hrs(v)} h`], ['hr', 'Resting heart rate', v => `${v} bpm`], ['hv', 'HRV', v => `${v} ms`]], hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
function strapCard(k) {                            // under Sleep
  const r = recOf(k), on = Cloud.linked(), any = on || Object.keys(Data.supps).some(d => recOf(d).z), now = k === TODAY(); if (!any && !now) return '';
  if (!any) return `<div class="card pad"><div class="ch"><h2>From your strap</h2></div><p class="mute sm0">Sleep, resting heart rate and HRV from Zepp, through Apple Health.</p><div class="act"><button class="go two" data-a="slink">Set it up</button><button class="go two" data-a="strap">Paste</button></div></div>`;
  const row = ([f, t, w]) => { const v = num(r[f]), u = Strap.usual(k, f), d = v - u; return `<div class="kv"><span>${t}</span>${v && u ? `<small>${d ? `${Math.abs(d)} ${d > 0 ? 'over' : 'under'} your usual` : 'your usual'}</small>` : ''}<b>${v ? w(v) : '–'}</b></div>`; };
  return `<div class="card pad"><div class="ch"><h2>From your strap</h2><button class="tx" data-a="slink">${on ? 'Link' : 'No more pasting'}</button></div>${SROW.slice(1).map(row).join('')}${now && on ? `<p class="mute sm${Cloud.err ? ' er' : ''}">${cloudLine()}</p>` : now ? `<div class="act"><button class="go two" data-a="strap">${(r.z || {}).sl ? 'Paste again' : 'Paste last night'}</button></div>` : ''}</div>`;
}
SHEETS.strap = ({ t, o, on, err }) => {
  if (!o) return { cls: 'tall-p', h: `${hd('Paste from your strap')}<p class="mute">Run the shortcut, then paste here.</p><textarea id="stx" class="long" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="What the shortcut copied">${esc(t || '')}</textarea>${err ? `<p class="bkp er" role="alert">${err}</p>` : ''}<button class="go" data-a="strapread">Read it</button><button class="plain" data-a="strapset">Set up the shortcut</button>` };
  const r = recOf(o.day), sub = f => [f === 'sl' ? `${hm(o.bed)} to ${hm(o.up)}` : f === 'hv' && o.n > 1 ? `Average of ${o.n} readings` : '', Strap.typed(r, f) ? `You typed ${SROW.find(x => x[0] === f)[2](num(r[f]))}. Tick to replace it` : ''].filter(Boolean).join('. '), rows = SROW.filter(x => o[x[0]]);
  return { cls: '', h: `${hd(o.day === TODAY() ? 'Last night' : `Night before ${dayOf(o.day)}`)}${rows.map(([f, n, w]) => check('strapon', f, on[f], `${n}, ${w(o[f])}`, sub(f))).join('')}${o.bad ? `<p class="mute sm">${plural(o.bad, 'line')} I couldn’t read, left out.</p>` : ''}<button class="go" data-a="strapok"${off(!rows.some(x => on[x[0]]), 'Tick at least one of them first.')}>Put in ${o.day === TODAY() ? 'today' : dayOf(o.day)}</button><button class="plain" data-a="strapback">Paste something else</button>` };
};
const SFMT = 'yyyy-MM-dd HH:mm';
SHEETS.strapset = () => { const st = l => l.map(([a, b], i) => `<div class="kv stpr"><b class="no">${i + 1}</b><span><strong>${a}</strong>${b}</span></div>`).join(''); return { cls: 'tall-p', h: `${hd('Strap to ' + BRAND.name)}<p class="mute">Zepp gives its numbers to Apple Health. A shortcut copies them, and you paste them here.</p>
  <h3>In Zepp, once</h3>${st([['Profile, Add accounts, Apple Health', 'Turn on everything it offers. HRV shows only on some straps and versions.'], ['Look in the Health app', 'After a night, open Sleep there. If Zepp’s sleep isn’t in it, the shortcut has nothing to copy.']])}
  <h3>In Shortcuts, once</h3><p class="mute sm0">Make a new shortcut and add these in order.</p>${st([['Find Health Samples', 'Type is Sleep. Start Date is in the last 2 days.'], ['Repeat with Each', 'Over those Health Samples.'], ['Text, inside the repeat', `Repeat Item three times, as Start Date | End Date | Value. Set both dates to the custom format ${SFMT}`], ['Combine Text, after the repeat', 'Repeat Results, with New Lines.'], ['Find Health Samples', 'Type is Resting Heart Rate, in the last 2 days. Sort by Start Date, latest first. Limit 1.'], ['Find Health Samples', 'Type is Heart Rate Variability, in the last 1 day.'], ['Text', 'Three lines: the Combined Text, then the word rest and the result of step 5, then the word hrv and the result of step 6.'], ['Copy to Clipboard', 'The Text from step 7.']])}
  <button class="go two" data-a="strapfmt">Copy the date format</button><p class="mute sm">If iPhone refuses to share it, turn on Allow Sharing Large Amounts of Data in Settings, Apps, Shortcuts, Advanced.</p>
  <h3>Each morning</h3>${st([['Open Zepp', 'Wait until the strap has synced.'], ['Run the shortcut', 'Or let it run by itself: Shortcuts, Automation, App, Zepp, Is Closed, Run Immediately.'], ['Paste here', 'Check the numbers, then put them in.']])}<button class="go" data-a="strap">Paste</button>` }; };
Object.assign(act, {
  strapset: () => openS('strapset', {}),
  async strap() { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) {} const o = Strap.read(t); if (o.sl || o.hr || o.hv) return act.strapgot(o, t); openS('strap', {}); const x = $('#stx'); if (x) x.focus(); },
  strapgot(o, t) { const r = recOf(o.day), on = {}; SROW.forEach(([f]) => { if (o[f]) on[f] = !Strap.typed(r, f) || num(r[f]) === o[f]; }); S.sheet === 'strap' ? (S.arg = { t, o, on }, render()) : openS('strap', { t, o, on }); },
  strapread() { const t = $('#stx').value, o = Strap.read(t); if (o.sl || o.hr || o.hv) return act.strapgot(o, t); S.arg = { t: t.slice(0, 4000), err: t.trim() ? 'I can’t find sleep, rest or hrv in this. Run the shortcut again, then paste.' : 'Paste what the shortcut copied first.' }; render(); },
  strapon(e) { S.arg.on[e.k] = !S.arg.on[e.k]; render(); }, strapback() { S.arg = {}; render(); },
  strapok() { const { o, on } = S.arg; S.day = o.day === TODAY() ? null : o.day; S.sheet = null; withRings(() => { const r = recFor(o.day); r.z = Object.assign({}, r.z); SROW.forEach(([f]) => { if (on[f] && o[f]) r[f] = r.z[f] = o[f]; }); keepDay(); }); toast('Last night is in'); },
  async strapfmt() { toast(await copy(SFMT) ? 'Copied' : SFMT); }
});
