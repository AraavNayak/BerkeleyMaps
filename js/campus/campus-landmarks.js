// Cal Turismo landmarks: Campanile, Sather Gate, MLK Union, colonnades, UAB, Gateway.
// ── Sather Tower (the Campanile), 93.6 m ──
function calCampanile(m, grp) {
  const [cx, cz, , , ang] = m.rect;
  const T = new THREE.Group(); T.position.set(cx, calTerrainY(cx, cz), cz); T.rotation.y = -THREE.MathUtils.degToRad(ang);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xddd6c6), roughness: 0.78 });
  const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2d3036), roughness: 0.6 });
  const roofM = new THREE.MeshStandardMaterial({ color: srgbCol(0xb8bfb0), roughness: 0.7 });
  const W = 10.6;
  calBox(W + 2.6, 2.2, W + 2.6, stone, 0, 1.1, 0, T);                 // plinth
  calBox(W + 1.4, 1.2, W + 1.4, stone, 0, 2.8, 0, T);
  calBox(W, 56, W, stone, 0, 3.4 + 28, 0, T);                          // shaft
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) calBox(1.4, 56, 1.4, stone, sx * (W / 2), 31.4, sz * (W / 2), T);   // corner piers
  for (let f = 0; f < 4; f++) {                                       // per face: two slit windows, clock
    const F = new THREE.Group(); F.rotation.y = f * Math.PI / 2; T.add(F);
    for (const sx of [-1.6, 1.6]) calBox(0.55, 34, 0.25, dark, sx, 26, W / 2 + 0.02, F, false);
    const face = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), calGlow(0xf4ecd6)); face.position.set(0, 51.5, W / 2 + 0.08); F.add(face);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.2, 8, 40), new THREE.MeshStandardMaterial({ color: srgbCol(0x5a4a2a), metalness: 0.5, roughness: 0.4 }));
    ring.position.set(0, 51.5, W / 2 + 0.1); F.add(ring);
    const hand = (len, a) => { const hm = calBox(0.18, len, 0.06, dark, 0, 0, 0, F, false); hm.geometry.translate(0, len / 2, 0); hm.position.set(0, 51.5, W / 2 + 0.2); hm.rotation.z = a; };
    hand(1.9, -0.6 - f * 0.3); hand(1.3, 2.1);
    for (let k = 0; k < 12; k++) { const tk = calBox(0.12, 0.35, 0.05, dark, Math.sin(k / 6 * Math.PI) * 2.0, 51.5 + Math.cos(k / 6 * Math.PI) * 2.0, W / 2 + 0.12, F, false); tk.rotation.z = -k / 6 * Math.PI; }
  }
  calBox(W + 1.2, 1.0, W + 1.2, stone, 0, 59.9, 0, T);                // cornice under the belfry
  // belfry: an arcade of three tall arches on every side, bells inside
  const arcade = new THREE.Shape(); arcade.moveTo(-W / 2, 0); arcade.lineTo(W / 2, 0); arcade.lineTo(W / 2, 11); arcade.lineTo(-W / 2, 11); arcade.closePath();
  for (const ox of [-3.2, 0, 3.2]) {
    const h = new THREE.Path(); const r = 1.1;
    h.moveTo(ox - r, 1.2); h.lineTo(ox + r, 1.2); h.lineTo(ox + r, 8.2); h.absarc(ox, 8.2, r, 0, Math.PI, false); h.lineTo(ox - r, 1.2);
    arcade.holes.push(h);
  }
  const arcGeo = new THREE.ExtrudeGeometry(arcade, { depth: 0.9, bevelEnabled: false });
  for (let f = 0; f < 4; f++) {
    const a = new THREE.Mesh(arcGeo, stone); a.rotation.y = f * Math.PI / 2;
    const o = new THREE.Group(); o.rotation.y = f * Math.PI / 2; a.rotation.y = 0; a.position.set(0, 60.4, W / 2 - 0.9); a.castShadow = true; o.add(a); T.add(o);
  }
  const belfryGlow = calGlow(0xffc77a); belfryGlow.color.set(0x3a2a18);
  calBox(W - 2.2, 10.4, W - 2.2, belfryGlow, 0, 65.6, 0, T, false);    // lit interior
  const bronze = new THREE.MeshStandardMaterial({ color: srgbCol(0x8a6a2a), metalness: 0.7, roughness: 0.35 });
  for (const [bx, bz, s] of [[-2, -2, 1], [2, -2, 0.8], [-2, 2, 0.9], [2, 2, 0.7], [0, 0, 1.2]]) {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * s, 0.9 * s, 1.3 * s, 14, 1, true), bronze); bell.position.set(bx, 67 - s, bz); T.add(bell);
  }
  calBox(W + 1.6, 1.4, W + 1.6, stone, 0, 72.1, 0, T);                // cornice + balustrade
  for (let f = 0; f < 4; f++) for (let k = -5; k <= 5; k++) {
    const o = new THREE.Group(); o.rotation.y = f * Math.PI / 2; T.add(o);
    calBox(0.28, 0.9, 0.28, stone, k * 1.0, 73.25, W / 2 + 0.55, o, false);
  }
  calBox(W + 1.6, 0.25, W + 1.6, stone, 0, 73.8, 0, T);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(W * 0.74, 13.5, 4, 1), roofM);   // pyramid roof
  roof.rotation.y = Math.PI / 4; roof.position.y = 73.9 + 6.75; roof.castShadow = true; T.add(roof);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 2.6, 10), stone); lantern.position.y = 88.6; T.add(lantern);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), bronze); ball.position.y = 90.6; T.add(ball);
  const spike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.8, 8), bronze); spike.position.y = 92.4; T.add(spike);
  grp.add(calBake(T));
}

// ── Sather Gate: granite piers, bronze arch, across the track ──
function calSatherGate(D, grp) {
  // Modelled on the real gate (looking north from Sproul): two tall granite piers with globe lamps,
  // a patinated bronze segmental arch with "SATHER GATE", a star medallion crest, openwork bronze
  // posts, smaller bronze side portals, outer piers, and granite balustrades on the bridge behind.
  // Drawn at the gate's own size. An earlier 1.4× scale stretched it across a 32 m front.
  const gx = D.gate[0], gz = D.gate[1];
  const G = new THREE.Group(); G.position.set(gx, calTerrainY(gx, gz), gz); G.rotation.y = calWayYaw(gx, gz); // local +z = north, toward the campanile
  const RC = -1.4, RI = 10, RB = 11.0, RO = 11.75;              // arch circle centre y, inner / band / outer radii
  const PX = 8.0, PW = 2.7, PH = 8.9;                             // main piers
  // ── the bronze, painted as one front elevation (x −16…16, y 0…13.5) with see-through openwork ──
  const K = 64, EW = 32, EH = 13.5, cv = calCanvas(EW * K, EH * K), g = cv.getContext('2d');
  const X = x => (x + 16) * K, Y = y => (EH - y) * K;
  const pat = '#4f9488', dk = '#2c5c54', lt = '#8cc4b6';
  const cut = (fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; fn(); g.restore(); };
  const rect = (x0, y0, x1, y1, c) => { g.fillStyle = c; g.fillRect(X(x0), Y(y1), (x1 - x0) * K, (y1 - y0) * K); };
  const frame = (x0, y0, x1, y1, w = 0.09) => { g.strokeStyle = lt; g.lineWidth = w * K; g.strokeRect(X(x0) + w * K / 2, Y(y1) + w * K / 2, (x1 - x0 - w) * K, (y1 - y0 - w) * K); };
  // openwork scroll panel: solid border, pierced S-scrolls inside
  const openwork = (x0, y0, x1, y1, seed) => {
    rect(x0, y0, x1, y1, pat); frame(x0, y0, x1, y1);
    const R = envRng(seed), w = x1 - x0, h = y1 - y0, cell = Math.min(w * 0.8, 0.75), rows = Math.max(1, Math.floor((h - 0.2) / cell));
    for (let r = 0; r < rows; r++) {
      const cy = y0 + 0.1 + (r + 0.5) * (h - 0.2) / rows, cx = (x0 + x1) / 2, s = Math.min(w * 0.36, cell * 0.42);
      cut(() => {
        for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(X(cx + sx * s * 0.45), Y(cy + sx * s * 0.35), s * 0.32 * K, s * 0.55 * K, sx * 0.6, 0, 7); g.fill(); }
        g.beginPath(); g.ellipse(X(cx), Y(cy - s * 0.95), s * 0.18 * K, s * 0.18 * K, 0, 0, 7); g.fill();
      });
      g.strokeStyle = lt; g.lineWidth = 0.05 * K;
      g.beginPath(); g.arc(X(cx + s * 0.45), Y(cy + s * 0.35), s * 0.55 * K, 2.2, 5.2); g.stroke();
      g.beginPath(); g.arc(X(cx - s * 0.45), Y(cy - s * 0.35), s * 0.55 * K, -0.9, 2.1); g.stroke();
      if (R() < 0.5) { g.fillStyle = dk; g.beginPath(); g.arc(X(cx), Y(cy), 0.06 * K, 0, 7); g.fill(); }
    }
  };
  const rosette = (cx, cy, r) => {
    g.fillStyle = dk; g.beginPath(); g.arc(X(cx), Y(cy), r * K, 0, 7); g.fill();
    g.fillStyle = lt; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.beginPath(); g.ellipse(X(cx + Math.cos(a) * r * 0.5), Y(cy + Math.sin(a) * r * 0.5), r * 0.32 * K, r * 0.14 * K, -a, 0, 7); g.fill(); }
    g.fillStyle = pat; g.beginPath(); g.arc(X(cx), Y(cy), r * 0.22 * K, 0, 7); g.fill();
  };
  // main posts under the arch
  const SPRING = 6.6, SX = Math.sqrt(RI * RI - (SPRING - RC) ** 2);           // ≈ 6.0
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -SX - 1.0 : SX, x1 = x0 + 1.0;
    openwork(x0, 0.75, x1, SPRING - 0.55, 11 + s);
    rect(x0, SPRING - 0.6, x1, SPRING + 0.1, pat); rosette((x0 + x1) / 2, SPRING - 0.25, 0.28);
    rect(x0 - 0.06, 0, x1 + 0.06, 0.75, pat);                                   // shell base
    g.strokeStyle = lt; g.lineWidth = 0.04 * K; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(X((x0 + x1) / 2), Y(0.1)); g.lineTo(X((x0 + x1) / 2 + k * 0.12), Y(0.65)); g.stroke(); }
  }
  // the arch: main band, then a band of pierced circles, then a thin cornice
  const ring = (r0, r1, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(0), Y(RC), r1 * K, Math.PI, 0); g.arc(X(0), Y(RC), r0 * K, 0, Math.PI, true); g.closePath(); g.fill(); };
  g.save(); g.beginPath(); g.rect(X(-SX - 1.0), 0, (SX + 1.0) * 2 * K, Y(SPRING - 0.05)); g.clip();
  ring(RI, RB, pat); ring(RI, RI + 0.08, lt); ring(RB - 0.08, RB, lt);
  ring(RB, RO, pat); ring(RO - 0.12, RO + 0.05, lt);
  // panels along the main band: rosettes and scrollwork, with the lettering panel at the top
  for (let a = 0.62; a < Math.PI - 0.6; a += 0.105) {
    const rm = (RI + RB) / 2, cx = Math.cos(a) * rm, cy = RC + Math.sin(a) * rm;
    if (Math.abs(cx) < 2.6) continue;
    if (Math.round(a / 0.105) % 3 === 0) rosette(cx, cy, 0.3);
    else { g.strokeStyle = lt; g.lineWidth = 0.05 * K; g.beginPath(); g.arc(X(cx), Y(cy), 0.22 * K, a, a + 4); g.stroke(); }
  }
  g.fillStyle = dk; g.beginPath(); g.arc(X(0), Y(RC), (RB - 0.12) * K, -Math.PI / 2 - 0.25, -Math.PI / 2 + 0.25); g.arc(X(0), Y(RC), (RI + 0.12) * K, -Math.PI / 2 + 0.25, -Math.PI / 2 - 0.25, true); g.fill();
  // pierced circles
  for (let a = 0.55; a < Math.PI - 0.5; a += 0.052) {
    const rm = (RB + RO - 0.1) / 2;
    cut(() => { g.beginPath(); g.arc(X(Math.cos(a) * rm), Y(RC + Math.sin(a) * rm), 0.2 * K, 0, 7); g.fill(); });
    g.strokeStyle = lt; g.lineWidth = 0.035 * K; g.beginPath(); g.arc(X(Math.cos(a) * rm), Y(RC + Math.sin(a) * rm), 0.22 * K, 0, 7); g.stroke();
  }
  g.restore();
  // crest: oval medallion with a star and rays, wreathed in foliage
  const CY = RC + RO + 1.1;
  g.fillStyle = pat;
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
    const t = k / 8, lx = s * (0.7 + t * 1.9), ly = CY - 0.9 - t * 0.55 + Math.sin(t * 9) * 0.12;
    g.beginPath(); g.ellipse(X(lx), Y(ly), 0.34 * K, 0.17 * K, s * (0.5 + t), 0, 7); g.fill();
    g.strokeStyle = lt; g.lineWidth = 0.03 * K; g.stroke();
  }
  g.fillStyle = pat; g.beginPath(); g.ellipse(X(0), Y(CY), 0.85 * K, 1.3 * K, 0, 0, 7); g.fill();
  g.strokeStyle = lt; g.lineWidth = 0.1 * K; g.stroke();
  g.lineWidth = 0.04 * K; g.beginPath(); g.ellipse(X(0), Y(CY), 0.66 * K, 1.08 * K, 0, 0, 7); g.stroke();
  g.strokeStyle = lt; for (let k = 0; k < 9; k++) { const a = Math.PI * 1.1 + k * 0.1; g.beginPath(); g.moveTo(X(0), Y(CY - 0.05)); g.lineTo(X(Math.cos(a) * 0.6), Y(CY - 0.05 + Math.sin(a) * 0.95)); g.stroke(); }
  g.fillStyle = '#b9e0d4'; g.beginPath();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.17 : 0.42, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(X(Math.cos(a) * r), Y(CY + 0.2 - Math.sin(a) * r)); }
  g.closePath(); g.fill();
  g.fillStyle = pat; for (let k = -1; k <= 1; k++) { g.beginPath(); g.ellipse(X(k * 0.35), Y(CY + 1.35), 0.22 * K, 0.3 * K, 0, 0, 7); g.fill(); }
  // side portals: openwork posts, a lintel with pierced circles and scrolls, little end scrolls on top
  for (const s of [-1, 1]) {
    const xi = s * 9.2, xo = s * 14.0, a = Math.min(xi, xo), b = Math.max(xi, xo);
    openwork(s < 0 ? -10.15 : 9.2, 0.6, s < 0 ? -9.2 : 10.15, 5.5, 31 + s);
    openwork(s < 0 ? -14.0 : 12.95, 0.6, s < 0 ? -12.95 : 14.0, 5.5, 41 + s);
    rect(a, 0, a + 0.95, 0.6, pat); rect(b - 0.95, 0, b, 0.6, pat);
    rect(a, 5.5, b, 7.3, pat); frame(a, 5.5, b, 7.3); frame(a + 0.1, 5.6, b - 0.1, 6.45, 0.05);
    for (let x = a + 0.35; x < b - 0.2; x += 0.42) {
      cut(() => { g.beginPath(); g.arc(X(x), Y(6.9), 0.15 * K, 0, 7); g.fill(); });
      g.strokeStyle = lt; g.lineWidth = 0.03 * K; g.beginPath(); g.arc(X(x), Y(6.9), 0.17 * K, 0, 7); g.stroke();
    }
    for (let x = a + 0.6; x < b - 0.4; x += 0.8) { g.strokeStyle = lt; g.lineWidth = 0.045 * K; g.beginPath(); g.arc(X(x), Y(6.02), 0.25 * K, 0.3, 5.6); g.stroke(); }
    rect(a - 0.1, 7.3, b + 0.1, 7.48, lt);
    for (const ex of [a + 0.25, b - 0.25]) { g.fillStyle = pat; g.beginPath(); g.arc(X(ex), Y(7.75), 0.28 * K, 0, 7); g.fill(); g.strokeStyle = lt; g.lineWidth = 0.04 * K; g.stroke(); }
  }
  // patina streaks
  const R = envRng(9);
  g.globalCompositeOperation = 'source-atop';
  for (let k = 0; k < 2500; k++) { g.fillStyle = R() < 0.5 ? 'rgba(20,60,50,0.18)' : 'rgba(170,220,200,0.12)'; g.fillRect(R() * EW * K, R() * EH * K, 2, 3 + R() * 10); }
  g.globalCompositeOperation = 'source-over';
  const bronzeTex = calTex(cv, false);
  const bronze = new THREE.MeshStandardMaterial({ map: bronzeTex, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.35, roughness: 0.5 });
  const solidBronze = new THREE.MeshStandardMaterial({ color: srgbCol(0x3f7d72), metalness: 0.35, roughness: 0.5 });
  // two painted layers (front and back faces of the castings)…
  for (const z of [-0.2, 0.2]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(EW, EH), bronze); pl.position.set(0, EH / 2, z); pl.castShadow = true; G.add(pl);
  }
  // …joined by solid edges so it reads as metal, not paper
  const ext = (shape, mat) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.38, bevelEnabled: false, curveSegments: 48 }), mat); m.position.z = -0.19; m.castShadow = true; G.add(m); };
  const band = (r0, r1) => { const sh = new THREE.Shape(); const a0 = Math.asin((SPRING - RC) / r1), a1 = Math.asin((SPRING - RC) / r0);
    sh.absarc(0, RC, r1, a0, Math.PI - a0, false); sh.absarc(0, RC, r0, Math.PI - a1, a1, true); sh.closePath(); return sh; };
  ext(band(RI, RI + 0.1), solidBronze); ext(band(RO - 0.12, RO), solidBronze);
  for (const s of [-1, 1]) {
    calBox(0.1, SPRING, 0.38, solidBronze, s * (SX + 0.05), SPRING / 2, 0, G);
    calBox(0.1, 7.3, 0.38, solidBronze, s * 14.0, 3.65, 0, G); calBox(4.9, 0.12, 0.38, solidBronze, s * 11.6, 5.5, 0, G);
  }
  // lettering, readable from both sides
  const letters = calTextTex('SATHER GATE', 768, 96, '#2c5c54', '#bfe3d6', '600 62px Georgia, "Times New Roman", serif');
  const lm = new THREE.MeshStandardMaterial({ map: letters, metalness: 0.3, roughness: 0.5 });
  const apex = RC + (RI + RB) / 2;
  for (const s of [1, -1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.58), lm); pl.position.set(0, apex - 0.02, s * 0.22); pl.rotation.y = s > 0 ? 0 : Math.PI; G.add(pl); }
  // ── granite piers with relief panels, inscriptions and globe lamps ──
  const granite = new THREE.MeshStandardMaterial({ color: srgbCol(0xc4bfb4), roughness: 0.85 });
  const relief = new THREE.MeshStandardMaterial({ color: srgbCol(0xd9d5cc), roughness: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ color: srgbCol(0xa9c9c2), emissive: 0xfff0c8, emissiveIntensity: 0.1, metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.85 });
  CAL_STATE.glowMats.push(glass);
  const insc = (lines) => {
    const c2 = calCanvas(256, 160), q = c2.getContext('2d');
    q.fillStyle = '#c4bfb4'; q.fillRect(0, 0, 256, 160); q.fillStyle = '#6b665c'; q.textAlign = 'center';
    lines.forEach((l, i) => { q.font = i === 1 ? '600 30px Georgia, serif' : '24px Georgia, serif'; q.fillText(l, 128, 45 + i * 42); });
    return new THREE.MeshStandardMaterial({ map: calTex(c2, false), roughness: 0.85 });
  };
  const lamp = (x, y) => {
    calBox(0.9, 0.35, 0.9, solidBronze, x, y + 0.17, 0, G);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.6, 10), solidBronze); st.position.set(x, y + 0.65, 0); G.add(st);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), glass); gl.position.set(x, y + 1.7, 0); G.add(gl);
    for (const ry of [0, Math.PI / 2]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.045, 6, 28), solidBronze); t.position.set(x, y + 1.7, 0); t.rotation.y = ry; G.add(t); }
    const eq = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.06, 6, 28), solidBronze); eq.position.set(x, y + 1.7, 0); eq.rotation.x = Math.PI / 2; G.add(eq);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 8), solidBronze); fin.position.set(x, y + 2.75, 0); G.add(fin);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), solidBronze); kn.position.set(x, y + 2.42, 0); G.add(kn);
  };
  const pier = (x, w, h, text) => {
    calBox(w + 0.5, 0.7, w + 0.5, granite, x, 0.35, 0, G);
    calBox(w, h - 1.6, w, granite, x, 0.7 + (h - 1.6) / 2, 0, G);
    calBox(w + 0.35, 0.35, w + 0.35, granite, x, h - 0.72, 0, G);           // cornice
    calBox(w + 0.15, 0.25, w + 0.15, granite, x, h - 0.42, 0, G);
    calBox(w - 0.3, 0.32, w - 0.3, granite, x, h - 0.14, 0, G);
    for (const s of [-1, 1]) {
      const rp = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 1.9, 0.06), relief); rp.position.set(x, h - 2.6, s * (w / 2 + 0.03)); G.add(rp);
      const fig = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.3, 8), relief); fig.position.set(x, h - 2.65, s * (w / 2 + 0.1)); G.add(fig);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), relief); hd.position.set(x, h - 1.88, s * (w / 2 + 0.1)); G.add(hd);
    }
    if (text) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.85, w * 0.53), insc(text)); m.position.set(x, 3.0, -(w / 2 + 0.01)); m.rotation.y = Math.PI; G.add(m); }
    lamp(x, h);
  };
  // viewer approaching from Sproul looks along +z, so their left is +x
  pier(PX, PW, PH, ['ERECTED BY', 'JANE K SATHER', 'MDCCCCVIII']);
  pier(-PX, PW, PH, ['IN MEMORY OF', 'PEDER SATHER', '1810 - 1886']);
  pier(15.3, 2.4, 8.4); pier(-15.3, 2.4, 8.4);
  // granite balustrades along the bridge over Strawberry Creek, just north of the gate
  for (const s of [-1, 1]) {
    const x = s * 7.4, z0 = 1.6, z1 = 17;
    calBox(0.55, 0.3, z1 - z0, granite, x, 0.15, (z0 + z1) / 2, G);
    calBox(0.6, 0.2, z1 - z0, granite, x, 1.05, (z0 + z1) / 2, G);
    for (let z = z0 + 0.25; z < z1; z += 0.34) {
      const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.65, 8), granite); bl.position.set(x, 0.62, z); G.add(bl);
    }
    calBox(0.75, 1.3, 0.75, granite, x, 0.65, z1, G);
  }
  // herringbone brick plaza at the gate
  const bc = calCanvas(256, 256), bq = bc.getContext('2d'), BR = envRng(3);
  bq.fillStyle = '#7d3e30'; bq.fillRect(0, 0, 256, 256);
  for (let y = -256; y < 512; y += 16) for (let x = -256; x < 512; x += 32) {
    for (const [dx, dy, w, h] of [[0, 0, 30, 14], [16, 16, 14, 30]]) {
      bq.fillStyle = `rgb(${150 + BR() * 30 | 0},${68 + BR() * 18 | 0},${52 + BR() * 14 | 0})`;
      bq.save(); bq.translate(x + dx + (y / 16) * 16 % 32, y + dy); bq.rotate(Math.PI / 4); bq.fillRect(1, 1, w - 2, h - 2); bq.restore();
    }
  }
  const bt = calTex(bc); bt.repeat.set(9, 4);
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(34, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  plaza.position.set(0, 0.025, -5.5); plaza.receiveShadow = true; G.add(plaza);
  G.scale.setScalar(1 / 1.4);
  grp.add(calBake(G));
}

