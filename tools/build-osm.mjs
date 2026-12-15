// Build data/cal-data.js from OpenStreetMap data for UC Berkeley.
// Usage:
//   node tools/build-osm.mjs [path/to/ucb-osm.json]
//   node tools/build-osm.mjs --fetch
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EX_LAT0 = 37.871745, EX_LON0 = -122.25796;
const EX_MLAT = 111320, EX_MLON = 111320 * Math.cos(EX_LAT0 * Math.PI / 180);

// Campus + surrounding blocks bounding box (meters in local frame)
const BX0 = -820, BZ0 = -580, BX1 = 860, BZ1 = 580;

function toXZ(lat, lon) {
  return [r1((lon - EX_LON0) * EX_MLON), r1(-(lat - EX_LAT0) * EX_MLAT)];
}
function r1(v) { return Math.round(v * 10) / 10; }
function inBounds(x, z, pad = 60) {
  return x >= BX0 - pad && x <= BX1 + pad && z >= BZ0 - pad && z <= BZ1 + pad;
}
function ringInBounds(ring) {
  let sx = 0, sz = 0;
  for (const [x, z] of ring) { sx += x; sz += z; }
  const cx = sx / ring.length, cz = sz / ring.length;
  return inBounds(cx, cz, 40) || ring.some(([x, z]) => inBounds(x, z, 0));
}
function ringArea(ring) {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}
function centroid(ring) {
  let sx = 0, sz = 0;
  for (const [x, z] of ring) { sx += x; sz += z; }
  return [sx / ring.length, sz / ring.length];
}
function pip(ring, x, z) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function flatten(ring) {
  const out = [];
  for (const [x, z] of ring) out.push(r1(x), r1(z));
  return out;
}
function dedupeRing(pts) {
  if (pts.length > 1) {
    const a = pts[0], b = pts[pts.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.15) pts.pop();
  }
  const out = [];
  for (const p of pts) {
    if (!out.length || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) >= 0.15) out.push(p);
  }
  return out;
}

// Minimum-area oriented bounding box for pitched/hipped roofs
function minAreaRect(ring) {
  if (ring.length < 3) return null;
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.5) continue;
    const ux = dx / L, uz = dz / L, vx = -uz, vz = ux;
    let minU = 1e9, maxU = -1e9, minV = 1e9, maxV = -1e9;
    for (const p of ring) {
      const u = p[0] * ux + p[1] * uz, v = p[0] * vx + p[1] * vz;
      if (u < minU) minU = u; if (u > maxU) maxU = u;
      if (v < minV) minV = v; if (v > maxV) maxV = v;
    }
    const w = maxU - minU, l = maxV - minV, area = w * l;
    if (!best || area < best.area) {
      const cu = (minU + maxU) / 2, cv = (minV + maxV) / 2;
      const cx = cu * ux + cv * vx, cz = cu * uz + cv * vz;
      const ang = Math.atan2(uz, ux) * 180 / Math.PI;
      best = { area, rect: [r1(cx), r1(cz), r1(w), r1(l), r1(ang)] };
    }
  }
  if (!best) return null;
  // Skip hip box if the polygon is strongly concave/L-shaped (fills < 72% of its bounding box)
  const polyA = ringArea(ring);
  if (polyA / Math.max(1, best.area) < 0.72) return null;
  return best.rect;
}

function stitchRings(wayList, waysMap, nodesMap) {
  const segs = [];
  for (const wId of wayList) {
    const w = waysMap.get(wId);
    if (!w || !w.nodes || w.nodes.length < 2) continue;
    segs.push(w.nodes.slice());
  }
  const rings = [];
  while (segs.length) {
    let cur = segs.pop();
    let changed = true;
    while (changed && cur[0] !== cur[cur.length - 1]) {
      changed = false;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const head = cur[0], tail = cur[cur.length - 1];
        if (s[0] === tail) { cur.push(...s.slice(1)); segs.splice(i, 1); changed = true; break; }
        if (s[s.length - 1] === tail) { cur.push(...s.slice(0, -1).reverse()); segs.splice(i, 1); changed = true; break; }
        if (s[s.length - 1] === head) { cur = s.slice(0, -1).concat(cur); segs.splice(i, 1); changed = true; break; }
        if (s[0] === head) { cur = s.slice(1).reverse().concat(cur); segs.splice(i, 1); changed = true; break; }
      }
    }
    const pts = dedupeRing(cur.map(id => nodesMap.get(id)).filter(Boolean).map(n => toXZ(n.lat, n.lon)));
    if (pts.length >= 3 && ringArea(pts) >= 4) rings.push(pts);
  }
  return rings;
}

