// Berkeley Maps: shared helpers, textures, analysis maps, ground, creek, fields, generic & multi-part buildings.
// ══════════════════════════════════════════════════
//  UC Berkeley campus, built from OpenStreetMap + USGS 3DEP/QL0 lidar
// ══════════════════════════════════════════════════
const CALG = { x0: -800, z0: -560, w: 1710, h: 1150 };   // x -800..910, z -560..590: stadium, Witter, BAMPFA, Foothill, Underhill
const CAL_STATE = {
  hmap: null, cls: null, mats: {}, lampMat: null, glowMats: [], winMats: [],
  groundCanvas: null, groundScale: 2,
};

// USGS 3DEP bare-earth grid (centimeters NAVD88). Missing file → flat ground, old hill fallback.
function calElevInit() {
  const E = (typeof CAL_ELEV !== 'undefined') ? CAL_ELEV : null;
  if (!E || E.h || !E.b64) return;
  const raw = atob(E.b64);
  const u8 = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  E.h = new Uint16Array(u8.buffer);
}
function calTerrainY(x, z) {
  const E = (typeof CAL_ELEV !== 'undefined') ? CAL_ELEV : null;
  if (!E || !E.h) return (typeof calHillH === 'function' && x > 320) ? Math.max(0, calHillH(x, z)) : 0;
  let c = (x - E.x0) / E.cell, r = (z - E.z0) / E.cell;
  c = Math.max(0, Math.min(E.cols - 1.001, c));
  r = Math.max(0, Math.min(E.rows - 1.001, r));
  const c0 = Math.floor(c), r0 = Math.floor(r), tx = c - c0, tz = r - r0;
  const H = E.h, w = E.cols;
  const at = (rr, cc) => H[rr * w + cc] / 100;
  const y0 = at(r0, c0) * (1 - tx) + at(r0, c0 + 1) * tx;
  const y1 = at(r0 + 1, c0) * (1 - tx) + at(r0 + 1, c0 + 1) * tx;
  return y0 * (1 - tz) + y1 * tz;
}
// Upper Sproul is a level promenade. The box stops at its south lip so Lower Sproul
// and MLK stay on the real grade, about 3.5 m below.
function calLiftPlaza() {
  const E = (typeof CAL_ELEV !== 'undefined') ? CAL_ELEV : null;
  if (!E || !E.h || E._plaza) return;
  E._plaza = 1;
  const target = Math.round(calTerrainY(-134, 242) * 100);
  const x0 = -168, x1 = -95, z0 = 192, z1 = 250, feather = 8;
  const H = E.h, w = E.cols;
  for (let r = 0; r < E.rows; r++) {
    const z = E.z0 + (r + 0.5) * E.cell;
    for (let c = 0; c < E.cols; c++) {
      const x = E.x0 + (c + 0.5) * E.cell;
      const dx = x < x0 ? x0 - x : x > x1 ? x - x1 : 0;
      const dz = z < z0 ? z0 - z : z > z1 ? z - z1 : 0;
      const d = Math.hypot(dx, dz);
      if (d >= feather) continue;
      const u = d <= 0 ? 1 : 1 - d / feather;
      const t = u * u * (3 - 2 * u);
      const i = r * w + c;
      const y = H[i] + (target - H[i]) * t;
      if (y > H[i]) H[i] = y;
    }
  }
}
// Carve a subtle channel along open-air Strawberry Creek (skipping bridge crossings).
function calCarveCreek(D) {
  const E = (typeof CAL_ELEV !== 'undefined') ? CAL_ELEV : null;
  if (!E || !E.h || E._creek) return;
  E._creek = 1;
  const bridges = (D.bridges || []).map(b => calPairs(b.pts));
  const nearBridge = (x, z) => {
    for (const seg of bridges) {
      for (let i = 0; i + 1 < seg.length; i++) {
        const ax = seg[i][0], az = seg[i][1], bx = seg[i + 1][0], bz = seg[i + 1][1];
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
        if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 6) return true;
      }
    }
    return false;
  };
  const H = E.h, w = E.cols;
  for (const W of (D.water || [])) {
    if (W[0] !== 'l') continue;
    for (let i = 2; i + 3 < W.length; i += 2) {
      const ax = W[i], az = W[i + 1], bx = W[i + 2], bz = W[i + 3];
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(1, Math.ceil(len / 2));
      for (let s = 0; s <= steps; s++) {
        const x = ax + (bx - ax) * s / steps, z = az + (bz - az) * s / steps;
        if (nearBridge(x, z)) continue;
        const c0 = Math.max(0, Math.floor((x - 5 - E.x0) / E.cell));
        const c1 = Math.min(E.cols - 1, Math.ceil((x + 5 - E.x0) / E.cell));
        const r0 = Math.max(0, Math.floor((z - 5 - E.z0) / E.cell));
        const r1 = Math.min(E.rows - 1, Math.ceil((z + 5 - E.z0) / E.cell));
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const px = E.x0 + (c + 0.5) * E.cell, pz = E.z0 + (r + 0.5) * E.cell;
          const d = Math.hypot(px - x, pz - z);
          if (d < 4.5) {
            const drop = Math.round(95 * (1 - d / 4.5));
            const idx = r * w + c;
            if (H[idx] > drop + 100) H[idx] -= Math.round(drop * 0.35);
          }
        }
      }
    }
  }
}
function calFootY(ring) {
  let m = Infinity;
  const acc = (x, z) => { m = Math.min(m, calTerrainY(x, z)); };
  for (const p of ring) acc(p[0], p[1]);
  if (ring.length) {
    const c = calCentroid(ring); acc(c[0], c[1]);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      acc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
  }
  return m === Infinity ? 0 : m;
}
function calRoofPlane(id) {
  const L = (typeof CAL_LIDAR !== 'undefined') ? CAL_LIDAR : null;
  if (!L) return null;
  const p = typeof id === 'number' ? (L.roofs && L.roofs[id]) : (L.marks && L.marks[id]);
  return p && p.length === 3 ? p : null;
}

function calArea(r) { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function calPip(r, x, z) {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function calCentroid(r) { let x = 0, z = 0; r.forEach(p => { x += p[0]; z += p[1]; }); return [x / r.length, z / r.length]; }
// building height (m) at a world point, 0 if open ground
function calHeightAt(x, z) {
  const H = CAL_STATE.hmap; if (!H) return 0;
  const i = Math.floor(x - CALG.x0), j = Math.floor(z - CALG.z0);
  if (i < 0 || j < 0 || i >= CALG.w || j >= CALG.h) return 0;
  return H[(j * CALG.w + i) * 4];
}
function calClassAt(x, z) {   // → { lawn, wood, hard } booleans
  const C = CAL_STATE.cls; const i = Math.floor(x - CALG.x0), j = Math.floor(z - CALG.z0);
  if (!C || i < 0 || j < 0 || i >= CALG.w || j >= CALG.h) return { lawn: false, wood: false, hard: false, out: true };
  const k = (j * CALG.w + i) * 4;
  return { lawn: C[k] > 128, wood: C[k + 1] > 128, hard: C[k + 2] > 100, out: false };
}

// ── geometry batches (one draw call per material per tile) ──
function calBatch() { return { p: [], n: [], uv: [], c: [] }; }
function calV(B, x, y, z, nx, ny, nz, u, v, col) { B.p.push(x, y, z); B.n.push(nx, ny, nz); B.uv.push(u, v); B.c.push(col.r, col.g, col.b); }
function calMesh(B, mat, shadow = true) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mat);
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
}
// vertical walls around a ring (outer: faces out; hole: faces into the courtyard)
function calWalls(B, ring, y0, y1, col, hole = false, tw = 14.4, th = 16.8, vOff = 0, keep) {
  const A = calArea(ring); let s = 0;
  const yAt = (y, x, z) => typeof y === 'function' ? y(x, z) : y;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    if (keep && !keep(a, b)) continue;
    let nx = dz / L, nz = -dx / L;
    if ((A > 0) === hole) { nx = -nx; nz = -nz; }
    const y0a = yAt(y0, a[0], a[1]), y0b = yAt(y0, b[0], b[1]);
    const y1a = yAt(y1, a[0], a[1]), y1b = yAt(y1, b[0], b[1]);
    const u0 = s / tw, u1 = (s + L) / tw;
    const A0 = [a[0], y0a, a[1], u0, (y0a - vOff) / th], B0 = [b[0], y0b, b[1], u1, (y0b - vOff) / th];
    const B1 = [b[0], y1b, b[1], u1, (y1b - vOff) / th], A1 = [a[0], y1a, a[1], u0, (y1a - vOff) / th];
    const tris = (-dz * nx + dx * nz) > 0 ? [A0, B0, B1, A0, B1, A1] : [A0, B1, B0, A0, A1, B1];
    for (const t of tris) calV(B, t[0], t[1], t[2], nx, 0, nz, t[3], t[4], col);
    s += L;
  }
}
// flat cap (roof facing up, or soffit facing down)
function calCap(B, ring, holes, y, col, up = true, tw = 10) {
  const yAt = typeof y === 'function' ? y : () => y;
  const contour = ring.map(p => new THREE.Vector2(p[0], p[1]));
  const hv = (holes || []).map(h => h.map(p => new THREE.Vector2(p[0], p[1])));
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(contour, hv); } catch (e) { return; }
  const all = contour.concat(...hv);
  for (const t of tris) {
    const a = all[t[0]], b = all[t[1]], c = all[t[2]];
    if (!a || !b || !c) continue;
    let pa = [a.x, yAt(a.x, a.y), a.y], pb = [b.x, yAt(b.x, b.y), b.y], pc = [c.x, yAt(c.x, c.y), c.y];
    const e1x = pb[0] - pa[0], e1y = pb[1] - pa[1], e1z = pb[2] - pa[2];
    const e2x = pc[0] - pa[0], e2y = pc[1] - pa[1], e2z = pc[2] - pa[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    if ((ny > 0) !== up) { const tmp = pb; pb = pc; pc = tmp; nx = -nx; ny = -ny; nz = -nz; }
    const L = Math.hypot(nx, ny, nz) || 1;
    for (const p of [pa, pb, pc]) calV(B, p[0], p[1], p[2], nx / L, ny / L, nz / L, p[0] / tw, p[2] / tw, col);
  }
}
function calTri(B, a, b, c, col, wantUp = true) {
  const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  if (wantUp && n[1] < 0) { const t = b; b = c; c = t; n = n.map(v => -v); }
  const L = Math.hypot(...n) || 1;
  for (const p of [a, b, c]) calV(B, p[0], p[1], p[2], n[0] / L, n[1] / L, n[2] / L, p[0] / 4, p[2] / 4, col);
}