// East wall of Chávez, the face the Golden Bear Cafe turns toward Upper Sproul and Ludwig's Fountain.
// Photo: the white folded canopy is on this plaza side, nearest the fountain, not on the Lower Sproul wall.
function calGBCFace(D) {
  const b = D.b.find(x => x.n && x.n.indexOf('Chavez') >= 0);
  if (!b) return null;
  const ring = calPairs(b.o);
  const edges = [];
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nx > 0.9 && e.mx > -160 && e.L > 3 && e.mz > 204 && e.mz < 229) edges.push(e);
  }
  if (!edges.length) return null;
  let nx = 0, nz = 0, L = 0, sx = 0, sz = 0;
  for (const e of edges) {
    nx += e.nx * e.L; nz += e.nz * e.L; L += e.L;
    sx += e.mx * e.L; sz += e.mz * e.L;
  }
  const nL = Math.hypot(nx, nz) || 1;
  nx /= nL; nz /= nL;
  const mx = sx / L, mz = sz / L;
  const grade = calTerrainY(mx + nx * 4, mz + nz * 4);
  return { b, ring, nx, nz, mx, mz, L, grade, eave: grade + 3.75 };
}
// Golden Bear Cafe, from the Sproul side: a white folded canopy cantilevered toward the fountain.
// Local +z points east into Upper Sproul. The zigzag is the elevation you see from the plaza.
function calBearTex() {
  const S = 256, cv = calCanvas(S, S), g = cv.getContext('2d');
  g.clearRect(0, 0, S, S);
  g.fillStyle = '#1c2430';
  g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#c4a46a'; g.lineWidth = 10;
  g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#d7c4a2';
  g.beginPath(); g.ellipse(112, 150, 40, 26, -0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(156, 118, 22, 18, 0.35, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(168, 92, 12, 0, Math.PI * 2); g.fill();
  const t = calTex(cv, false); t.encoding = THREE.sRGBEncoding; return t;
}
function calCmuTex() {
  const c = calCanvas(128, 64), g = c.getContext('2d');
  g.fillStyle = '#c9c3b6'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#b7b1a4';
  for (let row = 0; row < 4; row++) {
    const y = row * 16, shift = (row % 2) * 16;
    for (let col = -1; col < 5; col++) g.fillRect(col * 32 + shift + 1, y + 1, 30, 14);
  }
  const t = calTex(c); t.repeat.set(4, 2); return t;
}
// The preview cafe, seated on the east face. Local +X points out toward Ludwig's Fountain.
function calGBC(D, grpOut) {
  const S = calGBCFace(D);
  if (!S) return;
  const floorY = 0.78, zG0 = -16.5, zG1 = 6.2, zWall = 7.05;
  const zC = (zG0 + zG1) / 2;
  const G = new THREE.Group();
  G.position.set(S.mx + S.nx * 0.35 + S.nz * zC, S.grade, S.mz + S.nz * 0.35 - S.nx * zC);
  G.rotation.y = Math.atan2(-S.nz, S.nx);

  const cmu = new THREE.MeshStandardMaterial({ map: calCmuTex(), roughness: 0.94 });
  const frame = new THREE.MeshStandardMaterial({ color: srgbCol(0x2c3338), roughness: 0.45, metalness: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: srgbCol(0x9bb4c0), roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  const glow = new THREE.MeshStandardMaterial({ color: srgbCol(0xffe1b0), emissive: srgbCol(0xffb45a), emissiveIntensity: 0.7, roughness: 0.8 });
  const pad = new THREE.MeshStandardMaterial({ color: srgbCol(0xd8d3c9), roughness: 0.9 });
  const potMat = new THREE.MeshStandardMaterial({ color: srgbCol(0xf7f5f1), roughness: 0.55 });
  const soil = new THREE.MeshStandardMaterial({ color: srgbCol(0x2c2118), roughness: 0.95 });
  const leaf = new THREE.MeshStandardMaterial({ color: srgbCol(0x3c6a32), roughness: 0.8 });
  const leafDark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2f5528), roughness: 0.85 });

  calBox(16, 3.15, 0.42, cmu, -8.2, 1.57, zWall, G);
  calBox(0.42, 3.15, 8, cmu, -16.1, 1.57, zWall - 4, G);
  calBox(6.2, 2.2, zG1 - zG0 - 1.4, glow, -3.4, floorY + 1.25, zC, G);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(zG1 - zG0 - 0.4, 3.15), glass);
  pane.position.set(0.06, floorY + 1.65, zC); pane.rotation.y = Math.PI / 2; G.add(pane);
  for (let z = zG0 + 0.2; z <= zG1 - 0.15; z += 1.85) calBox(0.07, 3.1, 0.07, frame, 0.1, floorY + 1.6, z, G);
  calBox(0.08, 0.07, zG1 - zG0, frame, 0.1, floorY + 0.06, zC, G);
  calBox(0.1, 0.08, zG1 - zG0, frame, 0.1, floorY + 3.18, zC, G);

  const bays = 5, bay = (zG1 - zG0 + 0.6) / bays, zR0 = zG0 - 0.2;
  const xIn = -8.2, xOut = 3.4, yv = floorY + 3.25, yp = floorY + 5.7, thick = 0.09;
  const top = calBatch(), soff = calBatch(), rim = calBatch();
  const roofC = srgbCol(0xf4f1ea), soffC = srgbCol(0xf8f5ef), lipC = srgbCol(0x2e343a);
  const sd = p => [p[0], p[1] - thick, p[2]];
  const push = (B, a, b, c, col) => calTri(B, a, b, c, col, false);
  for (let i = 0; i < bays; i++) {
    const zL = zR0 + i * bay, zR = zL + bay, zm = (zL + zR) / 2;
    const L0 = [xIn, yv, zL], L1 = [xOut, yv, zL], P0 = [xIn, yp, zm], P1 = [xOut, yp, zm], R0 = [xIn, yv, zR], R1 = [xOut, yv, zR];
    push(top, L0, P0, P1, roofC); push(top, L0, P1, L1, roofC);
    push(top, R0, R1, P1, roofC); push(top, R0, P1, P0, roofC);
    push(soff, sd(L0), sd(P1), sd(P0), soffC); push(soff, sd(L0), sd(L1), sd(P1), soffC);
    push(soff, sd(R0), sd(P1), sd(R1), soffC); push(soff, sd(R0), sd(P0), sd(P1), soffC);
    push(soff, sd(L1), sd(P1), sd(R1), soffC);
    const lip = (a, bq) => { push(rim, a, bq, sd(bq), lipC); push(rim, a, sd(bq), sd(a), lipC); };
    lip(L1, P1); lip(P1, R1);
    if (i === 0) lip(L0, L1);
    if (i === bays - 1) lip(R1, R0);
  }
  const plate = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
  G.add(calMesh(top, plate));
  G.add(calMesh(soff, plate));
  G.add(calMesh(rim, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })));
  const lampMat = new THREE.MeshStandardMaterial({ color: srgbCol(0xfff6e4), emissive: srgbCol(0xffe6b0), emissiveIntensity: 0.8 });
  for (let i = 0; i <= bays; i++) {
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampMat);
    gl.position.set(1.15, yv - 0.42, zR0 + i * bay); G.add(gl);
  }

  const stairZ = 3.2, stairD = 4.4, zNorth = stairZ - stairD / 2, zSouth = stairZ + stairD / 2;
  calBox(2.8, floorY, zSouth - zNorth + 0.3, pad, 1.5, floorY / 2, (zNorth + zSouth) / 2, G);
  calBox(6.3, floorY, 0.7 - (-15.6), pad, 3.25, floorY / 2, (0.7 - 15.6) / 2, G);
  const rail = (x0, z0, x1, z1, y) => {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.045, 0.045), frame);
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
    G.add(m);
  };
  for (let z = -15.2; z <= 0.4; z += 2.0) calBox(0.045, 0.9, 0.045, frame, 6.35, floorY + 0.45, z, G);
  rail(6.35, -15.6, 6.35, 0.6, floorY + 0.9);
  const grass = new THREE.MeshStandardMaterial({ color: srgbCol(0x3e6a34), roughness: 0.85 });
  for (let z = -14.8; z <= -2.2; z += 0.85) {
    const clump = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.4, 5), grass);
    clump.position.set(5.95, floorY + 0.2, z); G.add(clump);
  }
  const nStep = 5, xOuter = 7.6, xInner = 2.85, tread = (xOuter - xInner) / nStep;
  for (let i = 0; i < nStep; i++) {
    calBox(tread * 0.94, floorY / nStep, stairD, pad, xOuter - tread * (i + 0.5), (floorY / nStep) * (i + 0.5), stairZ, G);
  }
  const slope = (x0, y0, x1, y1, z) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.05, 0.05), frame);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
    m.rotation.z = Math.atan2(dy, dx);
    G.add(m);
  };
  slope(xOuter + 0.1, 0.95, xInner - 0.1, 0.95 + floorY, zNorth);
  slope(xOuter + 0.1, 0.95, xInner - 0.1, 0.95 + floorY, zSouth);
  for (const z of [zNorth, zSouth]) {
    calBox(0.045, 0.95, 0.045, frame, xOuter + 0.1, 0.48, z, G);
    calBox(0.045, 0.9, 0.045, frame, xInner - 0.05, floorY + 0.45, z, G);
  }

  const planter = (x, z) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.78, 12), potMat);
    pot.position.set(x, 0.39, z); pot.castShadow = true; G.add(pot);
    const dirt = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 10), soil);
    dirt.position.set(x, 0.76, z); G.add(dirt);
    [[0, 1.02, 0, 0.24], [0.14, 0.94, 0.06, 0.16], [-0.12, 0.92, -0.04, 0.17]].forEach(([dx, y, dz, r], i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 6, 5), i % 2 ? leaf : leafDark);
      s.position.set(x + dx, y, z + dz); G.add(s);
    });
  };
  for (let x = -14.2; x <= -1.4; x += 2.4) planter(x, zWall + 1.45);
  for (let x = -14.6; x <= -0.8; x += 2.2) calBox(0.04, 0.85, 0.04, frame, x, 0.42, zWall + 2.7, G);
  rail(-15, zWall + 2.7, -0.4, zWall + 2.7, 0.85);

  const wood = new THREE.MeshStandardMaterial({ color: srgbCol(0x6d5344), roughness: 0.65 });
  const shade = new THREE.MeshStandardMaterial({ color: srgbCol(0xf7f4ee), roughness: 0.7, side: THREE.DoubleSide });
  for (const z of [-12.2, -7.6, -3.2]) {
    calBox(1.15, 0.06, 1.15, wood, 3.4, floorY + 0.74, z, G);
    calBox(0.08, 0.7, 0.08, frame, 3.4, floorY + 0.38, z, G);
    for (const [dx, dz] of [[-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]]) {
      calBox(0.34, 0.06, 0.34, frame, 3.4 + dx, floorY + 0.46, z + dz, G);
    }
    const u = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.28, 8), shade);
    u.position.set(3.4, floorY + 2.45, z); G.add(u);
  }

  const bear = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ map: calBearTex() }));
  bear.position.set(0.22, floorY + 2.35, 5.0); bear.rotation.y = Math.PI / 2; bear.scale.set(0.75, 1.2, 1); G.add(bear);
  const signCv = calCanvas(640, 80), sg = signCv.getContext('2d');
  sg.clearRect(0, 0, 640, 80);
  sg.fillStyle = '#24180f'; sg.font = '600 36px sans-serif'; sg.fillText('THE GOLDEN BEAR', 12, 52);
  const signMap = calTex(signCv, false);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.42), new THREE.MeshBasicMaterial({ map: signMap, transparent: true }));
  sign.position.set(0.18, floorY + 2.5, 2.4); sign.rotation.y = Math.PI / 2; G.add(sign);

  grpOut.add(calBake(G));
}