function parseNum(s) {
  if (s == null) return null;
  const m = String(s).match(/[\d.]+/);
  return m ? parseFloat(m[0]) : null;
}

function estimateHeight(tags) {
  const h = parseNum(tags.height);
  if (h && h > 1.5 && h < 200) return r1(h);
  const lv = parseNum(tags['building:levels']);
  if (lv && lv >= 1 && lv < 60) return r1(lv * 3.8 + 1.4);
  const b = (tags.building || '').toLowerCase();
  if (b === 'shed' || b === 'garage' || b === 'kiosk' || b === 'roof') return 3.6;
  if (b === 'house' || b === 'detached') return 8.2;
  if (b === 'dormitory' || b === 'apartments' || b === 'residential') return 14.5;
  if (b === 'university' || b === 'college') return 13.5;
  return 11.5;
}

function materialOf(tags, name) {
  const m = (tags['building:material'] || '').toLowerCase();
  const n = (name || '').toLowerCase();
  if (/brick/.test(m)) return 'brick';
  if (/stone|granite|limestone/.test(m)) return 'granite';
  if (/concrete/.test(m)) return 'concrete';
  if (/glass/.test(m)) return 'glass';
  if (/wood|timber|shingle/.test(m)) return 'wood';
  if (/south hall|durant|wheeler|kroeber|giannini|wellman|mulford|hilgard|california hall|hearst gym|minor hall|stephens/.test(n)) {
    if (/south hall/.test(n)) return 'brick';
    if (/california hall|wheeler|durant|doe|hearst memorial mining|haviland|hilgard|giannini|wellman/.test(n)) return 'granite';
    return 'stucco';
  }
  if (/faculty club|senior hall|north gate hall|anthony hall/.test(n)) return 'wood';
  if (/evans|wurster|social sciences|etcheverry|soda|cory|moffitt|davis hall|bampfa|pacific film/.test(n)) return 'concrete';
  if (/stanley|sutardja|gateway|li ka shing|chou|mlk|martin luther king|chavez/.test(n)) return 'glass';
  return null;
}

// Buildings on UC Berkeley campus that genuinely have pitched / hipped terracotta or slate roofs
const HIP_NAMES = /wheeler|doe memorial|sproul hall|dwinelle|california hall|durant hall|hearst memorial mining|hilgard|giannini|wellman|haviland|stephens|philosophy|faculty club|senior hall|north gate hall|anthony hall|old art gallery|south hall|university house|morgan hall|morrison|hertz|foothill|girton|alumni house/i;

function shouldHaveHip(tags, name) {
  const rs = (tags['roof:shape'] || '').toLowerCase();
  if (rs === 'flat') return false;
  if (rs === 'hipped' || rs === 'gabled' || rs === 'pyramidal') return true;
  if (!name) return false;
  return HIP_NAMES.test(name);
}

async function fetchOsm() {
  const q = `[out:json][timeout:60];
(
  way["building"](37.8655,-122.2670,37.8770,-122.2450);
  relation["building"](37.8655,-122.2670,37.8770,-122.2450);
  way["building:part"](37.8655,-122.2670,37.8770,-122.2450);
  relation["building:part"](37.8655,-122.2670,37.8770,-122.2450);
  way["highway"](37.8655,-122.2670,37.8770,-122.2450);
  way["natural"](37.8655,-122.2670,37.8770,-122.2450);
  node["natural"="tree"](37.8655,-122.2670,37.8770,-122.2450);
  way["landuse"](37.8655,-122.2670,37.8770,-122.2450);
  way["leisure"](37.8655,-122.2670,37.8770,-122.2450);
  relation["leisure"](37.8655,-122.2670,37.8770,-122.2450);
  way["waterway"](37.8655,-122.2670,37.8770,-122.2450);
  way["area:highway"](37.8655,-122.2670,37.8770,-122.2450);
  node["historic"](37.8655,-122.2670,37.8770,-122.2450);
  way["historic"](37.8655,-122.2670,37.8770,-122.2450);
  node["tourism"](37.8655,-122.2670,37.8770,-122.2450);
  way["man_made"](37.8655,-122.2670,37.8770,-122.2450);
  node["amenity"="fountain"](37.8655,-122.2670,37.8770,-122.2450);
  way["amenity"="fountain"](37.8655,-122.2670,37.8770,-122.2450);
);
out body;
>;
out skel qt;`;
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'User-Agent': 'BerkeleyMaps/1.0 (https://github.com/AraavNayak/BerkeleyMaps)',
      'Accept': 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'data=' + encodeURIComponent(q),
  });
  if (!r.ok) throw new Error(`Overpass ${r.status}`);
  return await r.json();
}

