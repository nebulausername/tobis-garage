/* ==========================================================================
   QR-Code · lokal erzeugt (Byte-Modus, Fehlerkorrektur M, Version 1–6)
   ========================================================================== */
const QR = (() => {
  // [Datencodewörter gesamt, EC pro Block, Blöcke]
  const SPEC = [null, [16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function genPoly(n) { let g = [1]; for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0); g.forEach((c, j) => { r[j] ^= c; r[j + 1] ^= mul(c, EXP[i]); }); g = r; } return g; }
  function ecc(data, n) {
    const g = genPoly(n), res = new Array(n).fill(0);
    data.forEach((d) => { const f = d ^ res.shift(); res.push(0); for (let i = 0; i < n; i++) res[i] ^= mul(g[i + 1], f); });
    return res;
  }
  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let v = 1; while (v <= 6 && SPEC[v][0] < bytes.length + 2) v++;
    if (v > 6) throw new Error('QR zu lang');
    const [dc, ecn, blocks] = SPEC[v], bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, dc * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; data.length < dc; p++) data.push(p % 2 ? 0x11 : 0xec);
    const per = dc / blocks, B = [], E = [];
    for (let b = 0; b < blocks; b++) { const blk = data.slice(b * per, (b + 1) * per); B.push(blk); E.push(ecc(blk, ecn)); }
    const out = [];
    for (let i = 0; i < per; i++) B.forEach((b) => out.push(b[i]));
    for (let i = 0; i < ecn; i++) E.forEach((e) => out.push(e[i]));
    return { v, cw: out };
  }
  function build(text) {
    const { v, cw } = encode(text), N = 17 + 4 * v;
    const m = [], f = [];
    for (let i = 0; i < N; i++) { m.push(new Array(N).fill(0)); f.push(new Array(N).fill(false)); }
    const set = (r, c, val) => { m[r][c] = val ? 1 : 0; f[r][c] = true; };
    const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) { const rr = r + i, cc = c + j; if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue; const on = i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4)); set(rr, cc, on); } };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const al = ALIGN[v];
    al.forEach((r) => al.forEach((c) => { if (f[r][c]) return; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }));
    // Formatbereiche reservieren
    for (let i = 0; i < 9; i++) { if (!f[8][i]) set(8, i, 0); if (!f[i][8]) set(i, 8, 0); }
    for (let i = 0; i < 8; i++) { if (!f[8][N - 1 - i]) set(8, N - 1 - i, 0); if (!f[N - 1 - i][8]) set(N - 1 - i, 8, 0); }
    set(N - 8, 8, 1);
    // Daten im Zickzack platzieren
    const bits = []; cw.forEach((b) => { for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
    let k = 0, up = true;
    for (let c = N - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let t = 0; t < N; t++) { const r = up ? N - 1 - t : t; for (let d = 0; d < 2; d++) { const cc = c - d; if (!f[r][cc]) { m[r][cc] = k < bits.length ? bits[k] : 0; k++; } } }
      up = !up;
    }
    const MASKS = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0, (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0];
    function format(mask) { const d = (0 << 3) | mask; let b = d << 10; for (let i = 14; i >= 10; i--) if ((b >> i) & 1) b ^= 0x537 << (i - 10); return ((d << 10) | b) ^ 0x5412; }
    function apply(mask) {
      const g = m.map((row) => row.slice());
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!f[r][c] && MASKS[mask](r, c)) g[r][c] ^= 1;
      const fb = format(mask);
      for (let i = 0; i < 15; i++) {
        const bit = (fb >> i) & 1;
        if (i < 6) g[i][8] = bit; else if (i < 8) g[i + 1][8] = bit; else g[N - 15 + i][8] = bit;
        if (i < 8) g[8][N - 1 - i] = bit; else if (i < 9) g[8][15 - i - 1 + 1] = bit; else g[8][15 - i - 1] = bit;
      }
      g[N - 8][8] = 1;
      return g;
    }
    function penalty(g) {
      let p = 0;
      for (let r = 0; r < N; r++) for (let dir = 0; dir < 2; dir++) { let run = 1; for (let c = 1; c < N; c++) { const a = dir ? g[c][r] : g[r][c], b = dir ? g[c - 1][r] : g[r][c - 1]; if (a === b) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let r = 0; r < N - 1; r++) for (let c = 0; c < N - 1; c++) { const s = g[r][c] + g[r + 1][c] + g[r][c + 1] + g[r + 1][c + 1]; if (s === 0 || s === 4) p += 3; }
      let dark = 0; g.forEach((row) => row.forEach((x) => (dark += x)));
      p += Math.floor(Math.abs(dark * 20 / (N * N) - 10)) * 10;
      return p;
    }
    let best = null, bp = Infinity;
    for (let k2 = 0; k2 < 8; k2++) { const g = apply(k2), pp = penalty(g); if (pp < bp) { bp = pp; best = g; } }
    return best;
  }
  function svg(text, label) {
    const g = build(text), N = g.length, q = 4;
    let d = '';
    g.forEach((row, r) => row.forEach((x, c) => { if (x) d += `M${c + q} ${r + q}h1v1h-1z`; }));
    return `<svg viewBox="0 0 ${N + 2 * q} ${N + 2 * q}" role="img" aria-label="${label || 'QR-Code'}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#220E18"/></svg>`;
  }
  return { svg, build };
})();