// César Chávez Student Center. The aerial roof is red clay tile; the cafe glass is the east front.
function calChavez(D, grpOut) {
  const S = calGBCFace(D);
  if (!S) return;
  const { ring } = S;
  const grade = S.grade, wallTop = grade + 5.2;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const skirtY = (x, z) => Math.min(wallTop - 0.4, calTerrainY(x, z) - 0.15);
  const facesCafe = (a, b) => {
    const e = calEdgeOut(ring, a, b);
    return e.nx > 0.85 && e.mx > -160 && e.mz > 200 && e.mz < 228;
  };
  const block = new THREE.MeshStandardMaterial({ color: srgbCol(0xd7d2c6), roughness: 0.94 });
  const solid = calBatch();
  calWalls(solid, ring, skirtY, wallTop, white, false, 8, 2.6, 0, (a, b) => !facesCafe(a, b));
  G.add(calMesh(solid, block));
  const above = calBatch();
  calWalls(above, ring, grade + 4.35, wallTop, white, false, 8, 2.6, grade + 4.35, facesCafe);
  G.add(calMesh(above, block));
  // Repeated low gables along the real footprint: light planes, terracotta bargeboards,
  // a deep south overhang, the white pedestrian bridge, and the louvered wing.
  const folds = calBatch(), soff = calBatch(), light = srgbCol(0xe7e1d6), whiteC = new THREE.Color(1, 1, 1);
  let minX = 1e9, maxX = -1e9;
  for (const p of ring) { if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0]; }
  const spansAt = (x) => {
    const zs = [];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      if ((a[0] <= x && b[0] > x) || (b[0] <= x && a[0] > x)) {
        const t = (x - a[0]) / (b[0] - a[0]);
        zs.push(a[1] + (b[1] - a[1]) * t);
      }
    }
    zs.sort((p, q) => p - q);
    const out = [];
    for (let k = 0; k + 1 < zs.length; k += 2) if (zs[k + 1] - zs[k] > 6) out.push([zs[k], zs[k + 1]]);
    return out;
  };
  const slope = (B, x0, y0, x1, y1, zN, zS, col) => {
    calTri(B, [x0, y0, zN], [x0, y0, zS], [x1, y1, zS], col);
    calTri(B, [x0, y0, zN], [x1, y1, zS], [x1, y1, zN], col);
  };
  const bays = Math.max(5, Math.round((maxX - minX) / 12));
  const bay = (maxX - minX) / bays;
  const lip = new THREE.MeshStandardMaterial({ color: srgbCol(0xa34732), roughness: 0.64 });
  const glassM = new THREE.MeshStandardMaterial({ color: srgbCol(0x9eb4be), roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  let southEdge = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz > 0.75 && e.L > 10 && (!southEdge || e.L > southEdge.L)) southEdge = e;
  }
  for (let i = 0; i < bays; i++) {
    const xL = minX + i * bay, xR = xL + bay, xm = (xL + xR) / 2;
    for (const sp of spansAt(xm)) {
    const zN = sp[0] - 0.8, zS = sp[1] + 2.0, yv = wallTop + 0.12, yp = wallTop + 1.75;
    slope(folds, xL, yv, xm, yp, zN, zS, light);
    slope(folds, xm, yp, xR, yv, zN, zS, light);
    slope(soff, xL, yv - 0.22, xm, yp - 0.22, zN, zS + 0.3, whiteC);
    slope(soff, xm, yp - 0.22, xR, yv - 0.22, zN, zS + 0.3, whiteC);
    const barge = (x0, y0, x1, y1, z) => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.32, 0.46), lip);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
      m.rotation.z = Math.atan2(dy, dx);
      m.castShadow = true; G.add(m);
    };
    barge(xL, yv, xm, yp, zS); barge(xm, yp, xR, yv, zS);
    barge(xL, yv, xm, yp, zN); barge(xm, yp, xR, yv, zN);
    calBox(bay * 0.9, 1.15, 0.1, glassM, xm, wallTop - 0.65, sp[1] + 0.15, G, false);
    }
  }
  G.add(calMesh(folds, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })));
  G.add(calMesh(soff, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide })));
  if (southEdge) {
    const bridge = new THREE.MeshStandardMaterial({ color: srgbCol(0xf6f3ee), roughness: 0.62 });
    const yaw = Math.atan2(southEdge.nx, southEdge.nz);
    const len = Math.min(southEdge.L - 1, 38);
    const out = 3.4;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.55, 3.6), bridge);
    deck.rotation.y = yaw;
    deck.position.set(southEdge.mx + southEdge.nx * out, grade + 2.7, southEdge.mz + southEdge.nz * out);
    deck.castShadow = true; G.add(deck);
    const posts = Math.max(3, Math.round(len / 8));
    for (let k = 0; k < posts; k++) {
      const s = (k / (posts - 1) - 0.5) * (len - 1.4);
      const x = southEdge.mx + southEdge.dx * s + southEdge.nx * out;
      const z = southEdge.mz + southEdge.dz * s + southEdge.nz * out;
      calBox(0.38, 2.7, 0.38, bridge, x, grade + 1.35, z, G);
    }
    const east = southEdge.dx > 0 ? 1 : -1;
    const louver = new THREE.MeshStandardMaterial({ color: srgbCol(0xb9925c), roughness: 0.68 });
    const nSlat = 18;
    for (let k = 0; k < nSlat; k++) {
      const s = east * (len * 0.22 + (k / (nSlat - 1)) * len * 0.28);
      const x = southEdge.mx + southEdge.dx * s + southEdge.nx * 0.8;
      const z = southEdge.mz + southEdge.dz * s + southEdge.nz * 0.8;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.1, 0.85), louver);
      slat.rotation.y = yaw; slat.position.set(x, grade + 2.7, z); slat.castShadow = true; G.add(slat);
    }
  }
  grpOut.add(calBake(G));
}
// MLK Student Union. The 2015 rebuild (Moore Ruble Yudell) kept the concrete upper floors and
// added a two-storey glass room on the Lower Sproul side plus a glazed shopfront on Bancroft.
// Palette from the project description: board-formed concrete, warm terracotta, glass, metal.
const MLK_NAME = 'Martin Luther King Jr. Student Union';
function calMLK(D, grpOut) {
  const b = D.b.find(x => x.n === MLK_NAME); if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = b.h || 20.4, gH = 4.8, fH = (H - gH) / 4;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const conc = new THREE.MeshStandardMaterial({ color: srgbCol(0xe4ded2), roughness: 0.76 });
  const glass = calWinMat(calWindowTex({
    bays: 1, floors: 1, px: 96, win: [0.03, 0.05, 0.97, 0.94],
    glass: ['#9eb4be', '#24323c'], band: '#cfc8bc', mull: 2, lit: 0.55, seed: 41,
  }), { roughness: 0.16, metalness: 0.14 });
  const upper = calWinMat(calMlkStripeTex(), { roughness: 0.62 });
  const skirt = calBatch();
  calWalls(skirt, ring, (x, z) => Math.min(floor, calTerrainY(x, z) - 0.15), floor, white, false, 8, 4, floor);
  G.add(calMesh(skirt, conc));
  const gnd = calBatch();
  calWalls(gnd, ring, floor, floor + gH, white, false, 7.2, gH, floor);
  G.add(calMesh(gnd, glass));
  const up = calBatch();
  calWalls(up, ring, floor + gH, floor + H, white, false, 6.4, fH, floor + gH);
  G.add(calMesh(up, upper));
  const cap = calBatch();
  calWalls(cap, ring, floor + H, floor + H + 0.65, srgbCol(0xc9c3b6));
  calCap(cap, ring, [], floor + H + 0.65, srgbCol(0xb7b2a6));
  G.add(calMesh(cap, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })));
  let west = null, south = null, north = null;
  const easts = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length];
    const e = calEdgeOut(ring, a, c);
    if (e.nx < -0.8 && (!west || e.L > west.L)) west = e;
    if (e.nx > 0.75 && e.L > 18) easts.push(e);
    if (e.nz > 0.85 && e.L > 12 && (!south || e.L > south.L)) south = e;
    if (e.nz < -0.8 && e.L > 14 && (!north || e.L > north.L)) north = e;
    if (e.L < 8 || e.nx < -0.8) continue;
    const n = Math.max(1, Math.round(e.L / 7.5));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = a[0] + (c[0] - a[0]) * t + e.nx * 0.32;
      const z = a[1] + (c[1] - a[1]) * t + e.nz * 0.32;
      calBox(0.46, H - gH, 0.46, conc, x, floor + gH + (H - gH) / 2, z, G);
    }
  }
  const terra = new THREE.MeshStandardMaterial({ color: srgbCol(0xc46b45), roughness: 0.62 });
  const metal = new THREE.MeshStandardMaterial({ color: srgbCol(0x8e9296), metalness: 0.4, roughness: 0.38 });
  const pavilion = new THREE.MeshStandardMaterial({ color: srgbCol(0x9bb0b8), roughness: 0.08, metalness: 0.22, transparent: true, opacity: 0.48, side: THREE.DoubleSide });
  const glassBar = (e, depth, height, shed, fasciaMat) => {
    if (!e) return;
    const len = Math.max(8, e.L - 1.4);
    const yaw = Math.atan2(e.nx, e.nz);
    const ox = e.mx + e.nx * (depth * 0.5 + 0.35), oz = e.mz + e.nz * (depth * 0.5 + 0.35);
    const base = Math.min(floor, calTerrainY(ox, oz));
    const body = new THREE.Mesh(new THREE.BoxGeometry(len, height, depth), pavilion);
    body.rotation.y = yaw;
    body.position.set(ox, base + height / 2, oz);
    body.castShadow = true; G.add(body);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(len + 0.8, 0.55, depth + 1.3), fasciaMat || terra);
    fascia.rotation.y = yaw;
    fascia.position.set(e.mx + e.nx * (depth * 0.5 + 0.55), base + height + 0.2, e.mz + e.nz * (depth * 0.5 + 0.55));
    fascia.castShadow = true; G.add(fascia);
    const bays = Math.max(3, Math.round(len / 3.3));
    for (let k = 0; k <= bays; k++) {
      const s = (k / bays - 0.5) * len;
      const x = e.mx + e.dx * s + e.nx * (depth + 0.15);
      const z = e.mz + e.dz * s + e.nz * (depth + 0.15);
      calBox(0.12, height, 0.12, metal, x, base + height / 2, z, G, false);
    }
    if (!shed) return;
    const roof = calBatch(), col = new THREE.Color(1, 1, 1);
    const half = len / 2, yIn = base + height + 0.15, yOut = yIn - 1.15;
    const P = (s, o, y) => [e.mx + e.dx * s + e.nx * o, y, e.mz + e.dz * s + e.nz * o];
    calTri(roof, P(-half, 0.5, yIn), P(half, 0.5, yIn), P(half, depth + 1.1, yOut), col);
    calTri(roof, P(-half, 0.5, yIn), P(half, depth + 1.1, yOut), P(-half, depth + 1.1, yOut), col);
    G.add(calMesh(roof, new THREE.MeshStandardMaterial({ color: srgbCol(0x3a4046), vertexColors: true, roughness: 0.45, metalness: 0.2, side: THREE.DoubleSide })));
  };
  const roofGray = new THREE.MeshStandardMaterial({ color: srgbCol(0x8d9399), metalness: 0.45, roughness: 0.4 });
  glassBar(west, 6.4, 7.6, false);
  glassBar(south, 6.8, 8.4, false, roofGray);
  for (const e of easts) calMlkTrellis(G, e, floor + H + 0.7, metal);
  // The plaza stair up from Lower Sproul is calDeckSteps, so this face stays a wall.
  grpOut.add(calBake(G));
}

// Vertical red and off-white bays, one window in the light bay. Repeats along the upper floors.
function calMlkStripeTex() {
  const px = 128, cv = calCanvas(px * 2, px), g = cv.getContext('2d');
  const lc = calCanvas(px * 2, px), l = lc.getContext('2d');
  g.fillStyle = '#b84332'; g.fillRect(0, 0, px, px);
  g.fillStyle = '#c75a42'; g.fillRect(px * 0.08, px * 0.06, px * 0.84, px * 0.88);
  g.fillStyle = '#e6e1d6'; g.fillRect(px, 0, px, px);
  g.fillStyle = '#f3f0e8'; g.fillRect(px + 6, 5, px - 12, px - 10);
  const x0 = px * 1.22, y0 = px * 0.18, w = px * 0.56, h = px * 0.62;
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, '#b7c6ce'); gr.addColorStop(1, '#31424c');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.strokeStyle = '#f7f4ee'; g.lineWidth = 4; g.strokeRect(x0, y0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0 + w * 0.5, y0); g.lineTo(x0 + w * 0.5, y0 + h); g.stroke();
  g.beginPath(); g.moveTo(x0, y0 + h * 0.45); g.lineTo(x0 + w, y0 + h * 0.45); g.stroke();
  l.fillStyle = '#000'; l.fillRect(0, 0, px * 2, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 3, y0 + 3, w * 0.46, h * 0.4);
  return { map: calTex(cv), lit: calTex(lc) };
}

// Open steel frame above the roof, the part that breaks the flat silhouette.
function calMlkTrellis(G, east, yBase, metal) {
  if (!east) return;
  const yaw = Math.atan2(east.nx, east.nz);
  const span = Math.min(east.L - 6, 56);
  const steel = new THREE.MeshStandardMaterial({ color: srgbCol(0xd8dce0), metalness: 0.6, roughness: 0.32 });
  for (const inset of [1.6, 9, 18]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(span, 0.18, 0.28), steel);
    rail.rotation.y = yaw;
    rail.position.set(east.mx - east.nx * inset, yBase + 3.1, east.mz - east.nz * inset);
    rail.castShadow = true; G.add(rail);
  }
  for (let k = 0; k < 8; k++) {
    const s = (k / 7 - 0.5) * span;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 20), steel);
    beam.rotation.y = yaw;
    beam.position.set(east.mx + east.dx * s - east.nx * 9, yBase + 3.1, east.mz + east.dz * s - east.nz * 9);
    beam.castShadow = true; G.add(beam);
    calBox(0.18, 3.1, 0.18, metal, east.mx + east.dx * s - east.nx * 1.6, yBase + 1.55, east.mz + east.dz * s - east.nz * 1.6, G, false);
    calBox(0.18, 3.1, 0.18, metal, east.mx + east.dx * s - east.nx * 18, yBase + 1.55, east.mz + east.dz * s - east.nz * 18, G, false);
  }
}

// Planters and bollards along MLK's Lower Sproul face, on the light sidewalk and the brick.
function calMlkPlaza(grpOut) {
  const G = new THREE.Group();
  const pole = new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f1ea), roughness: 0.5 });
  const pot = new THREE.MeshStandardMaterial({ color: srgbCol(0xd9d4ca), roughness: 0.82 });
  const soil = new THREE.MeshStandardMaterial({ color: srgbCol(0x6b4c34), roughness: 0.95 });
  const leaf = new THREE.MeshStandardMaterial({ color: srgbCol(0x3c7436), roughness: 0.86 });
  // One row across the brick path at the Bancroft end, where the marked circles sit.
  // Offsets are metres across the path: negative toward MLK, positive toward the grass.
  const line = [[-109, 329.1], [-109.4, 326.2], [-110.9, 317.6]];
  let remain = 4.8, ux = 0, uz = -1, px = line[0][0], pz = line[0][1];
  for (let i = 0; i < line.length - 1 && remain > 0; i++) {
    const dx = line[i + 1][0] - line[i][0], dz = line[i + 1][1] - line[i][1], L = Math.hypot(dx, dz);
    ux = dx / L; uz = dz / L;
    const step = Math.min(remain, L);
    px = line[i][0] + ux * step; pz = line[i][1] + uz * step;
    remain -= step;
  }
  const rx = -uz, rz = ux;
  for (const off of [-4.61, -3.28, -1.56, 0.16, 1.64, 3.36, 5.23, 7.19]) {
    const x = px + rx * off, z = pz + rz * off, y = calTerrainY(x, z);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.92, 10), pole);
    m.position.set(x, y + 0.46, z); m.castShadow = true; G.add(m);
  }
  for (let z = 274; z <= 316; z += 14) {
    const x = -191.4, y = calTerrainY(x, z);
    calBox(1.8, 0.4, 1.2, pot, x, y + 0.2, z, G, false);
    calBox(1.4, 0.08, 0.85, soil, x, y + 0.44, z, G, false);
    for (const [dx, dz, r] of [[-0.32, 0.12, 0.3], [0.28, -0.08, 0.36], [0.02, 0.16, 0.2]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), leaf);
      s.scale.y = 0.7; s.position.set(x + dx, y + 0.58, z + dz); s.castShadow = true; G.add(s);
    }
  }
  grpOut.add(calBake(G));
}