// ── canvas textures ──
function calCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function calTex(cv, rep = true) {
  const t = new THREE.CanvasTexture(cv);
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
// One storey of facade. UV v repeats once per floor, so a 3-storey wall shows three stacked copies.
const CAL_FACADE = {
  stucco:   { wall: '#ece4d4', pier: '#e1d7c4', win: [0.22, 0.14, 0.78, 0.80], frame: '#f5f1e8', glass: ['#6d8290', '#202b34'], sill: '#e4dac9', lit: 0.34, mull: 1, arch: false, seed: 3 },
  brick:    { wall: '#8d4a3a', brick: true, win: [0.24, 0.15, 0.76, 0.78], frame: '#f0e9dc', glass: ['#5f7482', '#1a232b'], sill: '#eae1d0', lit: 0.42, mull: 1, arch: false, seed: 9 },
  concrete: { wall: '#c9c5bc', pier: '#b7b4ac', win: [0.07, 0.34, 0.93, 0.74], frame: '#8a8881', glass: ['#3a4e5e', '#141c24'], sill: '#b2afa7', lit: 0.56, mull: 3, arch: false, seed: 11 },
  granite:  { wall: '#e4dccb', pier: '#d3cab5', win: [0.27, 0.09, 0.73, 0.90], frame: '#f4efe4', glass: ['#617482', '#1d252b'], sill: '#efe6d8', lit: 0.4, mull: 1, arch: true, courses: true, seed: 4 },
  civic:    { wall: '#f3efe6', pier: '#e7e1d6', win: [0.16, 0.12, 0.84, 0.82], frame: '#faf7f0', glass: ['#5d7280', '#1a232b'], sill: '#f0ece3', lit: 0.2, mull: 1, arch: false, seed: 17 },
  glass:    { wall: '#aeb6bc', pier: '#9aa3aa', win: [0.04, 0.08, 0.96, 0.88], frame: '#d8dde0', glass: ['#7f9fb2', '#263a48'], sill: '#c5cbd0', lit: 0.55, mull: 2, arch: false, seed: 27 },
  wood:     { wall: '#6e4d37', shingle: true, win: [0.24, 0.16, 0.76, 0.78], frame: '#e6dccb', glass: ['#536570', '#1a2228'], sill: '#d6cbb8', lit: 0.42, mull: 2, arch: false, seed: 37 },
};
function calBrickCourses(g, W, H, seed) {
  const colors = ['#a35340', '#8c4334', '#b15e48', '#7a3c30', '#c46a52'];
  const R = envRng(seed), bh = 9, bw = 24;
  g.fillStyle = '#d9cfc0'; g.fillRect(0, 0, W, H);
  for (let row = 0, y = 0; y < H; y += bh, row++) {
    const off = (row % 2) ? bw / 2 : 0;
    for (let x = -bw; x < W; x += bw) {
      g.fillStyle = colors[Math.abs((row * 3 + (x / bw | 0))) % colors.length];
      g.globalAlpha = 0.9 + R() * 0.1;
      g.fillRect(x + off + 1, y + 1, bw - 2, bh - 2);
    }
  }
  g.globalAlpha = 1;
}
function calShingleCourses(g, W, H, seed) {
  const R = envRng(seed), sh = 14, sw = 18;
  g.fillStyle = '#5c402c'; g.fillRect(0, 0, W, H);
  for (let row = 0, y = 0; y < H; y += sh, row++) {
    const off = (row % 2) ? sw / 2 : 0;
    for (let x = -sw; x < W; x += sw) {
      const k = (R() * 22 | 0) - 10;
      g.fillStyle = `rgb(${102 + k},${72 + (k * 0.7 | 0)},${50 + (k * 0.5 | 0)})`;
      g.fillRect(x + off + 1, y + 1, sw - 1, sh - 2);
    }
  }
}
function calFacadeTex(style) {
  const o = CAL_FACADE[style];
  const px = 168, bays = 4, W = bays * px, H = px, R = envRng(o.seed);
  const cv = calCanvas(W, H), g = cv.getContext('2d');
  const lc = calCanvas(W, H), l = lc.getContext('2d');
  if (o.brick) calBrickCourses(g, W, H, o.seed + 20);
  else if (o.shingle) calShingleCourses(g, W, H, o.seed + 30);
  else {
    g.fillStyle = o.wall; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 3500; i++) { g.fillStyle = `rgba(80,60,40,${R() * 0.05})`; g.fillRect(R() * W, R() * H, 2, 2); }
    if (o.courses) {
      g.strokeStyle = 'rgba(120,100,70,0.28)'; g.lineWidth = 2;
      for (let y = 12; y < H; y += 14) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    }
  }
  g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, 0, W, 5);
  l.fillStyle = '#000'; l.fillRect(0, 0, W, H);
  const punch = (ctx, x0, y0, x1, y1, fill) => {
    ctx.beginPath();
    if (o.arch) { const r = (x1 - x0) / 2; ctx.moveTo(x0, y1); ctx.lineTo(x0, y0 + r); ctx.arc(x0 + r, y0 + r, r, Math.PI, 0); ctx.lineTo(x1, y1); }
    else ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  };
  for (let b = 0; b < bays; b++) {
    const x0 = b * px + o.win[0] * px, x1 = b * px + o.win[2] * px;
    const y1 = px - o.win[1] * px, y0 = px - o.win[3] * px;
    if (!o.brick && !o.shingle && o.pier) { g.fillStyle = o.pier; g.fillRect(b * px, 6, px * 0.08, H - 6); g.fillRect((b + 1) * px - px * 0.08, 6, px * 0.08, H - 6); }
    g.fillStyle = o.frame;
    punch(g, x0 - 5, y0 - 5, x1 + 5, y1 + 4, o.frame);
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, o.glass[0]); gr.addColorStop(1, o.glass[1]);
    punch(g, x0, y0, x1, y1, null); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(255,250,240,0.55)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(20,24,28,0.45)'; g.lineWidth = 1.5;
    const archTop = o.arch ? (x1 - x0) / 2 : 0;
    for (let m = 1; m <= o.mull; m++) {
      const xm = x0 + (x1 - x0) * m / (o.mull + 1);
      g.beginPath(); g.moveTo(xm, y0 + archTop); g.lineTo(xm, y1); g.stroke();
    }
    const ym = y0 + (y1 - y0) * (o.arch ? 0.55 : 0.58);
    g.beginPath(); g.moveTo(x0, ym); g.lineTo(x1, ym); g.stroke();
    g.fillStyle = o.sill; g.fillRect(x0 - 8, y1 - 1, (x1 - x0) + 16, 8);
    if (R() < o.lit) {
      l.fillStyle = R() < 0.82 ? `rgb(255,${190 + (R() * 40 | 0)},${120 + (R() * 50 | 0)})` : '#c5dcff';
      punch(l, x0 + 3, y0 + 3, x1 - 3, y1 - 3, l.fillStyle);
    }
  }
  return { map: calTex(cv), lit: calTex(lc) };
}
function calStoneTex() {
  const S = 256, cv = calCanvas(S, S), g = cv.getContext('2d'), R = envRng(21);
  g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, S, S);
  const bw = 64, bh = 32;
  for (let row = 0, y = 0; y < S; y += bh, row++) {
    const off = (row % 2) ? bw / 2 : 0;
    for (let x = -bw; x < S; x += bw) {
      const k = 18 + (R() * 30 | 0);
      g.fillStyle = `rgb(${190 + k},${182 + k},${168 + k})`;
      g.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + off + 2, y + 2, bw - 4, 2);
    }
  }
  return calTex(cv);
}
function calTileTex() {
  const S = 128, cv = calCanvas(S, S), g = cv.getContext('2d'), R = envRng(8);
  g.fillStyle = '#9a4034'; g.fillRect(0, 0, S, S);
  const tw = 16, th = 9;
  for (let row = 0, y = 0; y < S + th; y += th, row++) {
    const off = (row % 2) ? tw / 2 : 0;
    for (let x = -tw; x < S + tw; x += tw) {
      g.fillStyle = `rgb(${168 + (R() * 40 | 0)},${62 + (R() * 28 | 0)},${46 + (R() * 18 | 0)})`;
      g.beginPath();
      g.moveTo(x + off + 1, y + th - 1);
      g.quadraticCurveTo(x + off + tw / 2, y - 3, x + off + tw - 1, y + th - 1);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(70,24,16,0.55)'; g.lineWidth = 1; g.stroke();
    }
  }
  return calTex(cv);
}
function calBannerTex() {
  if (calBannerTex.t) return calBannerTex.t;
  const cv = calCanvas(128, 512), g = cv.getContext('2d');
  g.fillStyle = '#002676'; g.fillRect(0, 0, 128, 512);
  g.fillStyle = '#FDB515'; g.fillRect(0, 0, 128, 16); g.fillRect(0, 496, 128, 16);
  g.save();
  g.translate(64, 256); g.rotate(-Math.PI / 2);
  g.fillStyle = '#ffffff'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('UC Berkeley', 0, 0);
  g.restore();
  return calBannerTex.t = calTex(cv, false);
}
function calGravelTex() {
  const S = 128, cv = calCanvas(S, S), g = cv.getContext('2d'), R = envRng(33);
  g.fillStyle = '#8e8b84'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2200; i++) {
    const x = R() * S, y = R() * S, rad = 1 + R() * 2.2;
    g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${0.08 + R() * 0.2})` : `rgba(40,36,30,${0.1 + R() * 0.25})`;
    const dot = (px, py) => { g.beginPath(); g.arc(px, py, rad, 0, 7); g.fill(); };
    dot(x, y); dot(x - S, y); dot(x + S, y); dot(x, y - S); dot(x, y + S);
  }
  return calTex(cv);
}
function calDoorTex() {
  const W = 128, H = 256;
  const cv = calCanvas(W, H), g = cv.getContext('2d');
  const lc = calCanvas(W, H), l = lc.getContext('2d');
  g.fillStyle = '#4a3428'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#3a281e'; g.fillRect(10, 8, W - 20, H - 16);
  g.fillStyle = '#6a8ea0';
  g.fillRect(22, 18, W - 44, 78);
  g.fillRect(22, 108, (W - 52) / 2, 110);
  g.fillRect(22 + (W - 52) / 2 + 8, 108, (W - 52) / 2, 110);
  g.strokeStyle = '#e6d7c0'; g.lineWidth = 4; g.strokeRect(16, 14, W - 32, 86); g.strokeRect(16, 104, W - 32, 122);
  g.fillStyle = '#d9c37a'; g.beginPath(); g.arc(W - 34, 168, 4, 0, 7); g.fill();
  l.fillStyle = '#000'; l.fillRect(0, 0, W, H);
  l.fillStyle = '#ffd09a'; l.fillRect(24, 20, W - 48, 74); l.fillRect(24, 110, W - 48, 112);
  return { map: calTex(cv, false), lit: calTex(lc, false) };
}
// Curtain wall used by modern landmarks (MLK, UAB, Gateway).
function calWindowTex(opts) {
  const { bays = 4, floors = 4, px = 128, win = [0.24, 0.16, 0.76, 0.78], glass = ['#566577', '#232b35'], band = '#e9e6e0', lit = 0.45, seed = 7, arch = false, mull = 2 } = opts;
  const W = bays * px, H = floors * px, R = envRng(seed);
  const cv = calCanvas(W, H), g = cv.getContext('2d');
  const lc = calCanvas(W, H), l = lc.getContext('2d');
  g.fillStyle = band; g.fillRect(0, 0, W, H);
  l.fillStyle = '#000'; l.fillRect(0, 0, W, H);
  for (let f = 0; f < floors; f++) {
    for (let b = 0; b < bays; b++) {
      const x0 = b * px + win[0] * px, x1 = b * px + win[2] * px;
      const y1 = (f + 1) * px - win[1] * px, y0 = (f + 1) * px - win[3] * px;
      const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, glass[0]); gr.addColorStop(1, glass[1]);
      g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 2;
      for (let m = 1; m <= mull; m++) { const xm = x0 + (x1 - x0) * m / (mull + 1); g.beginPath(); g.moveTo(xm, y0); g.lineTo(xm, y1); g.stroke(); }
      if (!arch && R() < lit) { l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4); }
    }
  }
  return { map: calTex(cv), lit: calTex(lc) };
}
function calWinMat(tex, extra = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ map: tex.map, emissiveMap: tex.lit, emissive: 0xffffff, emissiveIntensity: 0,
    vertexColors: true, roughness: 0.82, metalness: 0.0 }, extra));
  CAL_STATE.winMats.push(m);
  return m;
}

// ── analysis maps (building heights, ground classes) at 1 m/px ──
function calBldgHeight(ring, osm, plane) {
  if (!plane) return osm || 12;
  const c = calCentroid(ring);
  return Math.max(3, Math.min(120, plane[0] + plane[1] * c[0] + plane[2] * c[1] - calTerrainY(c[0], c[1])));
}
function calAnalysis(D) {
  calElevInit();
  const hc = calCanvas(CALG.w, CALG.h), h = hc.getContext('2d');
  h.fillStyle = '#000'; h.fillRect(0, 0, CALG.w, CALG.h);
  h.setTransform(1, 0, 0, 1, -CALG.x0, -CALG.z0);
  const poly = (ctx, ring) => { ctx.beginPath(); ring.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  const blds = D.b.map((b, i) => ({ ring: calPairs(b.o), h: calBldgHeight(calPairs(b.o), b.h, calRoofPlane(i)) }));
  for (const k in D.m) {
    const ring = calPairs(D.m[k].o);
    const hgt = k === 'campanile' ? 96 : calBldgHeight(ring, D.m[k].h || 24, calRoofPlane(k));
    blds.push({ ring, h: hgt });
  }
  for (const b of blds) { const v = Math.min(255, Math.round(b.h + 1)); h.fillStyle = `rgb(${v},${v},${v})`; poly(h, b.ring); h.fill(); }
  CAL_STATE.hmap = h.getImageData(0, 0, CALG.w, CALG.h).data;

  const cc = calCanvas(CALG.w, CALG.h), c = cc.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, CALG.w, CALG.h);
  c.setTransform(1, 0, 0, 1, -CALG.x0, -CALG.z0);
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = '#ff0000'; D.lawn.forEach(r => { poly(c, calPairs(r)); c.fill(); });
  c.fillStyle = '#00ff00'; D.wood.forEach(r => { poly(c, calPairs(r)); c.fill(); });
  c.fillStyle = '#0000ff'; D.park.forEach(r => { poly(c, calPairs(r)); c.fill(); });
  D.paved.forEach(r => { poly(c, calPairs(r)); c.fill(); });
  c.strokeStyle = '#0000ff'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const L of D.lines) { c.lineWidth = L[0] + 1; c.beginPath(); for (let i = 2; i < L.length; i += 2) i === 2 ? c.moveTo(L[i], L[i + 1]) : c.lineTo(L[i], L[i + 1]); c.stroke(); }
  CAL_STATE.cls = c.getImageData(0, 0, CALG.w, CALG.h).data;
}

// ── ground detail textures + crisp RGB-splat + biome-tint shader ──
function calDetailTex(seed, paint) {
  const cv = calCanvas(256, 256);
  paint(cv.getContext('2d'), envRng(seed));
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function calPaintGrass(hex, litter) {
  return (g, R) => {
    const S = 256;
    g.fillStyle = hex; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 520; i++) {
      const x = R() * S, y = R() * S, rw = 10 + R() * 26, rh = 7 + R() * 16, rot = R() * 3;
      g.fillStyle = `rgba(${40 + (R() * 50 | 0)},${90 + (R() * 80 | 0)},${24 + (R() * 30 | 0)},${0.14 + R() * 0.22})`;
      for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
        g.beginPath(); g.ellipse(x + ox, y + oy, rw, rh, rot, 0, 7); g.fill();
      }
    }
    for (let i = 0; i < 2600; i++) {
      const x = R() * S, y = R() * S, dx = (R() - 0.5) * 2, dy = -3 - R() * 8;
      g.strokeStyle = `rgba(${24 + (R() * 40 | 0)},${70 + (R() * 90 | 0)},${16 + (R() * 28 | 0)},${0.35 + R() * 0.4})`;
      g.lineWidth = 1;
      const blade = (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx, py + dy); g.stroke(); };
      blade(x, y);
      if (x < 14) blade(x + S, y); if (x > S - 14) blade(x - S, y);
      if (y < 14) blade(x, y + S); if (y > S - 14) blade(x, y - S);
    }
    if (litter) for (let i = 0; i < 260; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(110,66,34,0.48)' : 'rgba(150,112,48,0.38)';
      g.fillRect(R() * S, R() * S, 2 + R() * 3, 1 + R() * 2);
    }
  };
}
function calPaverTex() {
  const S = 256, L = 32, W = 16, cv = calCanvas(S, S), g = cv.getContext('2d');
  const cols = ['#b85e49', '#a6513e', '#c46c54', '#9a4938', '#c7745d', '#924232'];
  g.fillStyle = '#d4c6b6'; g.fillRect(0, 0, S, S);
  let n = 0;
  const hPair = (x, y) => { g.fillStyle = cols[n++ % cols.length]; g.fillRect(x + 1, y + 1, L - 2, W - 2); g.fillStyle = cols[n++ % cols.length]; g.fillRect(x + 1, y + W + 1, L - 2, W - 2); };
  const vPair = (x, y) => { g.fillStyle = cols[n++ % cols.length]; g.fillRect(x + 1, y + 1, W - 2, L - 2); g.fillStyle = cols[n++ % cols.length]; g.fillRect(x + W + 1, y + 1, W - 2, L - 2); };
  for (let uy = 0; uy < S; uy += 64) for (let ux = 0; ux < S; ux += 64) {
    hPair(ux, uy); vPair(ux + L, uy); vPair(ux, uy + L); hPair(ux + L, uy + L);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
function calSlabTex() {
  return calDetailTex(121, (g, R) => {
    g.fillStyle = '#b7b2a8'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#e3dfd6';
    g.fillRect(3, 3, 122, 122); g.fillRect(131, 3, 122, 122); g.fillRect(3, 131, 122, 122); g.fillRect(131, 131, 122, 122);
    for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(80,70,55,${R() * 0.14})`; g.fillRect(R() * 256, R() * 256, 1 + R() * 2, 1); }
  });
}
function calAsphaltTex() {
  return calDetailTex(131, (g, R) => {
    g.fillStyle = '#3d3e42'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) {
      const x = R() * 256, y = R() * 256;
      g.fillStyle = R() < 0.5 ? `rgba(255,255,255,${R() * 0.14})` : `rgba(0,0,0,${R() * 0.2})`;
      g.fillRect(x, y, 1 + R() * 2, 1 + R());
      if (x < 4) g.fillRect(x + 256, y, 2, 1);
      if (y < 4) g.fillRect(x, y + 256, 2, 1);
    }
    g.strokeStyle = 'rgba(20,20,22,0.38)'; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      g.beginPath(); let x = R() * 256, y = R() * 256; g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 40; y += (R() - 0.5) * 24; g.lineTo(x, y); }
      g.stroke();
    }
  });
}
function calWaterTex() {
  return calDetailTex(141, (g) => {
    g.fillStyle = '#245868'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(180,220,210,0.28)'; g.lineWidth = 2;
    for (let y = 8; y < 256; y += 18) {
      g.beginPath();
      for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x * 0.08 + y) * 3);
      g.stroke();
    }
  });
}
function calGroundTex() {
  if (CAL_STATE.detail) return CAL_STATE.detail;
  CAL_STATE.detail = {
    grass: calDetailTex(101, calPaintGrass('#689444', false)),
    grove: calDetailTex(107, calPaintGrass('#3d522c', true)),
    dry: calDetailTex(109, calPaintGrass('#a89462', false)),
    brick: calPaverTex(),
    slab: calSlabTex(),
    road: calAsphaltTex(),
    water: calWaterTex(),
  };
  return CAL_STATE.detail;
}
const CAL_SRGB_FN = `vec3 calSrgb(vec3 c){vec3 a=c/12.92; vec3 b=pow((c+0.055)/1.055, vec3(2.4)); return mix(a,b,step(vec3(0.04045),c));}`;
function calBindWorld(shader) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vCalWp;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvCalWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
}
function calDressGround(mat, tintTex) {
  const D = calGroundTex(), U = {
    uGrass: { value: D.grass }, uGrove: { value: D.grove }, uBrick: { value: D.brick },
    uSlab: { value: D.slab }, uRoad: { value: D.road }, uTint: { value: tintTex },
  };
  mat.userData.calUniforms = U;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    calBindWorld(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCalWp;
        ${CAL_SRGB_FN}
        uniform sampler2D uGrass,uGrove,uBrick,uSlab,uRoad,uTint;`)
      .replace('#include <map_fragment>', `#ifdef USE_MAP
        // Splat map channels are linear weights: R=brick, G=concrete/slab, B=asphalt, remainder=grass/grove
        vec3 splat = texture2D(map, vUv).rgb;
        float wBrick = splat.r;
        float wSlab = splat.g;
        float wRoad = splat.b;
        float wSum = wBrick + wSlab + wRoad;
        if (wSum > 1.0) { wBrick /= wSum; wSlab /= wSum; wRoad /= wSum; wSum = 1.0; }
        float wGrass = max(0.0, 1.0 - wSum);

        vec4 tint = texture2D(uTint, vUv);
        vec2 w = vCalWp.xz;
        vec3 dGrass = calSrgb(texture2D(uGrass, w * 0.65).rgb);
        vec3 dGrove = calSrgb(texture2D(uGrove, w * 0.55).rgb);
        vec3 dBrick = calSrgb(texture2D(uBrick, w * 1.15).rgb);
        // The big diamond joints are only on the Sproul plaza, not on every brick walk.
        float sproul = step(-148.0, w.x) * step(w.x, -94.0) * step(218.0, w.y) * step(w.y, 266.0);
        float dA = abs(fract((w.x + w.y) * 0.05) - 0.5);
        float dB = abs(fract((w.x - w.y) * 0.05) - 0.5);
        float seam = 1.0 - smoothstep(0.0, 0.028, min(dA, dB));
        dBrick = mix(dBrick, dBrick * vec3(0.58, 0.5, 0.46), seam * sproul);
        vec3 dSlab = calSrgb(texture2D(uSlab, w * 0.48).rgb);
        vec3 dRoad = calSrgb(texture2D(uRoad, w * 0.45).rgb);

        float blotch = 0.92 + 0.12 * sin(w.x * 0.037) * cos(w.y * 0.031);
        vec3 grassCol = mix(dGrass, dGrove, clamp(1.0 - tint.r * 1.4, 0.0, 1.0)) * calSrgb(tint.rgb) * 1.55 * blotch;
        // Tint.a carries painted street markings (yellow centerlines, white crosswalks)
        float mark = smoothstep(0.25, 0.55, tint.r - tint.b);
        vec3 roadCol = mix(dRoad, calSrgb(tint.rgb), mark);
        vec3 col = grassCol * wGrass + dBrick * wBrick + dSlab * wSlab + roadCol * wRoad;
        diffuseColor.rgb *= col;
      #endif`);
  };
}
function calDressHills(mat) {
  const D = calGroundTex();
  const U = { uGrass: { value: D.grass }, uDry: { value: D.dry } };
  mat.userData.calUniforms = U;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    calBindWorld(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCalWp;
        ${CAL_SRGB_FN}
        uniform sampler2D uGrass,uDry;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 calG = calSrgb(texture2D(uGrass, vCalWp.xz * 0.62).rgb);
        vec3 calD = calSrgb(texture2D(uDry, vCalWp.xz * 0.48).rgb);
        float calGn = smoothstep(-0.01, 0.07, diffuseColor.g - diffuseColor.r);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(calD, calG, calGn), 0.8);`);
  };
}

// ── painted ground: RGB splat + biome/road-marking tint + cartographic minimap ──
function calGround(D) {
  const poly = (g, ring) => { g.beginPath(); ring.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const line = (g, L) => { g.beginPath(); for (let i = 2; i < L.length; i += 2) i === 2 ? g.moveTo(L[i], L[i + 1]) : g.lineTo(L[i], L[i + 1]); };

  // 1) High-res RGB splat canvas (<= 4096px)
  const SS = Math.min(2.5, 4095 / Math.max(CALG.w, CALG.h));
  const SW = Math.round(CALG.w * SS), SH = Math.round(CALG.h * SS);
  const scv = calCanvas(SW, SH), sg = scv.getContext('2d');
  sg.setTransform(SS, 0, 0, SS, -CALG.x0 * SS, -CALG.z0 * SS);
  sg.fillStyle = '#000000'; sg.fillRect(CALG.x0, CALG.z0, CALG.w, CALG.h);

  const pavedSurf = D.pavedSurf || [];
  const lineSurf = D.lineSurf || [];
  const surfCol = s => s === 'brick' ? '#ff0000' : s === 'asphalt' ? '#0000ff' : '#00ff00';

  // Campus roads / streets / paths / plazas
  sg.lineCap = 'round'; sg.lineJoin = 'round';
  D.paved.forEach((r, idx) => { sg.fillStyle = surfCol(pavedSurf[idx]); poly(sg, calPairs(r)); sg.fill(); });
  D.lines.forEach((L, idx) => {
    if (L[1] !== 0) return;
    sg.strokeStyle = surfCol(lineSurf[idx] || 'concrete');
    sg.lineWidth = L[0];
    line(sg, L); sg.stroke();
  });
  D.lines.forEach((L, idx) => {
    if (L[1] !== 1) return;
    sg.strokeStyle = surfCol(lineSurf[idx] || 'asphalt');
    sg.lineWidth = L[0];
    line(sg, L); sg.stroke();
  });
  // City streets with clean concrete sidewalks bordering the asphalt
  D.lines.forEach(L => {
    if (L[1] !== 2) return;
    sg.strokeStyle = '#00ff00'; sg.lineWidth = L[0] + 3.2; line(sg, L); sg.stroke();
  });
  D.lines.forEach(L => {
    if (L[1] !== 2) return;
    sg.strokeStyle = '#0000ff'; sg.lineWidth = L[0]; line(sg, L); sg.stroke();
  });
  // Building gravel/concrete foundation pads
  sg.fillStyle = '#00ff00';
  D.b.forEach(b => { poly(sg, calPairs(b.o)); sg.fill(); });
  for (const k in D.m) { poly(sg, calPairs(D.m[k].o)); sg.fill(); }
  // Painted after the pads so the plaza is not left as bare grass beside the walls.
  // Channels: #ff0000 brick, #00ff00 light tile, #0000ff dark gray, mixes stay opaque.
  const plaza = (x0, z0, x1, z1, col) => {
    sg.fillStyle = col;
    sg.beginPath();
    sg.moveTo(x0, z0); sg.lineTo(x1, z0); sg.lineTo(x1, z1); sg.lineTo(x0, z1);
    sg.closePath(); sg.fill();
  };
  // West of MLK, from the glass outward: light-gray sidewalk, reddish brick, then dark gray.
  plaza(-236, 258, -214, 328, '#0000ff');
  plaza(-214, 258, -194, 328, '#ff0000');
  plaza(-190, 246, -122, 264, '#ff0000');
  // In front of Sproul the court is the reddish diamond brick through Ludwig's Fountain.
  // A short way north of the fountain the walk goes gray; the cafe apron is lighter gray.
  plaza(-148, 162, -120, 228, '#00c040');
  plaza(-148, 220, -94, 264, '#ff0000');
  plaza(-150, 202, -136, 234, '#00ff00');
  plaza(-194.5, 260, -183, 328, '#00ff00');
  // Bancroft side of MLK: sidewalk, a brick patch up to the bollards, gray past them.
  plaza(-136, 266, -96, 325, '#00c040');
  plaza(-152, 325, -96, 331, '#ff0000');
  plaza(-120, 266, -113, 331, '#00ff00');

  const splatTex = new THREE.CanvasTexture(scv);
  splatTex.wrapS = splatTex.wrapT = THREE.ClampToEdgeWrapping;
  splatTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // 2) Biome tint + road lane lines canvas (1 px/m)
  const tcv = calCanvas(CALG.w, CALG.h), tg = tcv.getContext('2d');
  tg.setTransform(1, 0, 0, 1, -CALG.x0, -CALG.z0);
  tg.fillStyle = 'rgba(136,148,96,0)'; tg.fillRect(CALG.x0, CALG.z0, CALG.w, CALG.h);
  tg.fillStyle = 'rgba(128,142,92,0)'; // base green
  tg.clearRect(CALG.x0, CALG.z0, CALG.w, CALG.h);
  tg.fillStyle = '#8b9962'; tg.fillRect(CALG.x0, CALG.z0, CALG.w, CALG.h);
  tg.fillStyle = '#92b66c'; D.lawn.forEach(r => { poly(tg, calPairs(r)); tg.fill(); });
  tg.fillStyle = '#738c52'; D.park.forEach(r => { poly(tg, calPairs(r)); tg.fill(); });
  tg.fillStyle = '#475938'; D.wood.forEach(r => { poly(tg, calPairs(r)); tg.fill(); });

  // Double yellow centerlines on major city streets (rgba alpha > 0 blends onto asphalt)
  tg.lineCap = 'butt'; tg.lineJoin = 'round';
  for (const L of D.lines) {
    if (L[1] !== 2 || L[0] < 9.5) continue;
    tg.strokeStyle = 'rgba(215,175,65,0.78)';
    tg.lineWidth = 0.55;
    line(tg, L); tg.stroke();
  }
  const tintTex = calTex(tcv, false);

  // 3) Clean cartographic map canvas for the minimap & full campus map (exDrawMap)
  const MS = 2, MW = CALG.w * MS, MH = CALG.h * MS;
  const mcv = calCanvas(MW, MH), mg = mcv.getContext('2d');
  mg.setTransform(MS, 0, 0, MS, -CALG.x0 * MS, -CALG.z0 * MS);
  mg.fillStyle = '#68754a'; mg.fillRect(CALG.x0, CALG.z0, CALG.w, CALG.h);
  mg.fillStyle = '#5ca042'; D.lawn.forEach(r => { poly(mg, calPairs(r)); mg.fill(); });
  mg.fillStyle = '#33522b'; D.wood.forEach(r => { poly(mg, calPairs(r)); mg.fill(); });
  mg.fillStyle = '#52803c'; D.park.forEach(r => { poly(mg, calPairs(r)); mg.fill(); });
  D.paved.forEach((r, idx) => {
    mg.fillStyle = pavedSurf[idx] === 'brick' ? '#c26d58' : '#d2cdc2';
    poly(mg, calPairs(r)); mg.fill();
  });
  mg.lineCap = 'round'; mg.lineJoin = 'round';
  mg.strokeStyle = '#d4cfc2'; D.lines.forEach(L => { if (L[1] === 0) { mg.lineWidth = L[0]; line(mg, L); mg.stroke(); } });
  mg.strokeStyle = '#66676b'; D.lines.forEach(L => { if (L[1] === 1) { mg.lineWidth = L[0]; line(mg, L); mg.stroke(); } });
  mg.strokeStyle = '#3d3f45'; D.lines.forEach(L => { if (L[1] === 2) { mg.lineWidth = L[0]; line(mg, L); mg.stroke(); } });
  for (const w of D.water) {
    mg.fillStyle = mg.strokeStyle = '#2d758c';
    if (w[0] === 'l') { mg.lineWidth = w[1]; line(mg, w); mg.stroke(); } else { poly(mg, calPairs(w)); mg.fill(); }
  }
  const pitchFill = { turf: '#3f8a3a', baseball: '#4e8c40', track: '#a24d3b', tennis: '#2f6a56', court: '#6a7580', pool: '#3aa4c4' };
  for (const p of (D.pitches || [])) { mg.fillStyle = pitchFill[p.k] || '#3f8a3a'; poly(mg, calPairs(p.o)); mg.fill(); }
  mg.fillStyle = '#5c5e63';
  mg.fillRect(-236, 258, 22, 70);
  mg.fillStyle = '#c5c0b6';
  mg.fillRect(-148, 162, 28, 66);
  mg.fillStyle = '#c26d58';
  mg.fillRect(-214, 258, 20, 70);
  mg.fillRect(-190, 246, 68, 18);
  mg.fillRect(-148, 220, 54, 44);
  mg.fillStyle = '#e4e0d8';
  mg.fillRect(-194.5, 260, 11.5, 68);
  mg.fillRect(-150, 202, 14, 32);
  mg.fillStyle = '#c5c0b6';
  mg.fillRect(-136, 266, 40, 59);
  mg.fillStyle = '#c26d58';
  mg.fillRect(-152, 325, 56, 6);
  mg.fillStyle = '#e4e0d8';
  mg.fillRect(-120, 266, 7, 65);
  mg.fillStyle = '#8b8780';
  D.b.forEach(b => { poly(mg, calPairs(b.o)); mg.fill(); });
  for (const k in D.m) { poly(mg, calPairs(D.m[k].o)); mg.fill(); }
  CAL_STATE.groundCanvas = mcv;
  CAL_STATE.groundScale = MS;

  const real = typeof CAL_ELEV !== 'undefined' && CAL_ELEV && CAL_ELEV.h;
  const mat = new THREE.MeshStandardMaterial({ map: splatTex, roughness: 0.94, polygonOffset: true, polygonOffsetFactor: real ? -2 : 3, polygonOffsetUnits: real ? -2 : 4 });
  calDressGround(mat, tintTex);
  let mesh;
  if (real) {
    const nx = Math.max(1, Math.round(CALG.w / CAL_ELEV.cell)), nz = Math.max(1, Math.round(CALG.h / CAL_ELEV.cell));
    const geo = new THREE.PlaneGeometry(CALG.w, CALG.h, nx, nz).rotateX(-Math.PI / 2);
    geo.translate(CALG.x0 + CALG.w / 2, 0, CALG.z0 + CALG.h / 2);
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, calTerrainY(P.getX(i), P.getZ(i)) + 0.08);
    geo.computeVertexNormals();
    mesh = new THREE.Mesh(geo, mat);
  } else {
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(CALG.w, CALG.h).rotateX(-Math.PI / 2), mat);
    mesh.position.set(CALG.x0 + CALG.w / 2, -0.06, CALG.z0 + CALG.h / 2);
  }
  mesh.receiveShadow = true;
  return mesh;
}

// ── open-air Strawberry Creek, bridges, athletic fields, tennis courts, and pools ──
function calWaterAndFields(D, grp) {
  const waterMat = new THREE.MeshStandardMaterial({
    color: srgbCol(0x286b7d), roughness: 0.14, metalness: 0.22,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  const poolMat = new THREE.MeshStandardMaterial({
    color: srgbCol(0x3ba6c9), roughness: 0.12, metalness: 0.15,
    polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
  });
  const bankMat = new THREE.MeshStandardMaterial({
    color: srgbCol(0x5a5042), roughness: 0.95,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  });

  // Open-air Strawberry Creek ribbons, ponds, and pools
  const wB = calBatch(), bB = calBatch(), pB = calBatch(), pondB = calBatch();
  const poolRings = (D.pitches || []).filter(p => p.k === 'pool').map(p => calPairs(p.o));
  const creekSegs = [];
  for (const W of (D.water || [])) {
    if (W[0] !== 'l') continue;
    for (let i = 2; i + 3 < W.length; i += 2) creekSegs.push([W[i], W[i + 1], W[i + 2], W[i + 3]]);
  }
  const closeToCreek = (x, z, lim) => {
    for (const [ax, az, bx, bz] of creekSegs) {
      const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < lim) return true;
    }
    return false;
  };
  const bridges = (D.bridges || []).map(b => calPairs(b.pts));
  const nearBridge = (x, z) => {
    for (const seg of bridges) for (let i = 0; i + 1 < seg.length; i++) {
      const ax = seg[i][0], az = seg[i][1], bx = seg[i + 1][0], bz = seg[i + 1][1];
      const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
      if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < 3.5) return true;
    }
    return false;
  };
  const white = new THREE.Color(1, 1, 1);
  for (const W of (D.water || [])) {
    if (W[0] === 'l') {
      const hw = (W[1] || 3) * 0.48;
      for (let i = 2; i + 3 < W.length; i += 2) {
        const ax = W[i], az = W[i + 1], bx = W[i + 2], bz = W[i + 3];
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
        if (L < 0.2) continue;
        const nx = -dz / L, nz = dx / L;
        const steps = Math.max(1, Math.ceil(L / 3));
        for (let s = 0; s < steps; s++) {
          const x0 = ax + dx * s / steps, z0 = az + dz * s / steps;
          const x1 = ax + dx * (s + 1) / steps, z1 = az + dz * (s + 1) / steps;
          if (nearBridge((x0 + x1) / 2, (z0 + z1) / 2)) continue;
          const y0 = calTerrainY(x0, z0) + 0.14, y1 = calTerrainY(x1, z1) + 0.14;
          const aL = [x0 + nx * hw, y0, z0 + nz * hw], aR = [x0 - nx * hw, y0, z0 - nz * hw];
          const bL = [x1 + nx * hw, y1, z1 + nz * hw], bR = [x1 - nx * hw, y1, z1 - nz * hw];
          calTri(wB, aL, bL, bR, white); calTri(wB, aL, bR, aR, white);
          const bw = hw + 0.9;
          const kL = [x0 + nx * bw, y0 - 0.05, z0 + nz * bw], kR = [x0 - nx * bw, y0 - 0.05, z0 - nz * bw];
          const mL = [x1 + nx * bw, y1 - 0.05, z1 + nz * bw], mR = [x1 - nx * bw, y1 - 0.05, z1 - nz * bw];
          calTri(bB, kL, mL, aL, white); calTri(bB, aL, mL, bL, white);
          calTri(bB, aR, bR, mR, white); calTri(bB, aR, mR, kR, white);
        }
      }
    } else {
      const ring = calPairs(W);
      const [cx, cz] = calCentroid(ring);
      const pool = poolRings.some(r => calPip(r, cx, cz));
      calCap(pool ? pB : pondB, ring, [], calFootY(ring) + (pool ? 0.22 : 0.18), white, true, 6);
    }
  }
  if (bB.p.length) grp.add(calMesh(bB, bankMat, false));
  if (wB.p.length) grp.add(calMesh(wB, waterMat, false));
  if (pondB.p.length) grp.add(calMesh(pondB, waterMat, false));
  if (pB.p.length) grp.add(calMesh(pB, poolMat, false));

  // Bridges over Strawberry Creek
  const brB = calBatch(), brCol = srgbCol(0xcbc4b5);
  for (const br of (D.bridges || [])) {
    const pts = calPairs(br.pts);
    if (!pts.some(([x, z]) => closeToCreek(x, z, 12))) continue;
    const hw = Math.max(1.8, (br.w || 3.5) * 0.52);
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 0.4) continue;
      const nx = -dz / L, nz = dx / L;
      const y0 = calTerrainY(ax, az) + 0.28, y1 = calTerrainY(bx, bz) + 0.28;
      const aL = [ax + nx * hw, y0, az + nz * hw], aR = [ax - nx * hw, y0, az - nz * hw];
      const bL = [bx + nx * hw, y1, bz + nz * hw], bR = [bx - nx * hw, y1, bz - nz * hw];
      calTri(brB, aL, bL, bR, brCol); calTri(brB, aL, bR, aR, brCol);
    }
  }
  if (brB.p.length) grp.add(calMesh(brB, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })));

  // Athletic fields, tracks, courts
  const pitchColors = { turf: 0x3b7d34, baseball: 0x458038, track: 0xa24d3b, tennis: 0x2e5e4e, court: 0x5c6d7a };
  const pitchB = calBatch();
  for (const p of (D.pitches || [])) {
    if (p.k === 'pool') continue;
    const ring = calPairs(p.o);
    const col = srgbCol(pitchColors[p.k] || 0x457d38);
    const lift = p.k === 'track' ? 0.14 : 0.17;
    calCap(pitchB, ring, [], (x, z) => calTerrainY(x, z) + lift, col, true, 12);
  }
  if (pitchB.p.length) grp.add(calMesh(pitchB, new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }), false));
}

// Bare-earth mesh for the hills around campus. The painted campus drape sits on top of it.
function calDemMesh() {
  const E = (typeof CAL_ELEV !== 'undefined') ? CAL_ELEV : null;
  if (!E || !E.h) return null;
  const step = 2;
  const sx = Math.floor((E.cols - 1) / step), sz = Math.floor((E.rows - 1) / step);
  const w = sx * step * E.cell, h = sz * step * E.cell;
  const geo = new THREE.PlaneGeometry(w, h, sx, sz).rotateX(-Math.PI / 2);
  geo.translate(E.x0 + w / 2, 0, E.z0 + h / 2);
  const P = geo.attributes.position;
  const dry = srgbCol(0xb39a63), oak = srgbCol(0x4e6638), grass = srgbCol(0x6a7a3e), soil = srgbCol(0x8a7a55);
  const cols = [];
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), y = calTerrainY(x, z);
    P.setY(i, y);
    const sl = Math.hypot(calTerrainY(x + 12, z) - calTerrainY(x - 12, z), calTerrainY(x, z + 12) - calTerrainY(x, z - 12)) / 24;
    const c = sl > 0.42 ? soil : sl > 0.22 ? dry : (y > 160 ? oak : grass);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  calDressHills(mat);
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

// ── generic & multi-part campus buildings ──
function calStyleOf(b, h) {
  if (b.mat && CAL_FACADE[b.mat]) return b.mat;
  const n = (b.n || '').toLowerCase();
  if (/dwinelle/.test(n)) return 'civic';
  if (/faculty club|senior hall|north gate hall|anthony hall/.test(n)) return 'wood';
  if (/evans|wurster|barrows|social sciences|etcheverry|soda|cory|moffitt|davis hall|bampfa/.test(n) || h >= 36) return 'concrete';
  if (/stanley|sutardja|li ka shing|chou|gateway/.test(n)) return 'glass';
  if (/south hall|kroeber|mulford|hearst gym|minor hall/.test(n)) return 'brick';
  if (/wheeler|durant|california hall|doe|hearst memorial mining|haviland|hilgard|giannini|wellman/.test(n) || b.hip) return 'granite';
  const k = Math.abs((Math.round((b.o[0] || 0) * 10) * 13 + Math.round((b.o[1] || 0) * 7)) | 0);
  if (h < 7) return (k & 1) ? 'brick' : 'stucco';
  return ['stucco', 'brick', 'stucco', 'granite', 'concrete'][k % 5];
}
function calMeasuredH(ring, floor, osm, plane) {
  if (!plane) return Math.max(3.5, osm || 12);
  const c = calCentroid(ring);
  return Math.max(3.5, Math.min(90, plane[0] + plane[1] * c[0] + plane[2] * c[1] - floor));
}
function calEntry(B, ring, floor) {
  if (!ring.length) return;
  const [cx, cz] = calCentroid(ring);
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 8) continue;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (calTerrainY(mx, mz) > floor + 1.3) continue;
    let nx = dz / L, nz = -dx / L;
    if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; }
    if (!best || L > best.L) best = { mx, mz, dx: dx / L, dz: dz / L, nx, nz, L };
  }
  if (!best) return;
  const hw = 0.78, o = 0.22, y0 = floor + 0.02, y1 = floor + 2.55;
  const ax = best.mx - best.dx * hw + best.nx * o, az = best.mz - best.dz * hw + best.nz * o;
  const bx = best.mx + best.dx * hw + best.nx * o, bz = best.mz + best.dz * hw + best.nz * o;
  const col = new THREE.Color(1, 1, 1);
  const v = (x, y, z, u, vv) => calV(B, x, y, z, best.nx, 0, best.nz, u, vv, col);
  v(ax, y0, az, 0, 0); v(bx, y0, bz, 1, 0); v(bx, y1, bz, 1, 1);
  v(ax, y0, az, 0, 0); v(bx, y1, bz, 1, 1); v(ax, y1, az, 0, 1);
}
function calBuildings(D, grp) {
  const TILE = 170, tiles = {};
  const facades = {};
  for (const s of Object.keys(CAL_FACADE)) facades[s] = calWinMat(calFacadeTex(s));
  const baseMat = new THREE.MeshStandardMaterial({ map: calStoneTex(), vertexColors: true, roughness: 0.84 });
  const roofMat = new THREE.MeshStandardMaterial({ map: calGravelTex(), vertexColors: true, roughness: 0.97 });
  const tileMat = new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.74, side: THREE.DoubleSide });
  const hipMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, flatShading: true });
  const doorTex = calDoorTex();
  const doorMat = new THREE.MeshStandardMaterial({ map: doorTex.map, emissiveMap: doorTex.lit, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.62, side: THREE.DoubleSide });
  CAL_STATE.winMats.push(doorMat);
  const hipB = calBatch();
  const tile = (x, z) => {
    const k = Math.floor(x / TILE) + ',' + Math.floor(z / TILE);
    if (!tiles[k]) {
      const o = { base: calBatch(), roof: calBatch(), tile: calBatch(), door: calBatch() };
      for (const s of Object.keys(CAL_FACADE)) o[s] = calBatch();
      tiles[k] = o;
    }
    return tiles[k];
  };

  const addVolume = (ring, holes, floor, minH, h, style, parapet, withEntry = true) => {
    const [cx, cz] = calCentroid(ring), T = tile(cx, cz);
    const bot = floor + minH;
    const spanH = Math.max(2.5, h - minH);
    const cornice = spanH > 8 ? 0.58 : 0.28;
    const baseH = minH > 0 ? 0.35 : Math.min(1.15, Math.max(0.5, spanH * 0.07));
    const usable = Math.max(2.2, spanH - baseH - cornice);
    const target = style === 'granite' ? 4.8 : style === 'civic' ? 4.1 : style === 'concrete' ? 3.55 : style === 'glass' ? 3.65 : 3.6;
    const n = Math.max(1, Math.round(usable / target));
    const floorH = usable / n;
    const y0 = bot + baseH, y1 = y0 + n * floorH, yTop = floor + h;
    const jitter = 0.92 + (Math.abs(Math.round(cx * 9 + cz)) % 7) * 0.012;
    const tint = new THREE.Color(jitter, jitter * 0.988, jitter * 0.96);
    const baseTint = tint.clone().multiplyScalar(style === 'concrete' ? 0.8 : 0.9);
    const skirt = baseTint.clone().multiplyScalar(0.72);
    const lip = new THREE.Color(0.93, 0.90, 0.85);
    const roofC = new THREE.Color(0.96, 0.95, 0.93);
    const bay = style === 'glass' ? 11.2 : 13.6;
    const shell = (hr, hole) => {
      calWalls(T.base, hr, bot, y0, baseTint, hole, 2.4, Math.max(0.2, baseH), bot);
      calWalls(T[style], hr, y0, y1, tint, hole, bay, floorH, y0);
      calWalls(T.base, hr, y1, yTop, lip, hole, 2.4, Math.max(0.15, yTop - y1), y1);
    };
    if (minH === 0) calWalls(T.base, ring, floor - 1.8, floor, skirt, false, 2.4, 1.8, floor - 1.8);
    else calCap(T.base, ring, holes, bot, skirt, false, 3);
    shell(ring, false);
    (holes || []).forEach(hr => shell(hr, true));
    const whiteC = new THREE.Color(1, 1, 1);
    if (style === 'civic') {
      calWalls(T.tile, ring, yTop, yTop + 0.55, whiteC, false, 2.2, 0.55, yTop);
      (holes || []).forEach(hr => calWalls(T.tile, hr, yTop, yTop + 0.55, whiteC, true, 2.2, 0.55, yTop));
      calCap(T.tile, ring, holes, yTop + 0.55, whiteC, true, 2.2);
    } else {
      if (parapet) {
        calWalls(T.base, ring, yTop, yTop + 0.48, lip, false, 2.4, 0.48, yTop);
        (holes || []).forEach(hr => calWalls(T.base, hr, yTop, yTop + 0.48, lip, true, 2.4, 0.48, yTop));
      }
      calCap(T.roof, ring, holes, yTop, roofC);
    }
    if (withEntry && minH === 0) calEntry(T.door, ring, floor);
    return yTop;
  };

  const LANDMARK_SKIP = new Set([
    'Martin Luther King Jr. Student Union',
    'Dwinelle Hall',
    'Social Sciences Building',
    'Hearst Greek Theatre',
    'Recreational Sports Facility',
    'Haas Pavilion',
    'David Blackwell Hall',
    'Hearst Memorial Mining Building',
    'Grimes Engineering Center',
    'C V Starr East Asian Library',
    'Zellerbach Hall',
    'Eshleman Hall',
  ]);

  D.b.forEach((b, i) => {
    if (b.n && (LANDMARK_SKIP.has(b.n) || b.n.indexOf('Chavez') >= 0 || /wheeler/i.test(b.n))) return;
    const ring = calPairs(b.o), holes = (b.x || []).map(calPairs);
    const plane = calRoofPlane(i);
    const floor = calFootY(ring.concat(...holes));
    const h = calMeasuredH(ring, floor, b.h, plane);
    const style = calStyleOf(b, h);

    if (b.parts && b.parts.length >= 2) {
      // Multi-part building (Wurster Hall tower+wings, Physics North/South+dome, Li Ka Shing, etc.)
      b.parts.forEach((p, pi) => {
        const pring = calPairs(p.o), pholes = (p.x || []).map(calPairs);
        const pStyle = p.mat && CAL_FACADE[p.mat] ? p.mat : style;
        if (p.rs === 'dome') {
          const [dx, dz] = calCentroid(pring);
          let rx = 0; pring.forEach(q => { rx = Math.max(rx, Math.hypot(q[0] - dx, q[1] - dz)); });
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(Math.max(2.5, rx), 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
            new THREE.MeshStandardMaterial({ color: srgbCol(0xeeece6), roughness: 0.45, metalness: 0.15 })
          );
          dome.position.set(dx, floor + (p.mh || 12.8), dz);
          dome.castShadow = true; grp.add(dome);
          return;
        }
        addVolume(pring, pholes, floor, p.mh || 0, Math.max(3.2, p.h), pStyle, true, pi === 0);
      });
      return;
    }

    const hip = !!b.hip;
    const top = addVolume(ring, holes, floor, 0, h, style, !hip, true);
    if (hip) {
      const isSlate = /south hall/i.test(b.n || '');
      calHipRoof(hipB, b.hip, top, isSlate ? 0.58 : 0.48, isSlate ? 0x3b424c : 0xb4583a);
    }
  });

  // Doe Memorial Library generic fallback shell (enhanced further by calDoeLibrary in campus-landmarks.js)
  if (D.m.doe) {
    const m = D.m.doe;
    const ring = calPairs(m.o), holes = (m.x || []).map(calPairs);
    const floor = calFootY(ring.concat(...holes));
    const h = calMeasuredH(ring, floor, m.h || 22.5, calRoofPlane('doe'));
    addVolume(ring, holes, floor, 0, h, 'granite', true, false);
  }

  for (const k in tiles) {
    const T = tiles[k];
    for (const s of Object.keys(CAL_FACADE)) if (T[s].p.length) grp.add(calMesh(T[s], facades[s]));
    if (T.base.p.length) grp.add(calMesh(T.base, baseMat));
    if (T.roof.p.length) grp.add(calMesh(T.roof, roofMat));
    if (T.tile.p.length) grp.add(calMesh(T.tile, tileMat));
    if (T.door.p.length) grp.add(calMesh(T.door, doorMat, false));
  }
  if (hipB.p.length) grp.add(calMesh(hipB, hipMat));
}
// longest outward wall, for a banner row and the entry stair
function calLongFace(ring) {
  const [cx, cz] = calCentroid(ring);
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 12) continue;
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    let nx = dz / L, nz = -dx / L;
    if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; }
    if (!best || L > best.L) best = { a, b, mx, mz, dx: dx / L, dz: dz / L, nx, nz, L };
  }
  return best;
}
// white-hall frontage: blue banners, entry steps, lamps, and a clay-tile slope over the long wall
function calPlazaFront(grp, ring, roofY) {
  const f = calLongFace(ring); if (!f) return;
  const floor = calFootY(ring);
  const G = new THREE.Group();
  const banner = new THREE.MeshStandardMaterial({ map: calBannerTex(), roughness: 0.55, side: THREE.DoubleSide });
  const nB = Math.max(3, Math.min(5, Math.round(f.L / 16)));
  const bh = Math.min(7.2, Math.max(4.5, (roofY - floor) * 0.38));
  for (let i = 0; i < nB; i++) {
    const t = (i + 0.5) / nB;
    const x = f.a[0] + (f.b[0] - f.a[0]) * t + f.nx * 0.7;
    const z = f.a[1] + (f.b[1] - f.a[1]) * t + f.nz * 0.7;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, bh), banner);
    m.position.set(x, floor + bh * 0.55 + 2.2, z);
    m.rotation.y = Math.atan2(f.nx, f.nz);
    G.add(m);
  }
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xddd6c8), roughness: 0.86 });
  const along = Math.min(18, f.L * 0.32);
  for (let s = 0; s < 5; s++) {
    const reach = 1.15 + (4 - s) * 0.85;
    calBox(along - s * 0.3, 0.16, reach, stone, f.mx + f.nx * reach * 0.45, floor + 0.08 + s * 0.16, f.mz + f.nz * reach * 0.45, G, false);
  }
  const pole = new THREE.MeshStandardMaterial({ color: srgbCol(0x1a1a1a), metalness: 0.4, roughness: 0.35 });
  const globe = new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xffe2a8, emissiveIntensity: 0.4, roughness: 0.3 });
  CAL_STATE.glowMats.push(globe);
  for (const s of [-1, 1]) {
    const x = f.mx + f.dx * along * 0.55 * s + f.nx * 5.2;
    const z = f.mz + f.dz * along * 0.55 * s + f.nz * 5.2;
    calBox(0.16, 4.4, 0.16, pole, x, floor + 2.2, z, G, false);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), globe);
    gl.position.set(x, floor + 4.55, z); G.add(gl);
  }
  const slope = calBatch(), col = new THREE.Color(1, 1, 1), depth = 12, rise = 6.4;
  const ix = -f.nx, iz = -f.nz;
  const a1 = [f.a[0] + f.nx * 1.3, roofY + 0.15, f.a[1] + f.nz * 1.3];
  const b1 = [f.b[0] + f.nx * 1.3, roofY + 0.15, f.b[1] + f.nz * 1.3];
  const a2 = [f.a[0] + ix * depth, roofY + rise, f.a[1] + iz * depth];
  const b2 = [f.b[0] + ix * depth, roofY + rise, f.b[1] + iz * depth];
  calTri(slope, a1, b1, b2, col); calTri(slope, a1, b2, a2, col);
  G.add(calMesh(slope, new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.72, side: THREE.DoubleSide })));
  grp.add(G);
}
// red-tile / slate hipped roof over a (rotated) rectangle: [cx, cz, w, l, angleDeg]
function calHipRoof(B, hip, y, pitch = 0.5, hex = 0xb4583a) {
  const [cx, cz, w, l, ang] = hip, a = THREE.MathUtils.degToRad(ang), ca = Math.cos(a), sa = Math.sin(a);
  const hx = w / 2 + 0.6, hz = l / 2 + 0.6;
  const P = (x, yy, z) => [cx + x * ca - z * sa, yy, cz + x * sa + z * ca];
  const rh = Math.min(hx, hz) * pitch, col = srgbCol(hex);
  const c = [P(-hx, y, -hz), P(hx, y, -hz), P(hx, y, hz), P(-hx, y, hz)];
  let r1, r2;
  if (hx >= hz) { r1 = P(-(hx - hz), y + rh, 0); r2 = P(hx - hz, y + rh, 0); }
  else { r1 = P(0, y + rh, -(hz - hx)); r2 = P(0, y + rh, hz - hx); }
  if (hx >= hz) {
    calTri(B, c[0], c[1], r2, col); calTri(B, c[0], r2, r1, col);
    calTri(B, c[3], r2, c[2], col); calTri(B, c[3], r1, r2, col);
    calTri(B, c[0], r1, c[3], col); calTri(B, c[1], c[2], r2, col);
  } else {
    calTri(B, c[0], c[3], r2, col); calTri(B, c[0], r2, r1, col);
    calTri(B, c[1], r1, r2, col); calTri(B, c[1], r2, c[2], col);
    calTri(B, c[0], r1, c[1], col); calTri(B, c[3], c[2], r2, col);
  }
}

// ── small mesh helpers ──
function calBox(w, h, d, mat, x, y, z, grp, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; grp.add(m); return m;
}
function calCyl(a, b, r, mat, grp, seg = 8) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), L = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), mat);
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true; grp.add(m); return m;
}
function calGlow(hex) { const m = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.2, roughness: 0.4 }); CAL_STATE.glowMats.push(m); return m; }
function calTextTex(text, w, h, bg, fg, font) {
  const cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = Math.max(2, h * 0.05); g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + h * 0.03);
  return calTex(cv, false);
}

// merge a static group's meshes into one mesh per material (far fewer draw calls)
function calBake(group) {
  group.updateMatrixWorld(true);
  const byMat = new Map(), keep = [];
  group.traverse(o => {
    if (!o.isMesh) return;
    if (o.isInstancedMesh || Array.isArray(o.material) || o.material.vertexColors) { keep.push(o); return; }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const e = byMat.get(o.material) || { list: [], cast: false };
    e.list.push(g); e.cast = e.cast || o.castShadow; byMat.set(o.material, e);
  });
  const out = new THREE.Group();
  for (const [mat, e] of byMat) {
    let n = 0; for (const g of e.list) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2);
    let o3 = 0, o2 = 0;
    for (const g of e.list) { P.set(g.attributes.position.array, o3); N.set(g.attributes.normal.array, o3); U.set(g.attributes.uv.array, o2); o3 += g.attributes.position.count * 3; o2 += g.attributes.position.count * 2; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.castShadow = e.cast; m.receiveShadow = true; out.add(m);
  }
  for (const o of keep) { const c = o.clone(); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); out.add(c); }
  return out;
}
// instanced mesh split into map tiles so off-screen trees get culled
function calInstTiled(geo, mat, spots, fn, tile = 160) {
  const buckets = new Map();
  spots.forEach((p, i) => { const k = Math.floor(p.x / tile) + ',' + Math.floor(p.z / tile); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(i); });
  const out = [];
  for (const [k, idx] of buckets) {
    const [tx, tz] = k.split(',').map(Number);
    const g = geo.clone();
    let sy = 0; for (const i of idx) sy += spots[i].y || 0; sy /= idx.length || 1;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((tx + 0.5) * tile, sy + 12, (tz + 0.5) * tile), tile * 0.85 + 60);
    const im = instanced(g, mat, idx.map(i => spots[i]), (p, j) => fn(p, idx[j]));
    im.frustumCulled = true;
    out.push(im);
  }
  return out;
}
