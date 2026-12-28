// zip.js: a full backup as one ordinary .zip, so the photos and videos in it open anywhere.
// Files are stored as they are (photos and videos are already compressed).
const Zip = (() => {
  const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const bytes = async b => new Uint8Array(b.arrayBuffer ? await b.arrayBuffer() : await new Response(b).arrayBuffer());
  const add = (c, a) => { for (let i = 0; i < a.length; i++) c = T[(c ^ a[i]) & 255] ^ (c >>> 8); return c >>> 0; };
  async function crc(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.size; i += 4194304) c = add(c, await bytes(b.slice(i, i + 4194304))); return (c ^ 0xFFFFFFFF) >>> 0; }   // 4 MB at a time, so a long video doesn't fill the phone's memory
  const le = (...v) => { const o = []; v.forEach(([n, k]) => { for (let i = 0; i < k; i++) o.push(Math.floor(n / 2 ** (8 * i)) & 255); }); return new Uint8Array(o); };
  async function make(files) {
    const out = [], dir = []; let at = 0, size = 0; const d = new Date(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const [name, data] of files) {
      const b = data instanceof Blob ? data : new Blob([data]), n = new TextEncoder().encode(name), c = await crc(b), mid = [[20, 2], [0x800, 2], [0, 2], [tm, 2], [dt, 2], [c, 4], [b.size, 4], [b.size, 4], [n.length, 2], [0, 2]];
      const h = le([0x04034b50, 4], ...mid); out.push(h, n, b); const e = le([0x02014b50, 4], [20, 2], ...mid, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]); dir.push(e, n); size += e.length + n.length; at += h.length + n.length + b.size;
    }
    return new Blob([...out, ...dir, le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2])], { type: 'application/zip' });
  }
  // Reads only what make() writes: stored files. Each comes back as a slice, so nothing large is copied.
  async function open(blob) {
    const tail = await bytes(blob.slice(Math.max(0, blob.size - 66000))), v = (a, i, k) => { let n = 0; for (let j = k - 1; j >= 0; j--) n = n * 256 + a[i + j]; return n; }; let e = tail.length - 22; while (e >= 0 && v(tail, e, 4) !== 0x06054b50) e--; if (e < 0) return null;
    const n = v(tail, e + 10, 2), len = v(tail, e + 12, 4), off = v(tail, e + 16, 4), dir = await bytes(blob.slice(off, off + len)), out = {}; let i = 0;
    for (let k = 0; k < n && i + 46 <= dir.length && v(dir, i, 4) === 0x02014b50; k++) {
      const how = v(dir, i + 10, 2), size = v(dir, i + 20, 4), nl = v(dir, i + 28, 2), xl = v(dir, i + 30, 2), cl = v(dir, i + 32, 2), at = v(dir, i + 42, 4), name = new TextDecoder().decode(dir.slice(i + 46, i + 46 + nl)), h = await bytes(blob.slice(at, at + 30));
      if (how === 0) out[name] = blob.slice(at + 30 + v(h, 26, 2) + v(h, 28, 2), at + 30 + v(h, 26, 2) + v(h, 28, 2) + size); i += 46 + nl + xl + cl;
    }
    return out;
  }
  return { make, open };
})();