// One storey of punched stone windows. The wall UV repeats this once per floor and once per bay.
function calSproulWinTex() {
  const px = 168, cv = calCanvas(px, px), g = cv.getContext('2d');
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  g.fillStyle = '#e6e2d8'; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(90,80,60,0.045)'; g.fillRect((i * 47) % px, (i * 29) % px, 2, 2); }
  g.strokeStyle = 'rgba(140,130,112,0.38)'; g.lineWidth = 1;
  for (let y = 7; y < px; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(px, y); g.stroke(); }
  g.strokeStyle = 'rgba(150,140,122,0.22)';
  for (let x = 0; x < px; x += 42) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, px); g.stroke(); }
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  const x0 = px * 0.30, x1 = px * 0.70, y0 = px * 0.20, y1 = px * 0.66;
  g.fillStyle = '#f3f0e8'; g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 12);
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#8ea0ac'); gr.addColorStop(1, '#243038');
  g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = 'rgba(255,252,246,0.75)'; g.lineWidth = 2; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  g.strokeStyle = 'rgba(20,26,32,0.45)'; g.lineWidth = 1.5;
  const mid = (y0 + y1) * 0.55, xm = (x0 + x1) / 2;
  g.beginPath(); g.moveTo(x0, mid); g.lineTo(x1, mid); g.stroke();
  g.beginPath(); g.moveTo(xm, y0); g.lineTo(xm, y1); g.stroke();
  g.fillStyle = '#d9d3c6'; g.fillRect(x0 - 8, y1, x1 - x0 + 16, 7);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 3, y0 + 3, xm - x0 - 5, mid - y0 - 4);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calSproulNameTex() {
  const cv = calCanvas(768, 96), g = cv.getContext('2d');
  g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, 768, 96);
  g.fillStyle = '#2c3844'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('SPROUL HALL', 384, 50);
  return calTex(cv, false);
}
// Dwinelle Hall from the south plaza: cream walls, a regular punched-window grid,
// a red clay hip roof, and a short run of steps at the center of the long face.
function calDwinelle(D, grpOut) {
  const b = D.b.find(x => x.n === 'Dwinelle Hall');
  if (!b) return;
  const ring = calPairs(b.o);
  const holes = (b.x || []).map(calPairs);
  const face = calLongFace(ring);
  if (!face) return;
  const foot = calFootY(ring.concat(...holes));
  const grade = Math.max(foot, calTerrainY(face.mx, face.mz));
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const plinth = 0.85, floors = 3, floorH = 4.0, cornH = 0.55;
  const yWin = grade + plinth, yTop = yWin + floors * floorH, yEave = yTop + cornH;
  const skin = calWinMat(calWindowTex({
    bays: 1, floors: 1, px: 128, win: [0.24, 0.15, 0.76, 0.78],
    glass: ['#6e8798', '#1a242c'], band: '#f7f4ee', mull: 1, lit: 0.16, seed: 29,
  }), { roughness: 0.8 });
  const walls = calBatch();
  calWalls(walls, ring, yWin, yTop, white, false, 3.35, floorH, yWin);
  holes.forEach(h => calWalls(walls, h, yWin, yTop, white, true, 3.35, floorH, yWin));
  G.add(calMesh(walls, skin));
  const cream = srgbCol(0xf4f0e8);
  const trim = calBatch();
  const skirtY = (x, z) => Math.min(yWin, calTerrainY(x, z) - 0.2);
  calWalls(trim, ring, skirtY, yWin, cream, false, 8, 4, grade);
  holes.forEach(h => calWalls(trim, h, skirtY, yWin, cream, true, 8, 4, grade));
  calWalls(trim, ring, yTop, yEave, cream, false, 8, cornH, yTop);
  holes.forEach(h => calWalls(trim, h, yTop, yEave, cream, true, 8, cornH, yTop));
  G.add(calMesh(trim, new THREE.MeshStandardMaterial({ color: srgbCol(0xf7f4ee), vertexColors: true, roughness: 0.82 })));
  const cap = calBatch();
  calCap(cap, ring, holes, yEave, white, true, 4);
  const tile = new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.72, flatShading: true, side: THREE.DoubleSide });
  G.add(calMesh(cap, tile));
  const hip = calBatch();
  const roofWhite = new THREE.Color(1, 1, 1);
  const inRing = (poly, x, z) => {
    let w = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-9) + xi) w = !w;
    }
    return w;
  };
  const onRoof = (x, z) => inRing(ring, x, z) && holes.every(h => !inRing(h, x, z));
  // Clay slope above the long eaves. Both ends of the ridge have to stay on the roof,
  // so a jog at a notch cannot kick a fin up into the court.
  const shed = (poly, sign) => {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const e = calEdgeOut(poly, a, b);
      if (e.L < 3) continue;
      const samples = [0.12, 0.5, 0.88].map(t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      let depth = 4.2;
      for (; depth >= 2.2; depth -= 0.4) {
        if (samples.every(p => onRoof(p[0] + e.nx * sign * depth, p[1] + e.nz * sign * depth))) break;
      }
      if (depth < 2.2) continue;
      const rise = Math.max(2.6, depth * 0.72), oh = 1.2;
      const ev = (p) => [p[0] - e.nx * sign * oh, yEave + 0.05, p[1] - e.nz * sign * oh];
      const rg = (p) => [p[0] + e.nx * sign * depth, yEave + rise, p[1] + e.nz * sign * depth];
      calTri(hip, ev(a), ev(b), rg(b), roofWhite);
      calTri(hip, ev(a), rg(b), rg(a), roofWhite);
    }
  };
  shed(ring, -1);
  holes.forEach(h => shed(h, 1));
  G.add(calMesh(hip, tile));
  const F = new THREE.Group();
  F.position.set(face.mx, grade, face.mz);
  F.rotation.y = Math.atan2(face.nx, face.nz);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe6e1d6), roughness: 0.84 });
  const doorM = new THREE.MeshStandardMaterial({ color: srgbCol(0x2c3840), roughness: 0.42 });
  const clay = new THREE.MeshStandardMaterial({ color: srgbCol(0xc24e38), roughness: 0.68 });
  for (let s = 0; s < 6; s++) {
    const depth = 4.6 - s * 0.55;
    const h = 0.16 * (s + 1);
    calBox(14 - s * 0.35, h, depth, stone, 0, h / 2, 0.15 + depth / 2, F, false);
  }
  calBox(3.6, 3.05, 0.16, doorM, 0, 0.96 + 1.52, 0.14, F, false);
  calBox(4.3, 0.16, 0.22, stone, 0, 0.96 + 3.12, 0.16, F, false);
  calBox(face.L + 1.2, 1.05, 1.5, clay, 0, (yEave - grade) - 0.15, 0.55, F, true);
  G.add(F);
  const drape = (a0, a1, o0, o1, mat, na, no, uv, lift) => {
    const pos = [], nrm = [], uvs = [], idx = [];
    for (let j = 0; j <= no; j++) {
      for (let i = 0; i <= na; i++) {
        const a = a0 + (a1 - a0) * i / na, o = o0 + (o1 - o0) * j / no;
        const x = face.mx + face.dx * a + face.nx * o, z = face.mz + face.dz * a + face.nz * o;
        pos.push(x, calTerrainY(x, z) + lift, z);
        nrm.push(0, 1, 0);
        uvs.push((a - a0) / uv, (o - o0) / uv);
      }
    }
    for (let j = 0; j < no; j++) for (let i = 0; i < na; i++) {
      const k = j * (na + 1) + i;
      idx.push(k, k + na + 1, k + 1, k + na + 1, k + na + 2, k + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    G.add(mesh);
  };
  const pav = calPaverTex(); pav.encoding = THREE.sRGBEncoding;
  const brick = new THREE.MeshStandardMaterial({ map: pav, roughness: 0.92 });
  const asphalt = new THREE.MeshStandardMaterial({ color: srgbCol(0x6a6964), roughness: 0.96 });
  drape(-30, 30, 5.3, 16.5, brick, 14, 6, 3.2, 0.22);
  drape(-48, 48, 15.5, 54, asphalt, 16, 8, 8, 0.12);
  const pole = new THREE.MeshStandardMaterial({ color: srgbCol(0x141414), metalness: 0.5, roughness: 0.32 });
  const globe = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffe2a0, emissiveIntensity: 0.45, roughness: 0.28 });
  CAL_STATE.glowMats.push(globe);
  const bannerMat = new THREE.MeshStandardMaterial({ map: calBannerTex(), roughness: 0.55, side: THREE.DoubleSide });
  for (const a of [-24, -14, -6, 6, 14, 24]) {
    const o = 11;
    const x = face.mx + face.dx * a + face.nx * o, z = face.mz + face.dz * a + face.nz * o;
    const y = calTerrainY(x, z);
    calBox(0.13, 4.65, 0.13, pole, x, y + 2.32, z, G, true);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), globe);
    gl.position.set(x, y + 4.82, z); gl.castShadow = false; G.add(gl);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.55), bannerMat);
    ban.position.set(x + face.nx * 0.2, y + 3.05, z + face.nz * 0.2);
    ban.rotation.y = Math.atan2(face.nx, face.nz);
    ban.castShadow = false;
    G.add(ban);
  }
  const east = calDwinelleEast(ring);
  if (east) {
    const stoneE = new THREE.MeshStandardMaterial({ color: srgbCol(0xe4dfd4), roughness: 0.84 });
    const doorE = new THREE.MeshStandardMaterial({ color: srgbCol(0x8eafc0), roughness: 0.18, metalness: 0.2 });
    const rail = new THREE.MeshStandardMaterial({ color: srgbCol(0xd9d4ca), roughness: 0.5 });
    const plaza = calTerrainY(east.mx + east.nx * 16, east.mz + east.nz * 16);
    const nStep = 10, rise = 0.16, tread = 1.45, stairW = 26;
    for (let i = 0; i < nStep; i++) {
      const out = 2.2 + (nStep - 1 - i) * tread;
      calFaceBox(east, stairW - i * 0.15, rise, tread * 0.98, stoneE, 0, out, plaza + rise * (i + 0.5), G);
    }
    const landY = plaza + nStep * rise;
    for (const a of [-4.2, 0, 4.2]) calFaceBox(east, 2.8, 2.8, 0.18, doorE, a, 0.3, landY + 1.5, G);
    calFaceBox(east, 18, 0.12, 0.7, rail, 0, 0.85, landY + 4.2, G);
    for (let a = -8; a <= 8.1; a += 2) calFaceBox(east, 0.1, 0.9, 0.1, rail, a, 1.05, landY + 3.8, G);
    const pole = new THREE.MeshStandardMaterial({ color: srgbCol(0x1a1a1a), metalness: 0.4, roughness: 0.35 });
    const globeE = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffe2a0, emissiveIntensity: 0.4, roughness: 0.3 });
    for (const a of [-11, 11]) {
      const p = calAlong(east, a, 13, plaza);
      calCyl([p[0], plaza, p[2]], [p[0], plaza + 4.6, p[2]], 0.07, pole, G, 6);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), globeE);
      gl.position.set(p[0], plaza + 4.75, p[2]);
      G.add(gl);
    }
  }
  const baked = calBake(G);
  baked.name = 'dwinelle';
  grpOut.add(baked);
}
function calDwinelleEast(ring) {
  // The plaza wall is the straight run near x=-208. The wing at x=-187 sticks out
  // south of it; a chord to that wing floats the doors in the notch.
  let a = null, b = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nx < 0.9 || e.L < 3 || e.mz < 100 || e.mz > 155 || e.mx > -198) continue;
    const p = ring[i], q = ring[(i + 1) % ring.length];
    if (!a || p[1] > a[1]) a = p;
    if (!b || q[1] < b[1]) b = q;
  }
  return a && b ? calEdgeOut(ring, a, b) : null;
}
// Oriented box of a ring. ang is the calHipRoof yaw whose local x follows the longest edge.
function calObb(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 1) continue;
    if (!best || L > best.L) best = { ax: dx / L, az: dz / L, L };
  }
  const ax = best.ax, az = best.az, px = -az, pz = ax;
  let minA = 1e9, maxA = -1e9, minP = 1e9, maxP = -1e9;
  for (const q of ring) {
    const al = q[0] * ax + q[1] * az, pp = q[0] * px + q[1] * pz;
    if (al < minA) minA = al; if (al > maxA) maxA = al;
    if (pp < minP) minP = pp; if (pp > maxP) maxP = pp;
  }
  const ca = (minA + maxA) / 2, cp = (minP + maxP) / 2;
  return { cx: ca * ax + cp * px, cz: ca * az + cp * pz, w: maxA - minA, d: maxP - minP, ang: Math.atan2(az, ax) * 180 / Math.PI };
}
function calEdgeOut(ring, a, b) {
  const [cx, cz] = calCentroid(ring);
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  let nx = dz / L, nz = -dx / L;
  if ((mx - cx) * nx + (mz - cz) * nz < 0) { nx = -nx; nz = -nz; }
  return { dx: dx / L, dz: dz / L, nx, nz, L, mx, mz };
}
// Sproul Hall on its OSM outline. The portico and Mario Savio steps sit on the real west colonnade.
function calSproulHall(D, grpOut) {
  const m = D.m && D.m.sproul;
  if (!m || !m.col) return;
  const ring = calPairs(m.o);
  const [a0, b0, nrm] = m.col;
  const doorX = (a0[0] + b0[0]) / 2, doorZ = (a0[1] + b0[1]) / 2;
  const floor = calTerrainY(doorX, doorZ);
  const nF = 3, floorH = 3.6, baseH = 1.25;
  const y0 = floor + baseH, y1 = y0 + nF * floorH;
  const G = new THREE.Group();
  const stoneC = srgbCol(0xe7e3d9), white = new THREE.Color(1, 1, 1);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe8e4da), roughness: 0.74 });
  const portico = new THREE.MeshStandardMaterial({ color: srgbCol(0xf7f4ee), roughness: 0.58, side: THREE.DoubleSide });
  const base = calBatch();
  calWalls(base, ring, (x, z) => Math.min(y0, calTerrainY(x, z) - 0.15), y0, stoneC, false, 8, 4, floor);
  G.add(calMesh(base, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 })));
  const face = calBatch();
  calWalls(face, ring, y0, y1, white, false, 3.55, floorH, y0);
  G.add(calMesh(face, calWinMat(calSproulWinTex(), { roughness: 0.8 })));
  const corn = calBatch();
  calWalls(corn, ring, y1, y1 + 0.7, stoneC, false, 8, 0.7, y1);
  G.add(calMesh(corn, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.76 })));
  const obb = calObb(ring);
  const hip = calBatch();
  calHipRoof(hip, [obb.cx, obb.cz, obb.w, obb.d, obb.ang], y1 + 0.7, 0.45, 0xffffff);
  G.add(calMesh(hip, new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.74, flatShading: true, side: THREE.DoubleSide })));
  const ex = b0[0] - a0[0], ez = b0[1] - a0[1], span = Math.hypot(ex, ez);
  const P = new THREE.Group();
  P.position.set(doorX, floor, doorZ);
  P.rotation.y = Math.atan2(nrm[0], nrm[1]);
  const nStep = 5, stepW = Math.min(28, span + 10), rise = 0.16, tread = 0.72, run = 2.4 + nStep * tread;
  for (let s = 0; s < nStep; s++) {
    const depth = run - s * tread, h = rise * (s + 1);
    calBox(stepW, h, depth, stone, 0, h / 2, depth / 2, P, false);
  }
  const foot = rise * nStep;
  const door = new THREE.MeshStandardMaterial({ color: srgbCol(0x243038), roughness: 0.35, metalness: 0.08 });
  calBox(3.6, 3.2, 0.16, door, 0, foot + 1.7, 0.12, P, false);
  const xs = [-4.8, -1.6, 1.6, 4.8], r = 0.62, shaft = 8.4, zc = 3.4;
  for (const x of xs) {
    calBox(r * 2.2, 0.35, r * 2.2, portico, x, foot + 0.18, zc, P);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r, shaft, 16), portico);
    col.position.set(x, foot + 0.35 + shaft / 2, zc); col.castShadow = true; P.add(col);
    calBox(r * 2.4, 0.42, r * 2.4, portico, x, foot + 0.35 + shaft + 0.22, zc, P);
  }
  const beamY = foot + 0.35 + shaft + 0.7;
  calBox(12.8, 1.15, 2.4, portico, 0, beamY, zc - 0.15, P);
  const name = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.64), new THREE.MeshBasicMaterial({ map: calSproulNameTex() }));
  name.position.set(0, beamY + 0.02, zc + 1.05); P.add(name);
  const ped = calBatch(), wc = new THREE.Color(1, 1, 1);
  const py = beamY + 0.55, pz = zc + 0.95, pw = 7.2, riseP = 2.4;
  calTri(ped, [-pw, py, pz], [pw, py, pz], [0, py + riseP, pz], wc, false);
  calTri(ped, [pw, py, pz - 1.2], [-pw, py, pz - 1.2], [0, py + riseP, pz - 0.4], wc, false);
  calTri(ped, [-pw, py, pz], [0, py + riseP, pz], [0, py + riseP, pz - 0.4], wc, false);
  calTri(ped, [-pw, py, pz], [0, py + riseP, pz - 0.4], [-pw, py, pz - 1.2], wc, false);
  calTri(ped, [pw, py, pz], [pw, py, pz - 1.2], [0, py + riseP, pz - 0.4], wc, false);
  calTri(ped, [pw, py, pz], [0, py + riseP, pz - 0.4], [0, py + riseP, pz], wc, false);
  P.add(calMesh(ped, portico));
  const hedge = new THREE.MeshStandardMaterial({ color: srgbCol(0x3d6830), roughness: 0.9 });
  for (const side of [-1, 1]) calBox(4.2, 0.7, 1.1, hedge, side * (span * 0.5 + 2.4), 0.4, 1.6, P, false);
  G.add(P);
  grpOut.add(calBake(G));
}
// Ludwig's Fountain, on its OSM point in the middle of Upper Sproul. No compass disc.
function calLudwig(grpOut) {
  const f = (CAL_DATA.fountains || []).find(q => q.n && q.n.indexOf('Ludwig') >= 0);
  const fx = f ? f.c[0] : -134.1, fz = f ? f.c[1] : 242.4, y = calTerrainY(fx, fz);
  const G = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xd8d2c6), roughness: 0.72 });
  const water = new THREE.MeshStandardMaterial({ color: srgbCol(0x6f93a2), roughness: 0.18, metalness: 0.2 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.42, 8, 40), stone);
  rim.rotation.x = Math.PI / 2; rim.position.set(fx, y + 0.55, fz); G.add(rim);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.85, 36), water);
  pool.rotation.x = -Math.PI / 2; pool.position.set(fx, y + 0.32, fz); G.add(pool);
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 1.6, 8), water);
  jet.position.set(fx, y + 1.15, fz); G.add(jet);
  grpOut.add(G);
}
// The stair you see from Chávez looking toward MLK. The flights run east-west,
// across that view: up onto Upper Sproul to the east, down to the west, with the
// planted terraces on the north side and MLK to the south.
function calDeckSteps(grpOut) {
  const xHi = -162, zStair = 248.2;
  const stairW = 6.4, perFlight = 11, tread = 0.5, landD = 2.4;
  const flightRun = perFlight * tread;
  const xLo = xHi - (flightRun * 2 + landD);
  const hi = calTerrainY(xHi, zStair), lo = calTerrainY(xLo, zStair), drop = hi - lo;
  if (drop < 0.6) return;
  const G = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xddd8ce), roughness: 0.9 });
  const railM = new THREE.MeshStandardMaterial({ color: srgbCol(0x3e444a), roughness: 0.4, metalness: 0.4 });
  const plant = new THREE.MeshStandardMaterial({ color: srgbCol(0x3f6b34), roughness: 0.9 });
  const shrub = new THREE.MeshStandardMaterial({ color: srgbCol(0x2f6a38), roughness: 0.88 });
  const soil = new THREE.MeshStandardMaterial({ color: srgbCol(0x6d4c34), roughness: 0.95 });
  const rise = drop / (perFlight * 2);
  const rail = (x0, z0, y0, x1, z1, y1, r = 0.028) => calCyl([x0, y0, z0], [x1, y1, z1], r, railM, G, 6);
  const flight = (x0, y0) => {
    for (let s = 0; s < perFlight; s++) {
      const x = x0 - (s + 0.5) * tread, y = y0 - (s + 0.5) * rise;
      calBox(tread * 0.98, rise, stairW, stone, x, y - rise / 2, zStair, G, false);
    }
    const y1 = y0 - perFlight * rise, x1 = x0 - flightRun;
    for (const z of [zStair - stairW / 2 + 0.06, zStair + stairW / 2 - 0.06]) {
      rail(x0, z, y0 + 0.92, x1, z, y1 + 0.92);
      rail(x0, z, y0 + 0.48, x1, z, y1 + 0.48, 0.02);
      for (let s = 0; s <= perFlight; s += 3) {
        const x = x0 - s * tread, y = y0 - s * rise;
        calBox(0.035, 0.92, 0.035, railM, x, y + 0.46, z, G, false);
      }
    }
    return { y: y1, x: x1 };
  };
  const upper = flight(xHi, hi);
  calBox(landD, 0.16, stairW + 0.4, stone, upper.x - landD / 2, upper.y - 0.08, zStair, G, false);
  for (const z of [zStair - stairW / 2 + 0.06, zStair + stairW / 2 - 0.06]) rail(upper.x, z, upper.y + 0.92, upper.x - landD, z, upper.y + 0.92);
  flight(upper.x - landD, upper.y);
  const terraces = 4, terrW = 6.8, zT = zStair - stairW / 2 - terrW / 2 - 0.35;
  for (let i = 0; i < terraces; i++) {
    const t0 = i / terraces, t1 = (i + 1) / terraces;
    const x0 = xHi + (xLo - xHi) * t0, x1 = xHi + (xLo - xHi) * t1;
    const yHi = hi + (lo - hi) * t0, yLo = hi + (lo - hi) * t1;
    const depth = Math.abs(x1 - x0) - 0.16, wallH = Math.max(0.55, yHi - yLo + 0.15);
    const xc = (x0 + x1) / 2, top = yLo + wallH - 0.05;
    calBox(depth, wallH, terrW, stone, xc, yLo + wallH / 2 - 0.05, zT, G, false);
    calBox(depth * 0.62, 0.1, terrW - 1.1, soil, xc - 0.15, top + 0.05, zT - 0.25, G, false);
    const bushes = [[-1.5, 0.55, 0.62], [0.2, 0.8, 0.9], [1.5, 0.42, 0.5]];
    for (const [dz, h, rad] of bushes) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), h > 0.7 ? shrub : plant);
      s.scale.y = 0.72; s.position.set(xc, top + h * 0.45, zT + dz); s.castShadow = true; G.add(s);
    }
    const zOut = zT - terrW / 2 + 0.08;
    rail(x0 - 0.1, zOut, top + 0.85, x1 + 0.1, zOut, top + 0.85);
    rail(xc, zOut, top + 0.08, xc, zOut, top + 0.85, 0.02);
    rail(x0 - 0.1, zStair - stairW / 2 - 0.12, top + 0.85, x1 + 0.1, zStair - stairW / 2 - 0.12, top + 0.85);
  }
  grpOut.add(calBake(G));
}
// ── classical colonnade along one facade (Doe Library) ──
function calColonnade(col, opts, grp) {
  const [a, b, n] = col, { h = 13, off = 3, r = 0.72, every = 3.8, base = 1.4 } = opts;
  const granite = new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f0e6), roughness: 0.6 });
  const ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez), ux = ex / L, uz = ez / L;
  const mx = (a[0] + b[0]) / 2 + n[0] * off, mz = (a[1] + b[1]) / 2 + n[1] * off;
  const G = new THREE.Group(); G.position.set(mx, calTerrainY(mx, mz), mz);
  G.rotation.y = Math.atan2(n[0], n[1]);             // local z = outward, local x along the facade
  // steps + stylobate
  for (let s = 0; s < 4; s++) calBox(L + 2 - s * 0.2, base / 4, off * 2 + 3.2 - s * 0.6, granite, 0, base / 8 + s * base / 4, -0.2 + s * 0.3, G);
  const nCol = Math.max(2, Math.round(L / every));
  for (let i = 0; i < nCol; i++) {
    const x = -L / 2 + 1.2 + (L - 2.4) * i / (nCol - 1);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 16), granite); shaft.position.set(x, base + h / 2, 0); shaft.castShadow = true; G.add(shaft);
    calBox(r * 2.6, 0.45, r * 2.6, granite, x, base + 0.22, 0, G);
    calBox(r * 2.7, 0.6, r * 2.7, granite, x, base + h + 0.3, 0, G);
  }
  calBox(L + 1.2, 2.2, off * 2 + 1.4, granite, 0, base + h + 1.7, -off * 0.5, G);   // entablature back to the wall
  calBox(L + 1.8, 0.5, off * 2 + 2.0, granite, 0, base + h + 3.0, -off * 0.5, G);
  grp.add(calBake(G));
}

