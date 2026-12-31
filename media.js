// media.js: a person's own technique photos, videos and links, kept per exercise.
// Files live in IndexedDB on this device (made for files, unlike localStorage). Day records and the coach's
// packets don't know this store exists: a file leaves only when the person sends that one file or saves a full backup.
//   meta: { id, ex: normalised exercise name, kind: 'photo'|'video'|'link', caption, thumb, type, size, url, secs, at }
//   blob: the file itself under the same id
const Media = {
  list: [], db: null, kept: true, mem: {}, MAX: 200 * 1024 * 1024,
  key: n => norm(n),
  open() {
    return this.opening = this.opening || new Promise(done => {
      try {
        const r = indexedDB.open(COACH ? 'kinetic_axis_coach_media' : 'kinetic_axis_media', 1);
        r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'id' }); r.result.createObjectStore('blob'); };
        r.onsuccess = () => { this.db = r.result; done(true); }; r.onerror = r.onblocked = () => { this.kept = false; done(false); };
      } catch (e) { this.kept = false; done(false); }
    });
  },
  tx(mode, fn) { return new Promise((ok, no) => { let out; const t = this.db.transaction(['meta', 'blob'], mode); t.oncomplete = () => ok(out && 'result' in out ? out.result : undefined); t.onerror = t.onabort = () => no(t.error || new Error('aborted')); out = fn(t.objectStore('meta'), t.objectStore('blob')); }); },
  async load() { if (await this.open()) try { this.list = (await this.tx('readonly', m => m.getAll())) || []; } catch (e) { this.list = []; } return this.list; },
  of(name) { const k = this.key(name); return this.list.filter(x => x.ex === k).sort((a, b) => a.at - b.at); },
  async put(meta, blob) {
    if (this.db) { await this.tx('readwrite', (m, b) => { if (blob) b.put(blob, meta.id); return m.put(meta); }); } else if (blob) this.mem[meta.id] = blob;
    const i = this.list.findIndex(x => x.id === meta.id); if (i < 0) this.list.push(meta); else this.list[i] = meta; return meta;
  },
  mb: n => Math.max(1, Math.round(n / 1048576)) + ' MB',
  async add(name, file) {
    const type = file.type || '', nm = file.name || '', video = /^video\//.test(type) || /\.(mov|mp4|m4v|webm)$/i.test(nm), photo = !video && (/^image\//.test(type) || /\.(jpe?g|png|heic|heif|webp|gif)$/i.test(nm));
    if (!video && !photo) return { err: 'That file is not a photo or a video.' };
    if (video && file.size > this.MAX) return { err: `That video is ${this.mb(file.size)}. The most is ${this.mb(this.MAX)}, so trim it in Photos and add it again.` };
    let blob = file, thumb = '', secs = 0;
    try { if (photo) { const s = await this.shrink(file); blob = s.blob; thumb = s.thumb; } else { const f = await this.frame(file); thumb = f.thumb; secs = f.secs; } } catch (e) { if (photo) return { err: 'I can’t open that picture. A screenshot of it will work.' }; }
    try { const e = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; if (e && e.quota && e.quota - e.usage < blob.size * 1.05) return { err: this.full() }; } catch (e) {}
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    await this.open();
    const meta = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ex: this.key(name), kind: video ? 'video' : 'photo', caption: '', thumb, type: blob.type || type, size: blob.size, secs, at: Date.now() };
    try { return { item: await this.put(meta, blob) }; } catch (e) { return { err: e && e.name === 'QuotaExceededError' ? this.full() : 'The phone didn’t keep that file. Try again, or a shorter video.' }; }
  },
  full: () => 'This phone has no room left for ' + BRAND.name + ' files. Delete a video here, then add it again.',
  site(u) { const h = u.hostname.replace(/^(www|m|vm|vt)\./, ''); return /tiktok/.test(h) ? 'TikTok' : /youtu/.test(h) ? 'YouTube' : /instagram/.test(h) ? 'Instagram' : h; },
  async addLink(name, text) {
    const m = /https?:\/\/[^\s"'<>]+/i.exec(text || '') || /^(?:www\.)?[a-z0-9-]+\.[a-z]{2,}\/[^\s"'<>]+/i.exec((text || '').trim()); let u; try { u = new URL(/^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0]); } catch (e) { return { err: 'Paste the whole link, like the one Share gives you in TikTok or YouTube.' }; }
    if (!/^https?:$/.test(u.protocol)) return { err: 'That link can’t be opened.' }; await this.open();
    try { return { item: await this.put({ id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ex: this.key(name), kind: 'link', caption: '', thumb: '', url: u.href, type: this.site(u), size: 0, at: Date.now() }) }; } catch (e) { return { err: this.full() }; }
  },
  async file(id) { if (this.mem[id]) return this.mem[id]; if (!this.db) return null; try { return await this.tx('readonly', (m, b) => b.get(id)); } catch (e) { return null; } },
  ext(x) { const m = /(?:image|video)\/([a-z0-9]+)/.exec(x.type || ''), e = m ? m[1] : ''; return { jpeg: 'jpg', quicktime: 'mov', 'x-m4v': 'm4v' }[e] || e || (x.kind === 'video' ? 'mp4' : 'jpg'); },
  fileName(x, i) { return `${x.ex.replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-|-$/g, '') || 'technique'}-${i}.${this.ext(x)}`; },
  // For a full backup: [name in the zip, blob], plus the list that puts them back.
  async pack() { const files = [], list = []; for (const x of this.list) { const q = Object.assign({}, x); if (x.kind !== 'link') { const f = await this.file(x.id); if (!f) continue; q.file = `technique/${this.fileName(x, x.id)}`; files.push([q.file, f]); } list.push(q); } return { files, list }; },
  async unpack(list, get) { let n = 0; for (const x of Array.isArray(list) ? list.slice(0, 2000) : []) { if (!x || !/^m[a-z0-9]{4,40}$/.test(x.id || '') || !['photo', 'video', 'link'].includes(x.kind) || (x.kind === 'link' && !/^https?:\/\//.test(x.url || ''))) continue; const m = { id: x.id, ex: this.key(x.ex), kind: x.kind, caption: String(x.caption || '').slice(0, 140), thumb: /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x.thumb || '') ? x.thumb : '', type: String(x.type || '').slice(0, 60), size: num(x.size), secs: num(x.secs), at: num(x.at) }; if (x.kind === 'link') m.url = x.url; const b = x.file ? get(x.file) : null; if (x.kind !== 'link' && !b) continue; try { await this.open(); await this.put(m, b ? new Blob([b], { type: m.type }) : null); n++; } catch (e) { return n; } } return n; },
  async caption(id, text) { const x = this.list.find(q => q.id === id); if (x) { x.caption = String(text).slice(0, 140); try { await this.put(x); } catch (e) {} } },
  async remove(id) { this.list = this.list.filter(x => x.id !== id); delete this.mem[id]; if (this.db) try { await this.tx('readwrite', (m, b) => { b.delete(id); m.delete(id); }); } catch (e) {} },
  async rename(from, to) { const a = this.key(from), b = this.key(to); const l = this.list.filter(q => q.ex === a); l.forEach(x => { x.ex = b; }); if (this.db) for (const x of l) try { await this.put(x); } catch (e) {} },
  // Photos come down to what a phone screen shows; a thumbnail draws at once, before the file is read.
  img(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); },
  draw(src, w, h, max, q, blob) { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return blob ? new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/jpeg', q)) : c.toDataURL('image/jpeg', q); },
  async shrink(file) { const u = URL.createObjectURL(file); try { const i = await this.img(u), w = i.naturalWidth, h = i.naturalHeight; if (!w) throw new Error('empty'); const b = await this.draw(i, w, h, 1600, .82, true); return { blob: b.size < file.size || !/jpe?g|png|webp/.test(file.type) ? b : file, thumb: this.draw(i, w, h, 260, .7) }; } finally { URL.revokeObjectURL(u); } },
  frame(file) {
    return new Promise(ok => { const u = URL.createObjectURL(file), v = document.createElement('video'); let over = false; const end = r => { if (over) return; over = true; clearTimeout(t); URL.revokeObjectURL(u); ok(r); }, t = setTimeout(() => end({ thumb: '', secs: Math.round(v.duration) || 0 }), 4000);
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = () => end({ thumb: '', secs: 0 }); v.onloadeddata = () => { try { v.currentTime = Math.min(.6, (v.duration || 1) / 3); } catch (e) { end({ thumb: '', secs: 0 }); } };
      v.onseeked = () => { let th = ''; try { th = this.draw(v, v.videoWidth, v.videoHeight, 260, .7); } catch (e) {} end({ thumb: th, secs: Math.round(v.duration) || 0 }); }; v.src = u; try { v.load(); } catch (e) {} });
  }
};