async function main() {
  const args = process.argv.slice(2);
  let osm;
  if (args.includes('--fetch')) {
    console.log('Fetching OSM data from Overpass...');
    osm = await fetchOsm();
  } else {
    const p = args[0] || '/Users/AraavNayak/.gemini/antigravity/brain/6b46472a-3cce-48c4-8c6e-00a8d4412812/scratch/ucb-osm.json';
    if (!existsSync(p)) throw new Error(`Missing OSM JSON at ${p}; pass --fetch or path`);
    osm = JSON.parse(readFileSync(p, 'utf8'));
  }

  // Load existing cal-data.js to preserve route + special landmark geometry (gateway tiers, uab inset, doe col, campanile rect)
  const oldSrc = readFileSync(join(ROOT, 'data/cal-data.js'), 'utf8');
  const OLD = JSON.parse(oldSrc.slice(oldSrc.indexOf('{'), oldSrc.lastIndexOf('}') + 1));

  const nodes = new Map(), ways = new Map(), rels = new Map();
  const put = (map, el) => {
    const prev = map.get(el.id);
    if (!prev || (el.tags && !prev.tags)) map.set(el.id, el);
  };
  for (const el of osm.elements) {
    if (el.type === 'node') put(nodes, el);
    else if (el.type === 'way') put(ways, el);
    else if (el.type === 'relation') put(rels, el);
  }

  const getWayRing = (w) => {
    if (!w || !w.nodes || w.nodes.length < 3) return null;
    const pts = dedupeRing(w.nodes.map(id => nodes.get(id)).filter(Boolean).map(n => toXZ(n.lat, n.lon)));
    return pts.length >= 3 && ringArea(pts) >= 4 ? pts : null;
  };
  const getWayLine = (w) => {
    if (!w || !w.nodes || w.nodes.length < 2) return null;
    return w.nodes.map(id => nodes.get(id)).filter(Boolean).map(n => toXZ(n.lat, n.lon));
  };

  // ── 1. Buildings & building:parts ──
  const rawBuildings = [];
  const rawParts = [];

  const pushPolyFeature = (target, outer, holes, tags) => {
    if (!ringInBounds(outer)) return;
    const name = tags.name || null;
    const h = estimateHeight(tags);
    const lv = parseNum(tags['building:levels']);
    const minLv = parseNum(tags['building:min_level']);
    const minH = parseNum(tags.min_height) ?? (minLv ? r1(minLv * 3.8) : 0);
    const mat = materialOf(tags, name);
    const rs = (tags['roof:shape'] || '').toLowerCase() || null;
    target.push({ outer, holes, tags, name, h, lv, minH, mat, rs });
  };

  for (const w of ways.values()) {
    const t = w.tags;
    if (!t || (!t.building && !t['building:part'])) continue;
    if (t.building === 'no' || t['building:part'] === 'no') continue;
    const ring = getWayRing(w);
    if (!ring) continue;
    if (t['building:part'] && !t.building) pushPolyFeature(rawParts, ring, [], t);
    else pushPolyFeature(rawBuildings, ring, [], t);
  }

  for (const r of rels.values()) {
    const t = r.tags;
    if (!t || (!t.building && !t['building:part'])) continue;
    const outerWays = [], innerWays = [];
    for (const m of r.members || []) {
      if (m.type !== 'way') continue;
      if (m.role === 'inner') innerWays.push(m.ref);
      else outerWays.push(m.ref);
    }
    const outers = stitchRings(outerWays, ways, nodes);
    const inners = stitchRings(innerWays, ways, nodes);
    for (const out of outers) {
      const holes = inners.filter(h => {
        const c = centroid(h);
        return pip(out, c[0], c[1]);
      });
      if (t['building:part'] && !t.building) pushPolyFeature(rawParts, out, holes, t);
      else pushPolyFeature(rawBuildings, out, holes, t);
    }
  }

  // Deduplicate buildings (if a relation and way share same footprint/name, keep the relation/richer one)
  const landmarksSpecial = new Set(['Doe Memorial Library', 'The Campanile (Sather Tower)', 'Sproul Hall', 'The Gateway', 'Undergraduate Academic Building']);
  const buildings = [];
  for (const b of rawBuildings) {
    if (b.name && landmarksSpecial.has(b.name)) continue;
    // Skip underground-only buildings (like Main Stacks when level=-1 and no above-ground height)
    if (b.tags.location === 'underground' || b.tags.layer === '-1' && !b.tags['building:levels'] && !b.tags.height) continue;
    buildings.push(b);
  }

  // Attach building:parts to enclosing parent building
  const attachedParts = new Set();
  for (let pi = 0; pi < rawParts.length; pi++) {
    const p = rawParts[pi];
    if (p.tags.location === 'underground') continue;
    const [cx, cz] = centroid(p.outer);
    const parent = buildings.find(b => pip(b.outer, cx, cz));
    if (parent) {
      if (!parent.parts) parent.parts = [];
      parent.parts.push({
        o: flatten(p.outer),
        ...(p.holes.length ? { x: p.holes.map(flatten) } : {}),
        h: p.h,
        ...(p.minH ? { mh: p.minH } : {}),
        ...(p.lv ? { lv: p.lv } : {}),
        ...(p.rs ? { rs: p.rs } : {}),
        ...(p.mat ? { mat: p.mat } : {}),
      });
      attachedParts.add(pi);
    }
  }
  // Standalone building:parts (e.g., Memorial Stadium Press Box, Fred Turner Building)
  for (let pi = 0; pi < rawParts.length; pi++) {
    if (attachedParts.has(pi)) continue;
    const p = rawParts[pi];
    if (p.tags.location === 'underground' || !p.name) continue;
    if (landmarksSpecial.has(p.name)) continue;
    buildings.push(p);
  }

  // Format D.b
  const outB = buildings.map(b => {
    const o = { h: b.h, o: flatten(b.outer) };
    if (b.holes.length) o.x = b.holes.map(flatten);
    if (b.lv) o.lv = b.lv;
    if (b.mat) o.mat = b.mat;
    if (b.rs) o.rs = b.rs;
    if (shouldHaveHip(b.tags, b.name)) {
      const hip = minAreaRect(b.outer);
      if (hip) o.hip = hip;
    }
    if (b.parts && b.parts.length >= 2) o.parts = b.parts;
    if (b.name) o.n = b.name;
    return o;
  });

  // Update D.m from OSM where appropriate, keeping special geometry (col, rect, tiers, inset)
  const outM = JSON.parse(JSON.stringify(OLD.m));
  for (const b of rawBuildings) {
    if (!b.name) continue;
    if (b.name === 'Sproul Hall' && outM.sproul) {
      outM.sproul.o = flatten(b.outer);
      outM.sproul.h = b.h;
    } else if (b.name === 'Doe Memorial Library' && outM.doe) {
      outM.doe.o = flatten(b.outer);
      if (b.holes.length) outM.doe.x = b.holes.map(flatten);
      outM.doe.h = b.h;
    } else if (b.name === 'The Campanile (Sather Tower)' && outM.campanile) {
      outM.campanile.o = flatten(b.outer);
      outM.campanile.h = 93.6;
    }
  }

  // ── 2. Landuse / Grounds / Plazas / Water / Pitches ──
  const lawn = [], wood = [], park = [], paved = [], pavedSurf = [], pitches = [];
  const water = [];

  const handleArea = (pts, t) => {
    if (!ringInBounds(pts)) return;
    if (t.leisure === 'swimming_pool') {
      water.push(flatten(pts));
      pitches.push({ o: flatten(pts), k: 'pool', n: t.name || 'Pool' });
      return;
    }
    if (t.leisure === 'pitch') {
      const sp = (t.sport || '').toLowerCase();
      const k = /baseball|softball/.test(sp) ? 'baseball' : /tennis/.test(sp) ? 'tennis' : /basketball/.test(sp) ? 'court' : 'turf';
      pitches.push({ o: flatten(pts), k, n: t.name || 'Field' });
      return;
    }
    if (t.leisure === 'track') {
      pitches.push({ o: flatten(pts), k: 'track', n: t.name || 'Track' });
      return;
    }
    if (t.natural === 'water' || t.waterway === 'pond') {
      water.push(flatten(pts));
      return;
    }
    if (t.natural === 'wood' || t.landuse === 'forest') {
      wood.push(flatten(pts));
      return;
    }
    if (t.landuse === 'grass' || t.natural === 'grassland' || t.leisure === 'garden') {
      lawn.push(flatten(pts));
      return;
    }
    if (t.leisure === 'park' || t.natural === 'scrub' || t.natural === 'shrubbery') {
      park.push(flatten(pts));
      return;
    }
    if ((t.highway === 'pedestrian' && t.area === 'yes') || t.place === 'square' || t['area:highway'] || t.man_made === 'courtyard') {
      const sf = (t.surface || '').toLowerCase();
      const nm = (t.name || '').toLowerCase();
      let surf = 'concrete';
      if (/brick|paving_stones|cobblestone/.test(sf) || /sproul|wurster courtyard/.test(nm)) surf = 'brick';
      else if (/asphalt/.test(sf)) surf = 'asphalt';
      paved.push(flatten(pts));
      pavedSurf.push(surf);
    }
  };

  for (const w of ways.values()) {
    const t = w.tags;
    if (!t || t.building || t['building:part']) continue;
    const pts = getWayRing(w);
    if (!pts) continue;
    handleArea(pts, t);
  }
  for (const r of rels.values()) {
    const t = r.tags;
    if (!t || t.building || t['building:part']) continue;
    if (!t.leisure && !t.landuse && !t.natural) continue;
    if (t.leisure === 'nature_reserve') continue;
    const outerWays = (r.members || []).filter(m => m.type === 'way' && m.role !== 'inner').map(m => m.ref);
    for (const out of stitchRings(outerWays, ways, nodes)) handleArea(out, t);
  }

  // Open-air Strawberry Creek streams (skip underground culverts!)
  for (const w of ways.values()) {
    const t = w.tags;
    if (!t || t.waterway !== 'stream') continue;
    if (t.tunnel === 'yes' || t.tunnel === 'culvert' || t.layer === '-1') continue;
    const pts = getWayLine(w);
    if (!pts || !ringInBounds(pts)) continue;
    water.push(['l', 3.4, ...flatten(pts)]);
  }

  // ── 3. Roads, Footpaths, Steps, Bridges ──
  const lines = [], lineSurf = [], bridges = [];
  const HW_SKIP = new Set(['construction', 'proposed', 'elevator']);
  for (const w of ways.values()) {
    const t = w.tags;
    if (!t || !t.highway || t.area === 'yes' || HW_SKIP.has(t.highway)) continue;
    if (t.tunnel === 'yes' && t.layer === '-1') continue;
    const pts = getWayLine(w);
    if (!pts || !ringInBounds(pts)) continue;
    const hw = t.highway;
    const sf = (t.surface || '').toLowerCase();
    const nm = (t.name || '').toLowerCase();
    let kind = 0, width = 2.6, surf = 'concrete';
    if (hw === 'primary' || hw === 'secondary') { kind = 2; width = 12.5; surf = 'asphalt'; }
    else if (hw === 'tertiary') { kind = 2; width = 10.5; surf = 'asphalt'; }
    else if (hw === 'residential' || hw === 'unclassified') { kind = 2; width = 8.5; surf = 'asphalt'; }
    else if (hw === 'service') { kind = 1; width = 4.8; surf = /concrete/.test(sf) ? 'concrete' : 'asphalt'; }
    else if (hw === 'pedestrian') {
      kind = 0; width = 7.5;
      surf = (/brick|paving_stones/.test(sf) || /sproul|sather/.test(nm)) ? 'brick' : 'concrete';
    }
    else if (hw === 'cycleway') { kind = 0; width = 3.2; surf = 'asphalt'; }
    else if (hw === 'steps') { kind = 0; width = 3.0; surf = 'steps'; }
    else if (hw === 'footway' || hw === 'path' || hw === 'track') {
      kind = 0;
      width = t.bridge === 'yes' ? 5.2 : (hw === 'path' || hw === 'track' ? 2.2 : 3.0);
      surf = /brick|paving_stones/.test(sf) ? 'brick' : /dirt|gravel|compacted/.test(sf) ? 'dirt' : 'concrete';
    } else continue;

    const flat = flatten(pts);
    lines.push([width, kind, ...flat]);
    lineSurf.push(t.bridge === 'yes' ? 'bridge' : surf);
    if (t.bridge === 'yes') bridges.push({ pts: flat, w: width, s: surf });
  }

  // ── 4. Trees, Lamps, Fountains, Stadiums, Gate, Big C ──
  const trees = [];
  for (const el of osm.elements) {
    if (el.type !== 'node' || !el.tags || el.tags.natural !== 'tree') continue;
    const [x, z] = toXZ(el.lat, el.lon);
    if (!inBounds(x, z, 20)) continue;
    const sp = `${el.tags.species || ''} ${el.tags.genus || ''} ${el.tags.leaf_type || ''}`.toLowerCase();
    let ty = 'o';
    if (/sequoia|redwood|conifer|needle|pine/.test(sp)) ty = 'r';
    else if (/eucalyptus/.test(sp)) ty = 'e';
    else if (/platanus|ginkgo|liquidambar|acer|maple|sycamore/.test(sp)) ty = 'p';
    trees.push([x, z, ty]);
  }

  const lamps = [];
  for (const el of osm.elements) {
    if (el.type !== 'node' || !el.tags || el.tags.highway !== 'street_lamp') continue;
    const [x, z] = toXZ(el.lat, el.lon);
    if (inBounds(x, z, 10)) lamps.push([x, z]);
  }
  // Keep existing campus lamps if OSM has few
  if (lamps.length < 30 && OLD.lamps) {
    for (const l of OLD.lamps) lamps.push(l);
  }

  const fountains = [];
  for (const el of osm.elements) {
    if (!el.tags || el.tags.amenity !== 'fountain') continue;
    let c = null;
    if (el.type === 'node') c = toXZ(el.lat, el.lon);
    else if (el.type === 'way') {
      const pts = getWayRing(el);
      if (pts) c = centroid(pts);
    }
    if (c && inBounds(c[0], c[1], 10)) {
      fountains.push({ c: [r1(c[0]), r1(c[1])], n: el.tags.name || 'Fountain' });
    }
  }

  // Stadiums (California Memorial Stadium & Edwards Stadium)
  const stadium = [];
  for (const w of ways.values()) {
    if (w.tags?.leisure === 'stadium') {
      const pts = getWayRing(w);
      if (pts && ringInBounds(pts)) stadium.push({ o: flatten(pts), n: w.tags.name || 'Stadium' });
    }
  }

  // Sather Gate & Big C from OSM
  let gate = OLD.gate, bigc = OLD.bigc;
  for (const el of osm.elements) {
    if (el.type === 'node' && el.tags?.name === 'Sather Gate') gate = toXZ(el.lat, el.lon);
    if (el.type === 'node' && el.tags?.name === 'The Big C') bigc = toXZ(el.lat, el.lon);
  }

  const outData = {
    route: OLD.route,
    b: outB,
    m: outM,
    lawn,
    wood,
    paved,
    pavedSurf,
    park,
    water,
    lines,
    lineSurf,
    bridges,
    pitches,
    fountains,
    trees,
    lamps,
    bigc,
    stadium: stadium.map(s => s.o),
    stadiumNames: stadium.map(s => s.n),
    gate,
  };

  const outJs = `// UC Berkeley campus (OpenStreetMap data, local metres: x = east, z = south)\nconst CAL_DATA = ${JSON.stringify(outData)};\n`;
  writeFileSync(join(ROOT, 'data/cal-data.js'), outJs);
  console.log(`Wrote data/cal-data.js (${(outJs.length / 1024).toFixed(0)} KB):`);
  console.log(`  buildings=${outB.length} (with parts=${outB.filter(b => b.parts).length}), paved=${paved.length}, lawn=${lawn.length}, wood=${wood.length}, park=${park.length}`);
  console.log(`  water=${water.length}, lines=${lines.length}, bridges=${bridges.length}, pitches=${pitches.length}, fountains=${fountains.length}, trees=${trees.length}, stadiums=${stadium.length}`);
}

main().catch(e => { console.error(e); process.exit(1); });