// ── Undergraduate Academic Building: cream box cantilevered on steel V-struts ──
function calUAB(m, grpOut) {
  const grp = new THREE.Group();
  const ring = calPairs(m.o), inner = calPairs(m.inset[0]);
  grp.position.y = calFootY(ring);
  const LIFT = 8.2, TOP = 23.5;
  // skin: cream panels with continuous ribbon windows (2 floors per tile)
  const cv = calCanvas(256, 512), g = cv.getContext('2d'), lc = calCanvas(256, 512), l = lc.getContext('2d');
  g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 256, 512); l.fillStyle = '#000'; l.fillRect(0, 0, 256, 512);
  const R = envRng(5);
  for (let f = 0; f < 2; f++) {
    const y0 = 512 - (f + 1) * 256 + 256 * 0.24, y1 = 512 - f * 256 - 256 * 0.30;
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#6f8394'); gr.addColorStop(1, '#25303c');
    g.fillStyle = gr; g.fillRect(0, y0, 256, y1 - y0);
    g.fillStyle = '#d9d6cf'; for (let x = 0; x < 256; x += 64) g.fillRect(x, y0, 3, y1 - y0);
    for (let x = 0; x < 256; x += 64) if (R() < 0.6) { l.fillStyle = '#ffd9a0'; l.fillRect(x + 3, y0, 61, y1 - y0); }
  }
  const skin = calWinMat({ map: calTex(cv), lit: calTex(lc) }, { roughness: 0.6 });
  const base = calWinMat(calWindowTex({ bays: 4, floors: 2, glass: ['#7d93a3', '#2a3540'], win: [0.03, 0.04, 0.97, 0.96], mull: 1, lit: 0.7, seed: 12 }), { roughness: 0.3 });
  // wood-slat soffit
  const wc = calCanvas(128, 128), w = wc.getContext('2d');
  w.fillStyle = '#b07a46'; w.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) { w.fillStyle = y % 16 ? '#9a6638' : '#c28a52'; w.fillRect(0, y, 128, 5); }
  const wood = new THREE.MeshStandardMaterial({ map: calTex(wc), roughness: 0.7, vertexColors: true, side: THREE.DoubleSide });
  const white = srgbCol(0xffffff);
  const B1 = calBatch(); calWalls(B1, ring, LIFT, TOP, white, false, 4, 8.4, LIFT); grp.add(calMesh(B1, skin));
  const B2 = calBatch(); calWalls(B2, inner, 0, LIFT, white, false, 7.2, 8.4); grp.add(calMesh(B2, base));
  const B3 = calBatch(); calCap(B3, ring, [], LIFT - 0.02, white, false, 3); grp.add(calMesh(B3, wood));
  const B4 = calBatch(); calWalls(B4, ring, TOP, TOP + 1.1, srgbCol(0xe6e0d3)); calCap(B4, ring, [], TOP + 1.1, srgbCol(0x9c9b96));
  grp.add(calMesh(B4, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })));
  // giant diagonal V-struts under the cantilever
  const steel = new THREE.MeshStandardMaterial({ color: srgbCol(0xeceae6), metalness: 0.3, roughness: 0.4 });
  const A = calArea(ring);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
    if (L < 10) continue;
    const ux = ex / L, uz = ez / L; let nx = uz, nz = -ux; if (A < 0) { nx = -nx; nz = -nz; }
    const at = (s, inw, y) => [a[0] + ux * s - nx * inw, y, a[1] + uz * s - nz * inw];
    const n = Math.floor(L / 9);
    for (let k = 0; k < n; k++) {
      const s = (L / n) * (k + 0.5);
      const foot = at(s, 2.2, 0);
      calCyl(foot, at(Math.max(0.8, s - 4.2), 0.7, LIFT), 0.32, steel, grp);
      calCyl(foot, at(Math.min(L - 0.8, s + 4.2), 0.7, LIFT), 0.32, steel, grp);
    }
  }
  // courtyard side: white vertical fins + wood columns
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let nz = -(b[0] - a[0]) / L; if (A < 0) nz = -nz;
    if (nz > 0.6 && (!best || L > best.L)) best = { a, b, L };
  }
  if (best) {
    const { a, b, L } = best, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    let nx = uz, nz = -ux; if (A < 0) { nx = -nx; nz = -nz; }
    const fin = new THREE.MeshStandardMaterial({ color: srgbCol(0xf6f5f1), roughness: 0.5 });
    const woodCol = new THREE.MeshStandardMaterial({ color: srgbCol(0xa8713f), roughness: 0.7 });
    for (let s = 1; s < L - 0.5; s += 1.3) {
      const f = calBox(0.22, TOP - LIFT, 1.0, fin, a[0] + ux * s + nx * 0.5, (LIFT + TOP) / 2, a[1] + uz * s + nz * 0.5, grp, false);
      f.rotation.y = Math.atan2(ux, uz);
    }
    for (let s = 3; s < L - 2; s += 5) calCyl([a[0] + ux * s - nx * 1.2, 0, a[1] + uz * s - nz * 1.2], [a[0] + ux * s - nx * 1.2, LIFT, a[1] + uz * s - nz * 1.2], 0.45, woodCol, grp, 10);
    const planter = new THREE.MeshStandardMaterial({ color: srgbCol(0xd8d2c4), roughness: 0.8 });
    const shrub = new THREE.MeshStandardMaterial({ color: srgbCol(0x4f7a35), roughness: 0.9, flatShading: true });
    for (let s = 6; s < L - 4; s += 9) {
      const px = a[0] + ux * s + nx * 9, pz = a[1] + uz * s + nz * 9;
      const pc = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.8, 24), planter); pc.position.set(px, 0.4, pz); grp.add(pc);
      const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 1), shrub); sh.scale.y = 0.6; sh.position.set(px, 1.2, pz); sh.castShadow = true; grp.add(sh);
    }
  }
  grpOut.add(calBake(grp));
}

// ── The Gateway: stepped glass terraces with green roofs ──
function calGateway(m, grpOut) {
  const grp = new THREE.Group();
  const rings = [calPairs(m.o), ...m.tiers.map(t => calPairs(t[0]))];
  grp.position.y = calFootY(rings[0]);
  const H = [0, 14, 24, 32];
  const glass = calWinMat(calWindowTex({ bays: 4, floors: 2, px: 128, glass: ['#a6c3c9', '#3f5f68'], win: [0.02, 0.12, 0.98, 0.98], band: '#f4f4f0', mull: 2, lit: 0.6, seed: 21 }), { roughness: 0.25, metalness: 0.1 });
  const white = srgbCol(0xffffff), green = srgbCol(0x5e8d3b), rail = srgbCol(0xf1f1ec);
  const Bg = calBatch(), Br = calBatch(), Bc = calBatch();
  for (let t = 0; t < 3; t++) {
    calWalls(Bg, rings[t], H[t], H[t + 1], white, false, 6, 8.4);
    calWalls(Bc, rings[t], H[t + 1], H[t + 1] + 1.1, rail);          // white edge / balustrade
    calCap(Br, rings[t], [], H[t + 1] + 0.25, green);                  // green roof
  }
  grp.add(calMesh(Bg, glass));
  grp.add(calMesh(Br, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
  grp.add(calMesh(Bc, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })));
  // planting on each terrace
  const R = envRng(77), spots = [], ys = [];
  for (let t = 0; t < 3; t++) {
    const r = rings[t], next = rings[t + 1];
    const xs = r.map(p => p[0]), zs = r.map(p => p[1]);
    for (let k = 0; k < 220; k++) {
      const x = Math.min(...xs) + R() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + R() * (Math.max(...zs) - Math.min(...zs));
      if (!calPip(r, x, z) || (next && calPip(next, x, z))) continue;
      spots.push(new THREE.Vector3(x, 0, z)); ys.push(H[t + 1] + 0.6);
    }
  }
  grp.add(instanced(new THREE.IcosahedronGeometry(1, 0), std(0x47712f), spots, (p, i) => ({ s: [0.7 + R(), 0.6 + R() * 0.6, 0.7 + R()], y: ys[i], color: R() < 0.3 ? 0x6c8f3a : 0x3f6a2c })));
  grpOut.add(grp);
}
function calWayYaw(x, z) {
  let best = Infinity, yaw = Math.PI;
  for (const L of CAL_DATA.lines || []) {
    for (let i = 2; i + 3 < L.length; i += 2) {
      const ax = L[i], az = L[i + 1], bx = L[i + 2], bz = L[i + 3];
      const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      const px = ax + dx * t, pz = az + dz * t, d = (x - px) * (x - px) + (z - pz) * (z - pz);
      if (d < best) { best = d; yaw = Math.atan2(dx, dz); }
    }
  }
  if (Math.cos(yaw) > 0) yaw += Math.PI;
  return yaw;
}
// Wheeler Hall: stone colonnade and arched ground floor. The spire in the photo is the Campanile behind it.
function calWheelerArchGeo(w, h) {
  const s = new THREE.Shape(), r = w / 2, spring = Math.max(r + 0.05, h - r);
  s.moveTo(-r, 0);
  s.lineTo(-r, spring);
  s.absarc(0, spring, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false });
  g.translate(0, 0, -0.11);
  return g;
}
function calWheeler(D, grpOut) {
  const b = D.b.find(x => x.n && /wheeler/i.test(x.n));
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = 16.4;
  const G = new THREE.Group();
  const beige = srgbCol(0xd8d0bb);
  const walls = calBatch(), skirt = calBatch(), corn = calBatch();
  calWalls(walls, ring, floor, floor + H, beige, false, 12, H, floor);
  calWalls(skirt, ring, (x, z) => Math.min(floor - 0.02, calTerrainY(x, z) - 0.15), floor, beige, false, 8, 4, floor);
  calWalls(corn, ring, floor + H, floor + H + 1.05, beige, false, 6, 1.05, floor + H);
  calCap(corn, ring, [], floor + H + 1.05, beige);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xd8d0bb), roughness: 0.78 });
  const stoneLite = new THREE.MeshStandardMaterial({ color: srgbCol(0xe2d9c4), roughness: 0.62 });
  const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x243038), roughness: 0.4 });
  const wood = new THREE.MeshStandardMaterial({ color: srgbCol(0xc17a3a), roughness: 0.62 });
  G.add(calMesh(walls, stone));
  G.add(calMesh(skirt, stone));
  G.add(calMesh(corn, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 })));
  if (b.hip) {
    const hip = calBatch();
    calHipRoof(hip, b.hip, floor + H + 1.15, 0.42, 0xb85a3c);
    G.add(calMesh(hip, new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.7, flatShading: true, side: THREE.DoubleSide })));
  }
  const archGeo = calWheelerArchGeo(1.7, 4.15);
  const face = (mx, mz, ox, oz, len, bayW) => {
    const ax = oz, az = -ox;
    const yaw = Math.atan2(ox, oz);
    const along = Math.atan2(ax, az);
    const bays = Math.max(5, Math.round(len / bayW));
    const span = len - 1.4;
    const put = (w, h, t, mat, alongOff, y, out) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(t, h, w), mat);
      m.rotation.y = along;
      m.position.set(mx + ax * alongOff + ox * out, y, mz + az * alongOff + oz * out);
      m.castShadow = true;
      G.add(m);
      return m;
    };
    for (let i = 0; i < bays; i++) {
      const t = (i + 0.5) / bays - 0.5;
      const alongOff = t * span;
      const x = mx + ax * alongOff + ox * 0.55;
      const z = mz + az * alongOff + oz * 0.55;
      const arch = new THREE.Mesh(archGeo, dark);
      arch.position.set(x, floor + 0.15, z);
      arch.rotation.y = yaw;
      G.add(arch);
      put(1.15, 2.55, 0.12, wood, alongOff, floor + 1.45, 0.78);
      put(0.08, 2.55, 0.16, stoneLite, alongOff, floor + 1.45, 0.86);
      put(1.35, 1.35, 0.1, dark, alongOff, floor + 7.55, 0.42);
      put(1.35, 1.45, 0.1, dark, alongOff, floor + 11.15, 0.42);
    }
    const colH = 11.2;
    for (let i = 0; i <= bays; i++) {
      const alongOff = (i / bays - 0.5) * span;
      const x = mx + ax * alongOff + ox * 1.15;
      const z = mz + az * alongOff + oz * 1.15;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, colH, 14), stoneLite);
      shaft.position.set(x, floor + 1.05 + colH / 2, z);
      shaft.castShadow = true;
      G.add(shaft);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), stoneLite);
      base.position.set(x, floor + 0.85, z);
      base.rotation.y = yaw;
      G.add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.48, 1.05), stoneLite);
      cap.position.set(x, floor + 1.05 + colH + 0.2, z);
      cap.rotation.y = yaw;
      G.add(cap);
    }
    put(span + 1.6, 1.15, 1.35, stoneLite, 0, floor + 13.15, 1.2);
    put(span + 2.4, 0.62, 1.7, stone, 0, floor + H + 0.28, 1.45);
  };
  face(-97.2, 75.5, 0.28, 0.96, 32, 4.5);
  face(-121.3, 23.6, -0.28, -0.96, 46, 4.3);
  const ox = 0.28, oz = 0.96, ax = 0.96, az = -0.28;
  const yaw = Math.atan2(ax, az);
  for (let s = 0; s < 8; s++) {
    const dist = 1.5 + s * 0.62;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 28 - s * 0.7), stone);
    step.position.set(-97.2 + ox * dist, floor + 0.12 * (s + 1), 75.5 + oz * dist);
    step.rotation.y = yaw;
    G.add(step);
  }
  grpOut.add(calBake(G));
}
// Social Sciences Building. Concrete bands, a red top floor between the columns, and a slate roof edge.
function calSocialSciences(D, grpOut) {
  const b = D.b.find(x => x.n === 'Social Sciences Building');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const n2 = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  let [AX, AZ] = n2(0.99, -0.15), [OX, OZ] = n2(0.15, 0.99);
  let minA = 1e9, maxA = -1e9, minO = 1e9, maxO = -1e9;
  for (const p of ring) {
    const a = p[0] * AX + p[1] * AZ, o = p[0] * OX + p[1] * OZ;
    if (a < minA) minA = a; if (a > maxA) maxA = a;
    if (o < minO) minO = o; if (o > maxO) maxO = o;
  }
  const len = Math.min(82, maxA - minA - 6);
  const dep = 24;
  const ca = (minA + maxA) / 2, co = (minO + maxO) / 2;
  const cx = ca * AX + co * OX, cz = ca * AZ + co * OZ;
  const groundH = 4.2, officeN = 4, officeH = 3.15, topH = 3.55;
  const H = groundH + officeN * officeH + topH;
  const topY = floor + H;
  const G = new THREE.Group();
  const wallM = new THREE.MeshStandardMaterial({ color: srgbCol(0xe6e1d4), roughness: 0.7 });
  const bandM = new THREE.MeshStandardMaterial({ color: srgbCol(0xfbf8f2), roughness: 0.5 });
  const winM = new THREE.MeshStandardMaterial({ color: srgbCol(0x1a2b35), roughness: 0.25, metalness: 0.06 });
  const redM = new THREE.MeshStandardMaterial({ color: srgbCol(0xc45a3a), roughness: 0.72 });
  const whiteM = new THREE.MeshStandardMaterial({ color: srgbCol(0xe7e2d6), roughness: 0.55 });
  const blueM = new THREE.MeshStandardMaterial({ color: srgbCol(0x3e4652), roughness: 0.55, metalness: 0.12 });
  const recessM = new THREE.MeshStandardMaterial({ color: srgbCol(0x242b31), roughness: 0.82 });
  const roofM = new THREE.MeshStandardMaterial({ color: srgbCol(0x4a5160), roughness: 0.62, metalness: 0.08 });
  const yawAlong = Math.atan2(AX, AZ);
  const half = dep / 2;
  const upperH = H - groundH;
  const body = new THREE.Mesh(new THREE.BoxGeometry(dep, upperH, len), wallM);
  body.position.set(cx, floor + groundH + upperH / 2, cz);
  body.rotation.y = yawAlong;
  body.castShadow = true;
  G.add(body);
  const core = new THREE.Mesh(new THREE.BoxGeometry(dep - 3.4, groundH - 0.12, len - 1.4), recessM);
  core.position.set(cx, floor + (groundH - 0.12) / 2, cz);
  core.rotation.y = yawAlong;
  G.add(core);
  const bays = Math.max(10, Math.round((len - 2) / 6.4));
  const span = len - 2.2;
  const porchW = 16, porchD = 3.8;
  const face = (sign) => {
    const nx = OX * sign, nz = OZ * sign, yaw = Math.atan2(nx, nz);
    const fx = cx + nx * half, fz = cz + nz * half;
    const put = (w, h, t, mat, along, y, out) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat);
      m.rotation.y = yaw;
      m.position.set(fx + AX * along + nx * out, y, fz + AZ * along + nz * out);
      m.castShadow = true;
      G.add(m);
    };
    put(len + 0.3, 0.5, 0.55, bandM, 0, floor + groundH + 0.08, 0.22);
    for (let i = 0; i < officeN; i++) {
      const yb = floor + groundH + i * officeH;
      put(len - 0.5, 1.7, 0.1, winM, 0, yb + 1.12, 0.08);
      put(len + 0.2, 1.22, 0.36, bandM, 0, yb + 2.5, 0.2);
    }
    const yTop = floor + groundH + officeN * officeH;
    put(len - 0.6, topH - 0.15, 0.45, redM, 0, yTop + topH / 2, 0.18);
    for (let i = 0; i <= bays; i++) {
      const along = (i / bays - 0.5) * span;
      if (!(sign < 0 && Math.abs(along) < porchW / 2 + 0.6)) put(1.05, groundH, 1.05, whiteM, along, floor + groundH / 2, -0.7);
      put(0.38, officeN * officeH, 0.48, whiteM, along, floor + groundH + officeN * officeH / 2, 0.32);
      put(0.72, topH + 0.15, 0.72, whiteM, along, yTop + topH / 2, 0.85);
    }
  };
  face(1);
  face(-1);
  // North entrance from the photo: glass porch under a blue overhang, thick concrete columns, a door in the middle.
  {
    const sign = -1;
    const nx = OX * sign, nz = OZ * sign, yaw = Math.atan2(nx, nz);
    const fx = cx + nx * half, fz = cz + nz * half;
    const putE = (w, h, t, mat, along, y, out) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat);
      m.rotation.y = yaw;
      m.position.set(fx + AX * along + nx * out, y, fz + AZ * along + nz * out);
      m.castShadow = true;
      G.add(m);
    };
    const glassM = new THREE.MeshStandardMaterial({ color: srgbCol(0x9ec0cf), roughness: 0.06, metalness: 0.18, transparent: true, opacity: 0.5 });
    const doorM = new THREE.MeshStandardMaterial({ color: srgbCol(0xd5e6ee), roughness: 0.08, metalness: 0.22, transparent: true, opacity: 0.72 });
    putE(len + 0.8, 0.78, 1.8, blueM, 0, floor + groundH - 0.02, 0.9);
    putE(porchW + 1.6, 0.62, porchD + 1.1, blueM, 0, floor + groundH + 0.2, (porchD + 1.1) / 2);
    putE(porchW + 0.6, 0.14, porchD + 0.4, bandM, 0, floor + 0.1, (porchD + 0.4) / 2);
    putE(porchW - 1.8, groundH - 1.05, 0.1, glassM, 0, floor + (groundH - 0.7) / 2, porchD - 0.85);
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.1, groundH - 1.05, porchD - 0.5), glassM);
      side.rotation.y = yaw;
      side.position.set(fx + AX * s * (porchW / 2 - 0.15) + nx * (porchD / 2 - 0.15), floor + (groundH - 0.7) / 2, fz + AZ * s * (porchW / 2 - 0.15) + nz * (porchD / 2 - 0.15));
      G.add(side);
    }
    for (const along of [-porchW / 2 + 0.55, -1.55, 1.55, porchW / 2 - 0.55]) {
      putE(1.05, groundH - 0.15, 1.05, whiteM, along, floor + (groundH - 0.15) / 2, porchD - 0.5);
    }
    putE(0.14, 2.7, 0.2, whiteM, -0.95, floor + 1.4, porchD - 0.55);
    putE(0.14, 2.7, 0.2, whiteM, 0.95, floor + 1.4, porchD - 0.55);
    putE(2.1, 0.16, 0.2, whiteM, 0, floor + 2.7, porchD - 0.55);
    putE(1.65, 2.45, 0.1, doorM, 0, floor + 1.28, porchD - 0.42);
  }
  const over = 2.8;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(dep + over * 2, 0.46, len + 1.8), roofM);
  roof.position.set(cx, topY + 0.24, cz);
  roof.rotation.y = yawAlong;
  roof.castShadow = true;
  G.add(roof);
  const lip = (sign, alongAxis) => {
    const nx = alongAxis ? AX * sign : OX * sign;
    const nz = alongAxis ? AZ * sign : OZ * sign;
    const reach = (alongAxis ? len / 2 + 0.9 : half + over) + 0.08;
    const width = alongAxis ? dep + over * 2 + 0.4 : len + 2.1;
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, 1.2, 0.5), blueM);
    m.rotation.y = Math.atan2(nx, nz);
    m.position.set(cx + nx * reach, topY - 0.28, cz + nz * reach);
    m.castShadow = true;
    G.add(m);
  };
  lip(1, false); lip(-1, false); lip(1, true); lip(-1, true);
  const endWin = (sign) => {
    const nx = AX * sign, nz = AZ * sign, yaw = Math.atan2(nx, nz);
    const fx = cx + nx * (len / 2), fz = cz + nz * (len / 2);
    const ux = AZ, uz = -AX;
    for (let i = 0; i < officeN; i++) {
      for (const k of [-1, 0, 1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.65, 0.1), winM);
        m.rotation.y = yaw;
        m.position.set(fx + ux * k * 6 + nx * 0.08, floor + groundH + i * officeH + 1.12, fz + uz * k * 6 + nz * 0.08);
        G.add(m);
      }
    }
    const yTop = floor + groundH + officeN * officeH;
    const red = new THREE.Mesh(new THREE.BoxGeometry(dep - 2.4, topH - 0.2, 0.35), redM);
    red.rotation.y = yaw;
    red.position.set(fx + nx * 0.16, yTop + topH / 2, fz + nz * 0.16);
    G.add(red);
  };
  endWin(1);
  endWin(-1);
  const corner = (sa, so) => [cx + AX * sa * len / 2 + OX * so * half, cz + AZ * sa * len / 2 + OZ * so * half];
  const skirt = calBatch();
  calWalls(skirt, [corner(1, 1), corner(-1, 1), corner(-1, -1), corner(1, -1)], (x, z) => Math.min(floor - 0.02, calTerrainY(x, z) - 0.2), floor, new THREE.Color(1, 1, 1), false, 12, 6, floor);
  G.add(calMesh(skirt, wallM));
  grpOut.add(calBake(G));
}

// Doe's Beaux-Arts roof: a glass monitor on the ridge, and a pediment over the south colonnade.
function calDoeLibrary(D, grp) {
  const m = D.m && D.m.doe;
  if (!m || !m.col) return;
  const ring = calPairs(m.o);
  const floor = calFootY(ring), roofY = floor + (m.h || 20.4);
  const obb = calObb(ring);
  const G = new THREE.Group();
  G.position.set(obb.cx, roofY + 0.2, obb.cz);
  G.rotation.y = -THREE.MathUtils.degToRad(obb.ang);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe6e0d4), roughness: 0.72 });
  const glass = new THREE.MeshStandardMaterial({ color: srgbCol(0xb7c9c4), roughness: 0.12, metalness: 0.16, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const len = Math.min(46, obb.w * 0.55), wid = 7.4;
  calBox(len, 0.35, wid, stone, 0, 0.18, 0, G, false);
  calBox(len - 1.4, 2.3, 0.14, glass, 0, 1.5, wid / 2 - 0.28, G, false);
  calBox(len - 1.4, 2.3, 0.14, glass, 0, 1.5, -wid / 2 + 0.28, G, false);
  calBox(0.14, 2.3, wid - 0.7, glass, len / 2 - 0.75, 1.5, 0, G, false);
  calBox(0.14, 2.3, wid - 0.7, glass, -len / 2 + 0.75, 1.5, 0, G, false);
  calBox(len, 0.32, wid, stone, 0, 2.8, 0, G, false);
  grp.add(calBake(G));
  const [a, b, n] = m.col;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mx = (a[0] + b[0]) / 2 + n[0] * 3.2, mz = (a[1] + b[1]) / 2 + n[1] * 3.2;
  const P = new THREE.Group();
  P.position.set(mx, calTerrainY(mx, mz), mz);
  P.rotation.y = Math.atan2(n[0], n[1]);
  const py = 1.4 + 13.5 + 3.2, pz = 0.55, pw = Math.min(13, L * 0.22), rise = 2.8;
  const ped = calBatch(), wc = new THREE.Color(1, 1, 1);
  calTri(ped, [-pw, py, pz], [pw, py, pz], [0, py + rise, pz], wc, false);
  calTri(ped, [pw, py, pz - 1.3], [-pw, py, pz - 1.3], [0, py + rise, pz - 0.4], wc, false);
  calTri(ped, [-pw, py, pz], [0, py + rise, pz], [0, py + rise, pz - 0.4], wc, false);
  calTri(ped, [-pw, py, pz], [0, py + rise, pz - 0.4], [-pw, py, pz - 1.3], wc, false);
  calTri(ped, [pw, py, pz], [pw, py, pz - 1.3], [0, py + rise, pz - 0.4], wc, false);
  calTri(ped, [pw, py, pz], [0, py + rise, pz - 0.4], [0, py + rise, pz], wc, false);
  P.add(calMesh(ped, new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f0e6), vertexColors: true, roughness: 0.62, side: THREE.DoubleSide })));
  grp.add(calBake(P));
}

// Stone octagon around the Campanile, the esplanade the tower stands in.
function calEsplanade(m, grp) {
  if (!m || !m.rect) return;
  const cx = m.rect[0], cz = m.rect[1], y = calTerrainY(cx, cz);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xd9d3c6), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(17, 8), stone);
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(cx, y + 0.045, cz);
  disc.receiveShadow = true;
  grp.add(disc);
  const curbM = new THREE.MeshStandardMaterial({ color: srgbCol(0xc4beb2), roughness: 0.8 });
  const curb = new THREE.Mesh(new THREE.RingGeometry(16.15, 17.2, 8), curbM);
  curb.rotation.x = -Math.PI / 2;
  curb.position.set(cx, y + 0.14, cz);
  grp.add(curb);
}

// Hearst Greek Theatre: a semicircular cavea and a stage on the long front chord.
function calGreekTheatre(D, grp) {
  const b = D.b.find(x => x.n === 'Hearst Greek Theatre');
  if (!b || !b.parts || !b.parts.length) return;
  const ring = calPairs(b.parts[0].o);
  const floor = calFootY(ring);
  let face = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (!face || e.L > face.L) face = e;
  }
  if (!face) return;
  const G = new THREE.Group();
  const seat = new THREE.MeshStandardMaterial({ color: srgbCol(0xc8c2b4), roughness: 0.88 });
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe4ded2), roughness: 0.74 });
  const rows = 11;
  for (let r = 0; r < rows; r++) {
    const back = 2.2 + r * 2.15;
    const w = Math.max(8, face.L * (1 - r * 0.045));
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, 1.7), seat);
    m.rotation.y = Math.atan2(face.nx, face.nz);
    m.position.set(face.mx - face.nx * back, floor + 0.35 + r * 0.48, face.mz - face.nz * back);
    m.castShadow = true; m.receiveShadow = true; G.add(m);
  }
  const stageD = 9, stageW = face.L * 0.92;
  const stage = new THREE.Mesh(new THREE.BoxGeometry(stageW, 1.15, stageD), stone);
  stage.rotation.y = Math.atan2(face.nx, face.nz);
  stage.position.set(face.mx + face.nx * (stageD * 0.45), floor + 0.58, face.mz + face.nz * (stageD * 0.45));
  stage.castShadow = true; G.add(stage);
  for (let k = -3; k <= 3; k++) {
    const along = k * (stageW * 0.11);
    const x = face.mx + face.nx * (stageD * 0.85) + face.dx * along;
    const z = face.mz + face.nz * (stageD * 0.85) + face.dz * along;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 5.2, 12), stone);
    col.position.set(x, floor + 1.15 + 2.6, z); col.castShadow = true; G.add(col);
  }
  const skene = new THREE.Mesh(new THREE.BoxGeometry(stageW * 0.7, 1.1, 0.7), stone);
  skene.rotation.y = Math.atan2(face.nx, face.nz);
  skene.position.set(face.mx + face.nx * (stageD * 0.85), floor + 1.15 + 5.5, face.mz + face.nz * (stageD * 0.85));
  G.add(skene);
  grp.add(calBake(G));
}

// California Memorial Stadium: bowl, Cal field, west colonnade, press box.
function calMemorialStadium(outer, grp) {
  const ring = calPairs(outer), [cx, cz] = calCentroid(ring);
  const foot = calFootY(ring);
  const inner = ring.map(p => [cx + (p[0] - cx) * 0.58, cz + (p[1] - cz) * 0.58]);
  const B = calBatch(), concrete = srgbCol(0xcfc8bb), seats = srgbCol(0x243a66);
  calWalls(B, ring, 0, 18, concrete, false, 8, 8);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const o1 = [ring[i][0], 18, ring[i][1]], o2 = [ring[j][0], 18, ring[j][1]];
    const i1 = [inner[i][0], 1.1, inner[i][1]], i2 = [inner[j][0], 1.1, inner[j][1]];
    calTri(B, o1, o2, i2, seats); calTri(B, o1, i2, i1, seats);
  }
  calCap(B, inner, [], 0.25, srgbCol(0x3e7a34));
  const bowl = new THREE.Group();
  bowl.position.y = foot;
  bowl.add(calMesh(B, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide })));
  const field = new THREE.Group();
  const grass = new THREE.MeshStandardMaterial({ color: srgbCol(0x2f7a32), roughness: 0.9 });
  const white = new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f4f0), roughness: 0.7 });
  const blue = new THREE.MeshStandardMaterial({ color: srgbCol(0x003262), roughness: 0.75 });
  const gold = new THREE.MeshStandardMaterial({ color: srgbCol(0xfdb515), roughness: 0.7 });
  calBox(48, 0.06, 110, grass, 0, 0.4, 0, field, false);
  calBox(48, 0.04, 9, blue, 0, 0.46, -50.5, field, false);
  calBox(48, 0.04, 9, gold, 0, 0.46, 50.5, field, false);
  for (let y = -45; y <= 45; y += 9.14) calBox(48, 0.03, 0.18, white, 0, 0.5, y, field, false);
  calBox(0.16, 0.03, 91, white, 0, 0.5, 0, field, false);
  field.position.set(cx, 0, cz);
  bowl.add(field);
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe6e0d2), roughness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2a3338), roughness: 0.35 });
  let px = 0, pz = 0, pn = 0, pnx = 0, pnz = 0;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nx > -0.85 || e.L < 8) continue;
    px += e.mx; pz += e.mz; pnx += e.nx; pnz += e.nz; pn++;
    const nCol = Math.max(2, Math.round(e.L / 4.4));
    const yaw = Math.atan2(e.nx, e.nz);
    for (let k = 0; k < nCol; k++) {
      const t = (k + 0.5) / nCol;
      const x = ring[i][0] + (ring[(i + 1) % ring.length][0] - ring[i][0]) * t + e.nx * 1.4;
      const z = ring[i][1] + (ring[(i + 1) % ring.length][1] - ring[i][1]) * t + e.nz * 1.4;
      const arch = new THREE.Mesh(calWheelerArchGeo(2.4, 6.2), dark);
      arch.position.set(x, 0.4, z); arch.rotation.y = yaw; bowl.add(arch);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 8.5, 10), stone);
      shaft.position.set(x, 5.2, z); shaft.castShadow = true; bowl.add(shaft);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(e.L, 1.3, 1.6), stone);
    beam.rotation.y = yaw;
    beam.position.set(e.mx + e.nx * 1.4, 10.2, e.mz + e.nz * 1.4);
    bowl.add(beam);
  }
  if (pn) {
    const press = new THREE.Mesh(new THREE.BoxGeometry(42, 5.2, 9), new THREE.MeshStandardMaterial({ color: srgbCol(0x1c2830), roughness: 0.18, metalness: 0.35 }));
    const lx = px / pn, lz = pz / pn, nL = Math.hypot(pnx, pnz) || 1;
    press.position.set(lx + (pnx / nL) * 6, 16.5, lz + (pnz / nL) * 6);
    press.rotation.y = Math.atan2(pnx / nL, pnz / nL);
    press.castShadow = true; bowl.add(press);
  }
  grp.add(calBake(bowl));
}

// The entrance faces the path, on the south wall just around the corner from the east return.
function calRsfDoorFace(ring) {
  let a = null, b = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz < 0.9 || e.L < 4.5 || e.L > 12 || e.mx < -400 || e.mz < 340 || e.mz > 360) continue;
    const p = ring[i], q = ring[(i + 1) % ring.length];
    if (!a || p[0] < a[0]) a = p;
    if (!b || q[0] > b[0]) b = q;
  }
  return a && b ? calEdgeOut(ring, a, b) : calSouthFace(ring);
}
function calSouthFace(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz < 0.85 || e.L < 10) continue;
    if (!best || e.L > best.L) best = e;
  }
  return best;
}
function calAlong(e, along, out, y) {
  return [e.mx + e.dx * along + e.nx * out, y, e.mz + e.dz * along + e.nz * out];
}
function calFaceBox(e, w, h, d, mat, along, out, y, grp) {
  const yaw = Math.atan2(e.nx, e.nz);
  const [x, , z] = calAlong(e, along, out, y);
  const m = calBox(w, h, d, mat, x, y, z, grp, true);
  m.rotation.y = yaw;
  return m;
}

// Bancroft entrance: cream wall, dark-green window frames, the named recess, stairs, bike racks.
function calRSF(D, grpOut) {
  const b = D.b.find(x => x.n === 'Recreational Sports Facility');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = Math.max(15, b.h || 16);
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const walls = calBatch();
  calWalls(walls, ring, floor, floor + H, white, false, 7.2, 3.6, floor);
  G.add(calMesh(walls, calWinMat(calRsfWinTex(), { roughness: 0.78 })));
  const roof = calBatch();
  calCap(roof, ring, [], floor + H, srgbCol(0xd4cfc4));
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })));
  const face = calRsfDoorFace(ring);
  if (face) {
    const base = calTerrainY(face.mx, face.mz);
    const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xd9d4ca), roughness: 0.84 });
    const gray = new THREE.MeshStandardMaterial({ color: srgbCol(0x8d9298), roughness: 0.7 });
    const glass = new THREE.MeshStandardMaterial({ color: srgbCol(0x243038), roughness: 0.18, metalness: 0.35 });
    const metal = new THREE.MeshStandardMaterial({ color: srgbCol(0x4a5158), metalness: 0.5, roughness: 0.4 });
    const green = new THREE.MeshStandardMaterial({ color: srgbCol(0x2c4038), roughness: 0.55 });
    calFaceBox(face, 4.4, 3.2, 0.35, glass, 0, 0.25, base + 1.7, G);
    const sign = calTextTex('RECREATIONAL SPORTS FACILITY', 1024, 96, '#e7e2d8', '#2a3136', 'bold 54px sans-serif');
    calFaceBox(face, 9.2, 0.85, 0.08, new THREE.MeshStandardMaterial({ map: sign, roughness: 0.7 }), 0, 0.32, base + 4.35, G);
    const addr = calTextTex('2301 BANCROFT WAY', 768, 64, '#e7e2d8', '#5c656c', '28px sans-serif');
    calFaceBox(face, 5.4, 0.38, 0.06, new THREE.MeshStandardMaterial({ map: addr, roughness: 0.7 }), 0, 0.34, base + 3.75, G);
    calFaceBox(face, 1.6, 2.4, 0.2, green, 3.5, 0.28, base + 1.5, G);
    for (let i = 0; i < 5; i++) calFaceBox(face, 2.8, 0.16, 0.7, stone, -2.6, 0.9 + i * 0.65, base + 0.1 + i * 0.16, G);
    calFaceBox(face, 0.35, 2.0, 3.2, gray, -4.6, 1.9, base + 1.05, G);
    for (let i = 0; i < 4; i++) {
      const a = 1.5 + i * 0.9;
      calFaceBox(face, 0.07, 0.72, 0.07, metal, a, 1.15, base + 0.4, G);
      calFaceBox(face, 0.07, 0.72, 0.07, metal, a + 0.62, 1.15, base + 0.4, G);
      calFaceBox(face, 0.62, 0.07, 0.07, metal, a + 0.31, 1.15, base + 0.74, G);
    }
    const pave = calPaverTex(); pave.repeat.set(4, 2);
    calFaceBox(face, 10, 0.05, 5, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.92 }), 0, 3.0, base + 0.04, G);
  }
  grpOut.add(calBake(G));
}
function calRsfWinTex() {
  const px = 160, cv = calCanvas(px, px), g = cv.getContext('2d');
  g.fillStyle = '#e6e1d6'; g.fillRect(0, 0, px, px);
  const x0 = px * 0.22, y0 = px * 0.2, w = px * 0.56, h = px * 0.55;
  g.fillStyle = '#243830'; g.fillRect(x0 - 6, y0 - 6, w + 12, h + 12);
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, '#9aafb6'); gr.addColorStop(1, '#2c3a42');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 4, y0 + 4, w * 0.4, h * 0.45);
  return { map: calTex(cv), lit: calTex(lc) };
}

// East wall straight ahead of the Bancroft / stadium T, not the longer wall further south.
function calHaasDoorFace(ring) {
  let best = null, bestD = 1e9;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nx < 0.85 || e.L < 12) continue;
    const d = Math.abs(e.mz - 252);
    if (d < bestD) { best = e; bestD = d; }
  }
  return best;
}
function calHaasName() {
  const w = 1024, h = 160, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2c3136'; g.font = 'bold 74px sans-serif'; g.textBaseline = 'middle';
  const s = 'HAAS PAVILION', gap = 22;
  let total = 0;
  for (const ch of s) total += g.measureText(ch).width;
  total += gap * (s.length - 1);
  let x = (w - total) / 2;
  for (const ch of s) { g.fillText(ch, x, h / 2 + 6); x += g.measureText(ch).width + gap; }
  return calTex(cv, false);
}
function calHaasBanner(text) {
  const cv = calCanvas(160, 640), g = cv.getContext('2d');
  g.fillStyle = '#1c3f78'; g.fillRect(0, 0, 160, 640);
  g.fillStyle = '#e0b33a';
  g.fillRect(8, 0, 14, 640); g.fillRect(138, 0, 14, 640);
  g.fillRect(26, 0, 5, 640); g.fillRect(129, 0, 5, 640);
  g.save();
  g.translate(80, 320); g.rotate(-Math.PI / 2);
  g.fillStyle = '#f3d56a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 48;
  g.font = 'bold ' + size + 'px sans-serif';
  while (g.measureText(text).width > 580 && size > 20) { size -= 2; g.font = 'bold ' + size + 'px sans-serif'; }
  g.fillText(text, 0, 0);
  g.restore();
  return calTex(cv, false);
}
// Cream stone arena. The name, banners, and dark roof sit on the wall the T intersection looks at.
function calHaas(D, grpOut) {
  const b = D.b.find(x => x.n === 'Haas Pavilion');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = Math.max(22, b.h || 18);
  const G = new THREE.Group();
  const stoneC = srgbCol(0xefeae2);
  const shell = calBatch();
  calWalls(shell, ring, floor, floor + H, stoneC, false, 16, 8, floor);
  calCap(shell, ring, [], floor + H, srgbCol(0xddd6cc));
  G.add(calMesh(shell, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })));
  const face = calHaasDoorFace(ring);
  if (face) {
    const base = calTerrainY(face.mx, face.mz);
    const span = Math.min(face.L - 0.8, 14);
    const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f0e8), roughness: 0.62 });
    const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2a3136), roughness: 0.4, metalness: 0.25 });
    const glass = new THREE.MeshStandardMaterial({ color: srgbCol(0x1c2830), roughness: 0.15, metalness: 0.4 });
    const ours = new THREE.MeshStandardMaterial({ map: calHaasBanner('THIS IS OUR HAAS'), roughness: 0.55 });
    const bear = new THREE.MeshStandardMaterial({ map: calHaasBanner('WELCOME TO BEAR TERRITORY'), roughness: 0.55 });
    calFaceBox(face, span, 1.05, 5.4, dark, 0, 2.6, base + 17.3, G);
    calFaceBox(face, span * 0.9, 1.15, 0.08, new THREE.MeshStandardMaterial({ map: calHaasName(), roughness: 0.7 }), 0, 2.9, base + 15.6, G);
    for (const along of [-5.0, -1.7, 1.7, 5.0]) calFaceBox(face, 1.25, 14.2, 1.25, stone, along, 2.2, base + 7.2, G);
    calFaceBox(face, 0.85, 7.2, 0.12, ours, 1.7, 2.95, base + 7.4, G);
    calFaceBox(face, 0.85, 7.2, 0.12, bear, -1.7, 2.95, base + 7.4, G);
    calFaceBox(face, span * 0.62, 1.15, 0.12, glass, 0, 0.25, base + 12.6, G);
    for (const along of [-3.4, 0, 3.4]) calFaceBox(face, 1.45, 3.3, 0.22, glass, along, 1.5, base + 2.15, G);
    for (let i = 0; i < 6; i++) calFaceBox(face, span * 0.86, 0.28, 1.15, stone, 0, 3.6 + i * 1.05, base + 0.2 + i * 0.24, G);
  }
  grpOut.add(calBake(G));
}
// Northwest corner: the glass turn, gold panels, and wood base you see from Bancroft.
function calBlackwellCorner(ring) {
  for (let i = 0; i < ring.length; i++) {
    const prev = calEdgeOut(ring, ring[(i + ring.length - 1) % ring.length], ring[i]);
    const next = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    const west = e => e.nx < -0.8 && e.L > 20;
    const north = e => e.nz < -0.8 && e.L > 20;
    if (north(prev) && west(next)) return { p: ring[i], west: next, north: prev };
    if (west(prev) && north(next)) return { p: ring[i], west: prev, north: next };
  }
  return null;
}
function calBlackwell(D, grpOut) {
  const b = D.b.find(x => x.n === 'David Blackwell Hall');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = Math.max(26, b.h || 28);
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const woodTop = floor + 4.5;
  const wood = calBatch();
  calWalls(wood, ring, floor, woodTop, white, false, 4.4, 4.5, floor);
  G.add(calMesh(wood, calWinMat(calBlackwellWood(), { roughness: 0.7 })));
  const upper = calBatch();
  calWalls(upper, ring, woodTop, floor + H, white, false, 4.4, 3.85, woodTop);
  G.add(calMesh(upper, calWinMat(calBlackwellUpper(), { roughness: 0.68 })));
  const roof = calBatch();
  calCap(roof, ring, [], floor + H, srgbCol(0xe7e7e4));
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })));
  const corner = calBlackwellCorner(ring);
  if (corner) {
    const gtex = calBlackwellGlass();
    gtex.map.repeat.set(3, 7);
    const glass = new THREE.MeshStandardMaterial({ map: gtex.map, roughness: 0.16, metalness: 0.4 });
    const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2a3036), roughness: 0.42, metalness: 0.28 });
    const glassH = H - 4.8;
    for (const e of [corner.west, corner.north]) {
      const alongC = (corner.p[0] - e.mx) * e.dx + (corner.p[1] - e.mz) * e.dz;
      const away = alongC < 0 ? 1 : -1;
      calFaceBox(e, 10, glassH, 0.28, glass, alongC + away * 5.1, 0.22, floor + 4.5 + glassH / 2, G);
    }
    for (const [e, reach] of [[corner.north, 4.2], [corner.west, 3.2]]) {
      const alongC = (corner.p[0] - e.mx) * e.dx + (corner.p[1] - e.mz) * e.dz;
      const away = alongC < 0 ? 1 : -1;
      calFaceBox(e, reach * 2, 0.26, 2.6, dark, alongC + away * reach, 1.45, floor + 3.55, G);
    }
    const n = corner.north;
    const alongC = (corner.p[0] - n.mx) * n.dx + (corner.p[1] - n.mz) * n.dz;
    const away = alongC < 0 ? 1 : -1;
    calFaceBox(n, 3.4, 2.7, 0.18, glass, alongC + away * 2.4, 0.28, floor + 1.55, G);
  }
  grpOut.add(calBake(G));
}
function calBlackwellUpper() {
  const px = 160, cv = calCanvas(px, px), g = cv.getContext('2d');
  g.fillStyle = '#f3f3f1'; g.fillRect(0, 0, px, px);
  g.fillStyle = '#e3e3e0'; g.fillRect(0, 0, px, 5); g.fillRect(0, px - 5, px, 5);
  g.fillStyle = '#e6b02e'; g.fillRect(px * 0.14, px * 0.1, px * 0.18, px * 0.8);
  const x0 = px * 0.46, y0 = px * 0.16, w = px * 0.4, h = px * 0.66;
  g.fillStyle = '#243038'; g.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, '#a9c0cb'); gr.addColorStop(1, '#31424c');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 4, y0 + 4, w * 0.42, h * 0.38);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calBlackwellWood() {
  const px = 160, cv = calCanvas(px, px), g = cv.getContext('2d');
  g.fillStyle = '#b07d45'; g.fillRect(0, 0, px, px);
  g.fillStyle = '#8d6232';
  for (let i = 0; i < 7; i++) g.fillRect(i * px / 7, 0, 3, px);
  const x0 = px * 0.16, y0 = px * 0.2, w = px * 0.68, h = px * 0.6;
  g.fillStyle = '#4a301c'; g.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, '#8ea4b0'); gr.addColorStop(1, '#243038');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 8, y0 + h * 0.4, w * 0.35, h * 0.35);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calBlackwellGlass() {
  const px = 128, cv = calCanvas(px, px), g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, px);
  gr.addColorStop(0, '#c5d5dc'); gr.addColorStop(1, '#3a5260');
  g.fillStyle = gr; g.fillRect(0, 0, px, px);
  g.strokeStyle = '#1b2328'; g.lineWidth = 7;
  g.strokeRect(3, 3, px - 6, px - 6);
  g.beginPath();
  g.moveTo(px / 2, 0); g.lineTo(px / 2, px);
  g.moveTo(0, px / 2); g.lineTo(px, px / 2);
  g.stroke();
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(px * 0.12, px * 0.18, px * 0.28, px * 0.22);
  return { map: calTex(cv), lit: calTex(lc) };
}
// South front, the one facing Hearst Mining Circle: three arches and a red tile roof.
function calHearstFront(ring) {
  let a = null, b = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz < 0.9 || e.L < 8) continue;
    const p = ring[i], q = ring[(i + 1) % ring.length];
    if (!a || p[0] < a[0]) a = p;
    if (!b || q[0] > b[0]) b = q;
  }
  return a && b ? calEdgeOut(ring, a, b) : null;
}
function calHearstWall() {
  const px = 160, cv = calCanvas(px, px), g = cv.getContext('2d');
  g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, px, px);
  g.strokeStyle = 'rgba(176,170,160,0.55)'; g.lineWidth = 1;
  for (let y = 8; y < px; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(px, y); g.stroke(); }
  const x0 = px * 0.34, y0 = px * 0.28, w = px * 0.32, h = px * 0.26;
  g.fillStyle = '#3c4650'; g.fillRect(x0 - 4, y0 - 4, w + 8, h + 8);
  const gr = g.createLinearGradient(0, y0, 0, y0 + h);
  gr.addColorStop(0, '#c5d2d8'); gr.addColorStop(1, '#4e626c');
  g.fillStyle = gr; g.fillRect(x0, y0, w, h);
  g.strokeStyle = '#2a3136'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.moveTo(x0, y0 + h / 2); g.lineTo(x0 + w, y0 + h / 2); g.stroke();
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  l.fillStyle = '#ffd7a4'; l.fillRect(x0 + 3, y0 + 3, w * 0.4, h * 0.45);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calHearstArchTex() {
  const w = 960, h = 440, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e7e2d8'; g.fillRect(0, 0, w, 22);
  [170, 480, 790].forEach((cx, i) => {
    const top = 48, bot = 400, rad = 92;
    g.fillStyle = '#2e3438';
    g.beginPath();
    g.moveTo(cx - rad, bot); g.lineTo(cx - rad, top + rad);
    g.arc(cx, top + rad, rad, Math.PI, 0); g.lineTo(cx + rad, bot); g.closePath(); g.fill();
    const gr = g.createLinearGradient(0, top, 0, top + rad * 2);
    gr.addColorStop(0, '#d5e2e8'); gr.addColorStop(1, '#3e525c');
    g.fillStyle = gr;
    g.beginPath(); g.arc(cx, top + rad, rad - 12, Math.PI, 0); g.closePath(); g.fill();
    g.strokeStyle = '#2a2622'; g.lineWidth = 3;
    for (let k = 0; k <= 5; k++) {
      const a = Math.PI + k * Math.PI / 5;
      g.beginPath(); g.moveTo(cx, top + rad);
      g.lineTo(cx + Math.cos(a) * (rad - 12), top + rad + Math.sin(a) * (rad - 12)); g.stroke();
    }
    const doorTop = top + rad + 8;
    if (i === 1) {
      g.fillStyle = '#6e4030'; g.fillRect(cx - 34, doorTop, 68, bot - doorTop - 8);
      g.strokeStyle = '#4a2c1e'; g.lineWidth = 3; g.strokeRect(cx - 34, doorTop, 68, bot - doorTop - 8);
    } else {
      g.fillStyle = '#6a808a'; g.fillRect(cx - 46, doorTop, 92, bot - doorTop - 16);
      g.strokeStyle = '#243036'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx, doorTop); g.lineTo(cx, bot - 16); g.stroke();
    }
    g.fillStyle = '#f7f4ee';
    g.fillRect(cx - rad - 22, top + rad - 6, 18, bot - (top + rad));
    g.fillRect(cx + rad + 4, top + rad - 6, 18, bot - (top + rad));
  });
  return calTex(cv, false);
}
function calHearstMining(D, grpOut) {
  const b = D.b.find(x => x.n === 'Hearst Memorial Mining Building');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const wallH = 10.4;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const walls = calBatch();
  calWalls(walls, ring, floor, floor + wallH, white, false, 7.4, 5.2, floor);
  G.add(calMesh(walls, calWinMat(calHearstWall(), { roughness: 0.78 })));
  const face = calHearstFront(ring);
  const ax = face ? face.dx : 1, az = face ? face.dz : 0;
  let minA = 1e9, maxA = -1e9, minP = 1e9, maxP = -1e9;
  const px = face ? face.nx : 0, pz = face ? face.nz : 1;
  for (const q of ring) {
    const al = q[0] * ax + q[1] * az, pp = q[0] * px + q[1] * pz;
    if (al < minA) minA = al; if (al > maxA) maxA = al;
    if (pp < minP) minP = pp; if (pp > maxP) maxP = pp;
  }
  const ca = (minA + maxA) / 2, cp = (minP + maxP) / 2;
  const roof = calBatch();
  calHipRoof(roof, [ca * ax + cp * px, ca * az + cp * pz, maxA - minA, maxP - minP, Math.atan2(az, ax) * 180 / Math.PI], floor + wallH, 0.38, 0xffffff);
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.74, side: THREE.DoubleSide })));
  if (face) {
    const base = calTerrainY(face.mx, face.mz);
    const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xf4f0e8), roughness: 0.7 });
    const arch = new THREE.MeshStandardMaterial({ map: calHearstArchTex(), roughness: 0.62 });
    calFaceBox(face, 24, 8.6, 0.45, arch, 0, 1.25, base + 5.1, G);
    for (let i = 0; i < 5; i++) calFaceBox(face, 10, 0.22, 1.2, stone, 0, 1.9 + i * 1.15, base + 0.16 + i * 0.16, G);
  }
  grpOut.add(calBake(G));
}
// The round pool in the middle of Hearst Mining Circle, with the ring sculpture rising out of it.
function calHearstPond(grpOut) {
  const f = (CAL_DATA.fountains || []).find(q => q.n === 'Hearst Mining Fountain');
  const x = f ? f.c[0] : 84.9, z = f ? f.c[1] : -216.4;
  const y = calTerrainY(x, z);
  const G = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xe6e2d8), roughness: 0.7 });
  const water = new THREE.MeshStandardMaterial({ map: calHearstWater(), roughness: 0.42, metalness: 0.02 });
  const R = 9.4;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.22, 8, 64), stone);
  rim.rotation.x = Math.PI / 2; rim.position.set(x, y + 0.28, z); G.add(rim);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(R - 0.28, 48), water);
  pool.rotation.x = -Math.PI / 2; pool.position.set(x, y + 0.2, z); G.add(pool);
  const steel = new THREE.MeshStandardMaterial({ color: srgbCol(0xe7ebef), metalness: 0.42, roughness: 0.28 });
  const hoops = [
    [2.7, 0.15, 2.15, 0.05, 0.04, 0.35, 0.02],
    [2.45, 0.95, 1.95, -0.25, 0.08, 1.15, 0.16],
    [2.3, -0.75, 1.9, 0.35, -0.12, 2.05, 0.22],
    [2.05, 0.25, 1.65, 0.7, 0.55, 0.75, 0.35],
    [2.55, -0.15, 2.25, -0.45, -0.06, 1.65, -0.1],
    [1.8, 0.45, 1.45, -0.55, 0.7, 2.7, 0.18],
  ];
  for (const [r, dx, hy, dz, rx, ry, rz] of hoops) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 8, 48), steel);
    t.position.set(x + dx, y + hy, z + dz);
    t.rotation.set(rx, ry, rz);
    G.add(t);
  }
  grpOut.add(G);
}
function calHearstWater() {
  const s = 256, cv = calCanvas(s, s), g = cv.getContext('2d');
  const gr = g.createRadialGradient(s * 0.5, s * 0.42, s * 0.05, s * 0.5, s * 0.5, s * 0.52);
  gr.addColorStop(0, '#b9def2');
  gr.addColorStop(0.45, '#2f86c4');
  gr.addColorStop(1, '#1a6296');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  return calTex(cv, false);
}
// South front of Grimes: concrete podium, warm glass above it, and the deep roof that hangs over the plaza.
function calGrimesFront(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz < 0.9 || e.L < 12) continue;
    if (!best || e.mz > best.mz) best = e;
  }
  return best;
}
function calGrimesConcTex() {
  const w = 128, h = 128, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#d4cfc4'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(168,162,152,0.5)'; g.lineWidth = 2;
  g.strokeRect(3, 3, w - 6, h - 6);
  const lc = calCanvas(w, h), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, w, h);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calGrimesStoreTex() {
  const w = 1400, h = 520, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#d5d0c5'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5a564e';
  g.font = '500 42px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GRIMES ENGINEERING CENTER', w / 2, 70);
  const pane = (x, y, ww, hh) => {
    g.fillStyle = '#f3f0ea'; g.fillRect(x - 8, y - 8, ww + 16, hh + 16);
    const gr = g.createLinearGradient(0, y, 0, y + hh);
    gr.addColorStop(0, '#d4e4ee'); gr.addColorStop(1, '#3a6278');
    g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x + ww * 0.5, y); g.lineTo(x + ww * 0.5, y + hh); g.stroke();
  };
  for (let i = 0; i < 3; i++) pane(70 + i * 160, 150, 130, 300);
  pane(w / 2 - 160, 130, 140, 340);
  pane(w / 2 + 20, 130, 140, 340);
  for (let i = 0; i < 3; i++) pane(w - 200 - i * 160, 150, 130, 300);
  return calTex(cv, false);
}
function calGrimesCurtainTex() {
  const w = 1600, h = 720, cv = calCanvas(w, h), g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, w * 0.3, h);
  gr.addColorStop(0, '#e4f1f6'); gr.addColorStop(0.35, '#7eb0c8'); gr.addColorStop(1, '#2c5c76');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f7f5f1';
  g.fillRect(0, 0, w, 22); g.fillRect(0, h - 18, w, 18);
  g.fillRect(0, h * 0.45, w, 36);
  g.fillRect(0, 0, 16, h); g.fillRect(w - 16, 0, 16, h);
  for (let i = 1; i < 8; i++) g.fillRect(i * w / 8 - 6, 0, 12, h);
  return calTex(cv, false);
}
function calGrimesPorch(face, floor, G) {
  const white = new THREE.MeshStandardMaterial({ color: srgbCol(0xf6f4ef), roughness: 0.45 });
  const ribM = new THREE.MeshStandardMaterial({ color: srgbCol(0xdfe6ea), roughness: 0.4 });
  const store = new THREE.MeshStandardMaterial({ map: calGrimesStoreTex(), roughness: 0.7 });
  const curtain = new THREE.MeshStandardMaterial({ map: calGrimesCurtainTex(), roughness: 0.18, metalness: 0.22 });
  const hedge = new THREE.MeshStandardMaterial({ color: srgbCol(0x3c6a38), roughness: 0.9 });
  const span = 32, glassW = 26;
  const deckY = floor + 5.15, canopyY = floor + 12.15;
  calFaceBox(face, glassW, 4.3, 0.18, store, 0, 0.24, floor + 2.35, G);
  calFaceBox(face, glassW + 2, 0.32, 3.6, white, 0, 1.9, deckY, G);
  calFaceBox(face, glassW - 2, 0.32, 0.45, hedge, 0, 3.15, deckY + 0.32, G);
  calFaceBox(face, glassW + 1, 0.06, 0.06, white, 0, 3.45, deckY + 1.05, G);
  calFaceBox(face, glassW, 6.3, 0.22, curtain, 0, 0.4, floor + 8.55, G);
  const reach = 13;
  calFaceBox(face, span, 0.32, reach, white, 0, reach / 2 - 0.2, canopyY, G);
  calFaceBox(face, span, 0.85, 0.42, white, 0, reach - 0.35, canopyY - 0.35, G);
  for (let a = -span / 2 + 0.6; a < span / 2; a += 0.95) {
    calFaceBox(face, 0.1, 0.1, reach - 1.4, ribM, a, reach / 2 - 0.5, canopyY - 0.28, G);
  }
  for (let a = -13; a <= 13.1; a += 5.2) {
    calFaceBox(face, 0.32, 6.7, 0.32, white, a, 2.15, deckY + 3.45, G);
    const p = calAlong(face, a, 2.15, canopyY);
    const q = calAlong(face, a + 2.4, 10.2, canopyY - 0.2);
    const r = calAlong(face, a - 2.4, 10.2, canopyY - 0.2);
    calCyl([p[0], canopyY - 0.15, p[2]], [q[0], canopyY - 0.25, q[2]], 0.035, white, G, 5);
    calCyl([p[0], canopyY - 0.15, p[2]], [r[0], canopyY - 0.25, r[2]], 0.035, white, G, 5);
  }
}
function calGrimes(D, grpOut) {
  const b = D.b.find(x => x.n === 'Grimes Engineering Center');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const H = 12.4;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const walls = calBatch();
  calWalls(walls, ring, floor, floor + H, white, false, 9, 4.6, floor);
  G.add(calMesh(walls, calWinMat(calGrimesConcTex(), { roughness: 0.86 })));
  const roof = calBatch();
  calCap(roof, ring, [], floor + H, srgbCol(0xf4f1ea));
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })));
  const face = calGrimesFront(ring);
  if (face) calGrimesPorch(face, floor, G);
  grpOut.add(calBake(G));
}
// South front of C. V. Starr: stone panels, the bronze screen, a red tile roof, entrance at the east end.
function calStarrFront(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz > 0.9 && e.L > 40 && (!best || e.L > best.L)) best = e;
  }
  return best;
}
function calStarrBaseTex() {
  const w = 256, h = 96, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#c2beb6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a342e'; g.fillRect(18, 28, 70, 22); g.fillRect(168, 28, 70, 22);
  g.strokeStyle = 'rgba(140,136,128,0.6)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, h - 8); g.lineTo(w, h - 8); g.stroke();
  const lc = calCanvas(w, h), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, w, h);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calStarrStoneTex() {
  const w = 256, h = 256, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#e6e3db'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(176,172,164,0.85)'; g.lineWidth = 3;
  g.strokeRect(2, 2, w / 2 - 4, h - 4);
  g.strokeRect(w / 2 + 2, 2, w / 2 - 4, h - 4);
  const lc = calCanvas(w, h), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, w, h);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calStarrScreen() {
  const w = 256, h = 256, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#c6a15a'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1c12';
  const n = 4, gap = 14, cell = (w - gap * (n + 1)) / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = gap + i * (cell + gap), y = gap + j * (cell + gap);
    g.fillRect(x, y, cell, cell);
    g.fillStyle = '#e2c27a'; g.fillRect(x + 7, y + 7, cell - 14, cell - 14);
    g.fillStyle = '#1c140e'; g.fillRect(x + 16, y + 16, cell - 32, cell - 32);
    g.fillStyle = '#2a1c12';
  }
  const t = calTex(cv, true);
  t.repeat.set(14, 6);
  return t;
}
function calStarrDoorTex() {
  const w = 320, h = 480, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#d5e6ee'); gr.addColorStop(1, '#3d657c');
  g.fillStyle = gr; g.fillRect(16, 16, w - 32, h - 32);
  g.fillStyle = '#f7f4ee';
  g.fillRect(0, h * 0.48, w, 14);
  g.fillRect(w * 0.48, 16, 12, h - 32);
  g.fillStyle = '#8a6238'; g.fillRect(w * 0.15, h * 0.62, w * 0.28, h * 0.28);
  return calTex(cv, false);
}
function calEastAsian(D, grpOut) {
  const b = D.b.find(x => x.n === 'C V Starr East Asian Library');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const baseH = 4.4, upper = 8.2, top = floor + baseH + upper;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const base = calBatch();
  calWalls(base, ring, floor, floor + baseH, white, false, 8, baseH, floor);
  G.add(calMesh(base, calWinMat(calStarrBaseTex(), { roughness: 0.86 })));
  const stone = calBatch();
  calWalls(stone, ring, floor + baseH, top, white, false, 6.4, upper, floor + baseH);
  G.add(calMesh(stone, calWinMat(calStarrStoneTex(), { roughness: 0.78 })));
  const obb = calObb(ring);
  const roof = calBatch();
  calHipRoof(roof, [obb.cx, obb.cz, obb.w, obb.d, obb.ang], top, 0.26, 0xffffff);
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ map: calTileTex(), vertexColors: true, roughness: 0.72, side: THREE.DoubleSide })));
  const face = calStarrFront(ring);
  if (face) {
    const screen = new THREE.MeshStandardMaterial({ map: calStarrScreen(), roughness: 0.42, metalness: 0.55 });
    const door = new THREE.MeshStandardMaterial({ map: calStarrDoorTex(), roughness: 0.2, metalness: 0.2 });
    const conc = new THREE.MeshStandardMaterial({ color: srgbCol(0xc8c4bc), roughness: 0.84 });
    const yScr = floor + baseH + upper * 0.5;
    calFaceBox(face, 34, upper - 0.6, 0.28, screen, -6, 0.35, yScr, G);
    calFaceBox(face, 0.7, 6.4, 0.22, door, 14.5, 0.32, yScr, G);
    const doorA = face.L / 2 - 6;
    calFaceBox(face, 7.2, 7.2, 0.4, door, doorA, 0.7, floor + 3.8, G);
    for (let i = 0; i < 7; i++) calFaceBox(face, 9.4, 0.2, 1.6, conc, doorA, 2.2 + i * 1.35, floor + 0.18 + i * 0.16, G);
  }
  grpOut.add(calBake(G));
}
// East front, the plaza side: concrete, the name, bronze glass, and the brick volume above.
function calZellFront(ring) {
  let a = null, b = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nx < 0.85 || e.L < 6) continue;
    const p = ring[i], q = ring[(i + 1) % ring.length];
    if (!a || p[1] < a[1]) a = p;
    if (!b || q[1] > b[1]) b = q;
  }
  return a && b ? calEdgeOut(ring, a, b) : null;
}
function calZellConcTex() {
  const w = 128, h = 128, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(150,146,138,0.45)'; g.lineWidth = 2;
  g.strokeRect(3, 3, w - 6, h - 6);
  const lc = calCanvas(w, h), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, w, h);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calZellBrickTex() {
  const w = 128, h = 64, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#c4b2a4'; g.fillRect(0, 0, w, h);
  const cols = ['#8d4032', '#7a382c', '#a05240', '#6e3228'];
  for (let row = 0, y = 1; y < h; y += 8, row++) {
    const off = (row % 2) ? 16 : 0;
    for (let x = -16 + off; x < w; x += 32) {
      g.fillStyle = cols[(row + x) & 3];
      g.fillRect(x, y, 30, 6);
    }
  }
  const lc = calCanvas(w, h), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, w, h);
  return { map: calTex(cv), lit: calTex(lc) };
}
function calZellGlassTex() {
  const w = 720, h = 320, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#d7d2c8'; g.fillRect(0, 0, w, h);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const x = 14 + i * (w / n);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#d7e4ec'); gr.addColorStop(1, '#3a5564');
    g.fillStyle = gr;
    g.fillRect(x, 18, w / n - 24, h - 36);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
    g.strokeRect(x, 18, w / n - 24, h - 36);
  }
  return calTex(cv, false);
}
function calZellName() {
  const w = 1024, h = 120, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a3834';
  g.font = '500 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('ZELLERBACH HALL', w / 2, h / 2);
  return calTex(cv, false);
}
function calZellerbach(D, grpOut) {
  const b = D.b.find(x => x.n === 'Zellerbach Hall');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const concH = 9.4, brickH = 6.8, top = floor + concH + brickH;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const conc = calBatch();
  calWalls(conc, ring, floor, floor + concH, white, false, 8, concH, floor);
  G.add(calMesh(conc, calWinMat(calZellConcTex(), { roughness: 0.82 })));
  const brick = calBatch();
  calWalls(brick, ring, floor + concH, top, white, false, 4.2, 1.6, floor + concH);
  G.add(calMesh(brick, calWinMat(calZellBrickTex(), { roughness: 0.78 })));
  const roof = calBatch();
  calCap(roof, ring, [], top, srgbCol(0x7a382e));
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })));
  const face = calZellFront(ring);
  if (face) {
    const glass = new THREE.MeshStandardMaterial({ map: calZellGlassTex(), roughness: 0.22, metalness: 0.18 });
    const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2a2e32), roughness: 0.7 });
    const name = new THREE.MeshStandardMaterial({ map: calZellName(), roughness: 0.7 });
    const stone = new THREE.MeshStandardMaterial({ color: srgbCol(0xd5d0c6), roughness: 0.7 });
    const gold = new THREE.MeshStandardMaterial({ color: srgbCol(0xd4a84a), metalness: 0.4, roughness: 0.38 });
    const span = Math.min(face.L - 4, 36);
    const concFace = new THREE.MeshStandardMaterial({ color: srgbCol(0xd5d0c4), roughness: 0.78 });
    calFaceBox(face, span, 5.2, 0.4, dark, 2, 0.12, floor + 3.4, G);
    calFaceBox(face, span, 3.8, 0.3, glass, 2, 0.34, floor + 8.6, G);
    calFaceBox(face, span + 1.2, 5.6, 0.5, concFace, 2, 0.42, floor + 13.4, G);
    calFaceBox(face, 18, 0.7, 0.08, name, 4, 0.78, floor + 14.6, G);
    const flags = [0xc0392b, 0xe6d48a, 0x2f8a45, 0xc0392b];
    flags.forEach((hex, i) => {
      const along = 2 + i * 4.4;
      const p = calAlong(face, along, 0.4, top);
      calCyl([p[0], top, p[2]], [p[0], top + 6.4, p[2]], 0.06, stone, G, 5);
      calFaceBox(face, 0.08, 1.15, 1.8, new THREE.MeshStandardMaterial({ color: srgbCol(hex), roughness: 0.55, side: THREE.DoubleSide }), along, 1.35, top + 5.4, G);
    });
    const bearA = 8, bearO = 4.6;
    const bp = calAlong(face, bearA, bearO, 0);
    const by = calTerrainY(bp[0], bp[2]);
    calFaceBox(face, 2.4, 0.4, 2.4, stone, bearA, bearO, by + 0.22, G);
    calFaceBox(face, 1.55, 1.85, 1.55, stone, bearA, bearO, by + 1.35, G);
    calFaceBox(face, 2.05, 0.28, 2.05, stone, bearA, bearO, by + 2.4, G);
    calFaceBox(face, 1.85, 0.72, 0.78, gold, bearA, bearO, by + 3.05, G);
    calFaceBox(face, 0.62, 0.55, 0.62, gold, bearA + 0.95, bearO + 0.15, by + 3.35, G);
    calFaceBox(face, 0.28, 0.22, 0.36, gold, bearA + 1.35, bearO + 0.15, by + 3.15, G);
    for (const a of [-0.55, 0.4]) {
      calFaceBox(face, 0.24, 0.5, 0.24, gold, bearA + a, bearO - 0.22, by + 2.55, G);
      calFaceBox(face, 0.24, 0.5, 0.24, gold, bearA + a, bearO + 0.22, by + 2.55, G);
    }
  }
  grpOut.add(calBake(G));
}
// Eshleman Hall, southeast corner off Bancroft: tan panels, ribbon glass,
// louver floors, and a columned corner with a roof screen.
function calEshlemanBand(kind) {
  const px = 128, cv = calCanvas(px, px), g = cv.getContext('2d');
  g.fillStyle = '#e4d5bf'; g.fillRect(0, 0, px, px);
  g.fillStyle = '#f6eee2'; g.fillRect(0, 0, px, 22);
  g.fillStyle = '#b9a68a'; g.fillRect(0, 22, px, 8);
  if (kind === 'glass') {
    const gr = g.createLinearGradient(0, 36, 0, 92);
    gr.addColorStop(0, '#c5d6e0'); gr.addColorStop(1, '#35566a');
    g.fillStyle = gr; g.fillRect(8, 38, px - 16, 52);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2;
    for (let m = 1; m < 4; m++) {
      const x = 8 + (px - 16) * m / 4;
      g.beginPath(); g.moveTo(x, 38); g.lineTo(x, 90); g.stroke();
    }
  } else if (kind === 'louver') {
    g.fillStyle = '#cbbda6'; g.fillRect(4, 36, px - 8, 78);
    g.fillStyle = '#6e5e4c';
    for (let y = 40; y < 110; y += 7) g.fillRect(4, y, px - 8, 3);
  } else {
    g.fillStyle = '#d2c2aa'; g.fillRect(0, 36, px, px - 36);
    const gr = g.createLinearGradient(0, 86, 0, 120);
    gr.addColorStop(0, '#b7ceda'); gr.addColorStop(1, '#314e5e');
    g.fillStyle = gr; g.fillRect(14, 86, px - 28, 30);
  }
  const lc = calCanvas(px, px), l = lc.getContext('2d');
  l.fillStyle = '#000'; l.fillRect(0, 0, px, px);
  if (kind === 'glass') { l.fillStyle = '#ffd7a4'; l.fillRect(18, 48, 34, 28); }
  return { map: calTex(cv), lit: calTex(lc) };
}
function calEshlemanGlass() {
  const px = 128, cv = calCanvas(px, 256), g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#d5e4ec'); gr.addColorStop(1, '#2f5164');
  g.fillStyle = gr; g.fillRect(0, 0, px, 256);
  g.strokeStyle = '#efe6d8'; g.lineWidth = 6;
  g.strokeRect(3, 3, px - 6, 256 - 6);
  for (let y = 64; y < 256; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(px, y); g.stroke();
  }
  g.lineWidth = 3;
  for (let x = 32; x < px; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  return calTex(cv);
}
function calEshlemanFaces(ring) {
  const south = [];
  let east = null, cornerSouth = null;
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz > 0.85 && e.L > 6) {
      south.push(e);
      if (!cornerSouth || e.mx > cornerSouth.mx) cornerSouth = e;
    }
    if (e.nx > 0.9 && e.L > 8 && (!east || e.mz > east.mz)) east = e;
  }
  return { south, east, cornerSouth };
}
function calEshleman(D, grpOut) {
  const b = D.b.find(x => x.n === 'Eshleman Hall');
  if (!b) return;
  const ring = calPairs(b.o);
  const floor = calFootY(ring);
  const story = 3.3, baseH = 4.2, floors = 4;
  const top = floor + baseH + floors * story;
  const G = new THREE.Group();
  const white = new THREE.Color(1, 1, 1);
  const base = calBatch();
  calWalls(base, ring, floor, floor + baseH, white, false, 6.4, baseH, floor);
  G.add(calMesh(base, calWinMat(calEshlemanBand('base'), { roughness: 0.78 })));
  const kinds = ['glass', 'louver', 'glass', 'glass'];
  kinds.forEach((kind, f) => {
    const y0 = floor + baseH + f * story;
    const band = calBatch();
    calWalls(band, ring, y0, y0 + story, white, false, 6.4, story, y0);
    G.add(calMesh(band, calWinMat(calEshlemanBand(kind), { roughness: kind === 'louver' ? 0.72 : 0.55 })));
  });
  const roof = calBatch();
  calCap(roof, ring, [], top, srgbCol(0xd9d0c4));
  G.add(calMesh(roof, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })));
  const { south, east, cornerSouth } = calEshlemanFaces(ring);
  const slab = new THREE.MeshStandardMaterial({ color: srgbCol(0xefe6d8), roughness: 0.62 });
  const orange = new THREE.MeshStandardMaterial({ color: srgbCol(0xe06a32), roughness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ map: calEshlemanGlass(), roughness: 0.2, metalness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: srgbCol(0x2c3338), roughness: 0.55 });
  const screen = new THREE.MeshStandardMaterial({ color: srgbCol(0xddd2c2), roughness: 0.7 });
  const column = new THREE.MeshStandardMaterial({ color: srgbCol(0x9aa19e), roughness: 0.62 });
  south.forEach(e => {
    for (let f = 0; f < floors; f++) {
      const y = floor + baseH + f * story + 0.16;
      calFaceBox(e, e.L - 0.3, 0.22, 0.85, slab, 0, 0.5, y, G);
    }
    calFaceBox(e, e.L - 0.2, 0.28, 1.05, slab, 0, 0.6, top - 0.1, G);
  });
  if (east && cornerSouth) {
    const cornerA = -east.L / 2;
    calFaceBox(east, east.L - 0.6, 3.5, 0.2, dark, 0, 0.08, floor + 1.9, G);
    calFaceBox(east, 5.4, 2.8, 0.12, glass, cornerA + 4.4, 0.22, floor + 1.65, G);
    for (let i = 0; i < 4; i++) {
      const along = cornerA + 1.6 + i * 3.6;
      const p = calAlong(east, along, 2.35, floor);
      calCyl([p[0], floor, p[2]], [p[0], floor + baseH - 0.05, p[2]], 0.48, column, G, 12);
    }
    calFaceBox(east, east.L - 0.3, 0.48, 2.7, slab, 0, 1.25, floor + baseH - 0.02, G);
    calFaceBox(east, east.L - 0.3, 0.32, 0.4, orange, 0, 2.5, floor + baseH - 0.32, G);
    const glassH = top + story - (floor + baseH) - 0.5;
    calFaceBox(east, east.L - 0.8, glassH, 0.24, glass, 0, 0.28, floor + baseH + glassH / 2, G);
    for (let f = 0; f < floors; f++) {
      const y = floor + baseH + f * story + 0.14;
      calFaceBox(east, east.L - 0.4, 0.22, 0.85, slab, 0, 0.55, y, G);
    }
    calFaceBox(east, 6.4, 2.3, 3.2, screen, cornerA + 4.2, -1.15, top + story + 1.2, G);
    const vent = calAlong(east, cornerA + 2.4, 0.6, top + story);
    calCyl([vent[0], top + story, vent[2]], [vent[0], top + story + 5.2, vent[2]], 0.46, screen, G, 10);
    const sA = cornerSouth.L / 2;
    calFaceBox(cornerSouth, 13, 3.5, 0.18, dark, sA - 6.8, 0.08, floor + 1.9, G);
    for (let i = 0; i < 4; i++) {
      const along = sA - 1.6 - i * 3.3;
      const p = calAlong(cornerSouth, along, 2.2, floor);
      calCyl([p[0], floor, p[2]], [p[0], floor + baseH - 0.05, p[2]], 0.46, column, G, 12);
    }
    calFaceBox(cornerSouth, 13.5, 0.46, 2.5, slab, sA - 6.8, 1.15, floor + baseH - 0.02, G);
    calFaceBox(cornerSouth, 13.5, 0.32, 0.4, orange, sA - 6.8, 2.3, floor + baseH - 0.32, G);
    calFaceBox(cornerSouth, 7.2, 2.8, 0.12, glass, sA - 5.2, 0.2, floor + 1.65, G);
  }
  const plaza = new THREE.MeshStandardMaterial({ map: calEshlemanPlazaTex(), roughness: 0.32, metalness: 0.08 });
  for (let i = 0; i < ring.length; i++) {
    const e = calEdgeOut(ring, ring[i], ring[(i + 1) % ring.length]);
    if (e.nz > -0.85 || e.L < 6) continue;
    calFaceBox(e, e.L - 0.2, top - floor - 0.35, 0.3, plaza, 0, 0.24, floor + (top - floor) * 0.5, G);
    calFaceBox(e, e.L + 0.5, 0.62, 1.8, slab, 0, 0.9, top - 0.12, G);
  }
  grpOut.add(calBake(G));
}
function calEshlemanPlazaTex() {
  const w = 320, h = 640, cv = calCanvas(w, h), g = cv.getContext('2d');
  g.fillStyle = '#e6d8c4'; g.fillRect(0, 0, w, h);
  const bands = [[28, 188], [214, 360], [388, 528], [552, 618]];
  bands.forEach(([y0, y1], i) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#e8f2f6'); gr.addColorStop(0.4, '#8eb0c2'); gr.addColorStop(1, '#34566a');
    g.fillStyle = gr;
    const inset = i === bands.length - 1 ? 22 : 12;
    g.fillRect(inset, y0, w - inset * 2, y1 - y0);
    g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2;
    for (let c = 1; c < 7; c++) {
      const x = inset + (w - inset * 2) * c / 7;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke();
    }
  });
  return calTex(cv, false);
}
function calHaasStripe() {
  const cv = calCanvas(64, 256), g = cv.getContext('2d');
  g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, 64, 256);
  g.fillStyle = '#1c3f78';
  g.fillRect(6, 0, 8, 256); g.fillRect(50, 0, 8, 256);
  g.fillStyle = '#e0b33a';
  g.fillRect(16, 0, 5, 256); g.fillRect(43, 0, 5, 256);
  return calTex(cv, false);
}
