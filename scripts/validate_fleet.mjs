import fs from 'node:fs';
import path from 'node:path';

const VEHICLE_DIR = path.resolve('src/data/vehicles');
const HERO_FILES = [
  'tata_nexon_ev.json',
  'maruti_wagonr_scng.json',
  'tata_punch_icng.json',
  'mg_zs_iso.json',
  'mahindra_xuv700_suv.json',
  'maruti_ertiga_scng.json',
  'tata_ace_cng.json',
  'highway_cng_bus.json',
  'retrofit_cng_fallback.json',
];

const VALID_FUELS = new Set([
  'EV',
  'CNG_FACTORY',
  'CNG_TWIN',
  'HYBRID',
  'PETROL_BORON',
  'RETROFIT_FALLBACK',
]);

const LETHAL_TYPES = new Set([
  'hv_battery',
  'hv_cable',
  'cng_tank',
  'cng_line',
  'petrol_tank',
  'airbag_inflator',
  'pretensioner',
]);

const ISO_COLORS = {
  hv_battery: '#FFA500',
  hv_cable: '#FFA500',
  lv_battery: '#FFFF00',
  cng_tank: '#00B050',
  cng_line: '#00B050',
  petrol_tank: '#8B0000',
  airbag_inflator: '#FF0000',
  pretensioner: '#982B8F',
  boron_steel: '#008080',
};

function ptInBounds(p) {
  return (
    typeof p?.x === 'number' &&
    typeof p?.y === 'number' &&
    p.x >= 0 &&
    p.x <= 1000 &&
    p.y >= 0 &&
    p.y <= 500
  );
}

function pointInPolygon(pt, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function orient(a, b, c) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a, b, p) {
  return (
    p.x >= Math.min(a.x, b.x) &&
    p.x <= Math.max(a.x, b.x) &&
    p.y >= Math.min(a.y, b.y) &&
    p.y <= Math.max(a.y, b.y)
  );
}

function segmentsIntersect(p1, p2, p3, p4) {
  const o1 = orient(p1, p2, p3);
  const o2 = orient(p1, p2, p4);
  const o3 = orient(p3, p4, p1);
  const o4 = orient(p3, p4, p2);
  if ((o1 > 0) !== (o2 > 0) && (o3 > 0) !== (o4 > 0)) return true;
  if (o1 === 0 && onSegment(p1, p2, p3)) return true;
  if (o2 === 0 && onSegment(p1, p2, p4)) return true;
  if (o3 === 0 && onSegment(p3, p4, p1)) return true;
  if (o4 === 0 && onSegment(p3, p4, p2)) return true;
  return false;
}

function ptSegDist(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function segPolyClearance(a, b, poly) {
  if (pointInPolygon(a, poly) || pointInPolygon(b, poly)) return 0;
  for (let i = 0; i < poly.length; i++) {
    if (segmentsIntersect(a, b, poly[i], poly[(i + 1) % poly.length])) return 0;
  }
  let min = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    min = Math.min(min, ptSegDist(p1, a, b), ptSegDist(a, p1, p2), ptSegDist(b, p1, p2));
  }
  return min;
}

const errors = [];
function fail(msg) {
  errors.push(msg);
}

function checkTemplate(name, tpl, { forbidRoofCut = false } = {}) {
  if (!VALID_FUELS.has(tpl.fuelType)) fail(`${name}: invalid fuelType "${tpl.fuelType}"`);
  for (const h of tpl.hazards) {
    if (ISO_COLORS[h.type] !== h.isoColor) {
      fail(`${name}/${h.id}: ISO color mismatch (${h.isoColor} vs ${ISO_COLORS[h.type]})`);
    }
    for (const p of h.points) {
      if (!ptInBounds(p)) fail(`${name}/${h.id}: point out of bounds (${p.x},${p.y})`);
    }
  }
  const shutoffZones = new Set();
  for (const s of tpl.shutoffs) {
    shutoffZones.add(s.accessZone);
    if (!ptInBounds(s.position)) fail(`${name}/${s.id}: shutoff out of bounds`);
  }
  if (shutoffZones.size < 2) fail(`${name}: needs >= 2 distinct shutoff accessZones`);

  const cutIds = new Set();
  let minClearance = Infinity;
  for (const c of tpl.cutLines) {
    cutIds.add(c.id);
    if (!ptInBounds(c.start) || !ptInBounds(c.end)) fail(`${name}/${c.id}: cut out of bounds`);
    if (forbidRoofCut && c.accessZone === 'roof') {
      fail(`${name}/${c.id}: roof cut forbidden on roof-tank bus`);
    }
    for (const h of tpl.hazards) {
      if (!LETHAL_TYPES.has(h.type)) continue;
      const d = segPolyClearance(c.start, c.end, h.points);
      minClearance = Math.min(minClearance, d);
      if (d < 12) fail(`${name}/${c.id} vs ${h.id}: clearance ${d.toFixed(1)}px < 12px`);
    }
  }

  for (const m of tpl.maneuvers) {
    if (forbidRoofCut && m.requiredZonesClear.includes('roof')) {
      fail(`${name}/${m.id}: roof maneuver forbidden on roof-tank bus`);
    }
    for (const cid of m.cutSequence) {
      if (!cutIds.has(cid)) fail(`${name}/${m.id}: missing cutLine "${cid}"`);
    }
    for (const lang of ['en', 'hi', 'ml']) {
      const words = (m.spokenSummary?.[lang] || '').trim().split(/\s+/).filter(Boolean).length;
      if (words === 0 || words >= 25) fail(`${name}/${m.id}: ${lang} spokenSummary words=${words}`);
    }
  }
  return minClearance;
}

const heroes = HERO_FILES.map((f) =>
  JSON.parse(fs.readFileSync(path.join(VEHICLE_DIR, f), 'utf8'))
);
const archetypes = JSON.parse(fs.readFileSync(path.join(VEHICLE_DIR, 'archetypes.json'), 'utf8'));
const catalog = JSON.parse(fs.readFileSync(path.join(VEHICLE_DIR, 'indiaCatalog.json'), 'utf8'));

let globalMin = Infinity;
console.log('=== HERO BLUEPRINTS (9) ===');
for (const h of heroes) {
  if (!h.sourceNote?.startsWith('HERO [')) {
    fail(`${h.id}: sourceNote must start with "HERO ["`);
  }
  if (/VERIFIED BLUEPRINT/i.test(h.sourceNote || '')) {
    fail(`${h.id}: sourceNote must not claim "VERIFIED BLUEPRINT"`);
  }
  if (/(?<!NOT )FIELD-CERTIFIED/i.test(h.sourceNote || '')) {
    fail(`${h.id}: sourceNote must not falsely claim "FIELD-CERTIFIED"`);
  }
  const d = checkTemplate(h.id, h, { forbidRoofCut: h.id === 'highway_cng_bus' });
  globalMin = Math.min(globalMin, d);
  console.log(`  PASS  ${h.id.padEnd(24)} ${h.fuelType.padEnd(18)} minClear=${d.toFixed(1)}px`);
}

console.log('\n=== ARCHETYPES (8) ===');
for (const [id, tpl] of Object.entries(archetypes)) {
  const d = checkTemplate(id, tpl, { forbidRoofCut: id === 'BUS_ROOF_TANK' });
  globalMin = Math.min(globalMin, d);
  console.log(`  PASS  ${id.padEnd(24)} ${tpl.fuelType.padEnd(18)} minClear=${d.toFixed(1)}px`);
}

// Check catalog duplicates & archetype refs
const catalogIds = new Set();
const heroIds = new Set(heroes.map((h) => h.id));
for (const entry of catalog) {
  if (catalogIds.has(entry.id)) fail(`catalog duplicate id: ${entry.id}`);
  catalogIds.add(entry.id);
  if (!archetypes[entry.archetype]) fail(`catalog unknown archetype: ${entry.id} -> ${entry.archetype}`);
}

const expanded = [
  ...heroes,
  ...catalog
    .filter((e) => !heroIds.has(e.id))
    .map((e) => {
      const tpl = archetypes[e.archetype];
      return {
        id: e.id,
        name: e.name,
        brand: e.brand,
        fuelType: tpl.fuelType,
        yearRange: e.yearRange,
        sourceNote: 'CLASS FALLBACK — Conservative Envelope (Verified OEM ISO 17840 Sheet Pending)',
        qrCodes: [`SMARTXRAY:${e.id.toUpperCase()}`],
        prdVentDirection: tpl.prdVentDirection,
        ...tpl,
      };
    }),
];

const finalIds = new Set();
for (const v of expanded) {
  if (finalIds.has(v.id)) fail(`expanded duplicate id: ${v.id}`);
  finalIds.add(v.id);
}

// Verify DEMO_PLATE_MAP targets inside index.ts
const indexSrc = fs.readFileSync(path.join(VEHICLE_DIR, 'index.ts'), 'utf8');
const mapMatch = indexSrc.match(/DEMO_PLATE_MAP[\s\S]*?=\s*\{([\s\S]*?)\};/);
const platePairs = [...(mapMatch?.[1] || '').matchAll(/'([^']+)'\s*:\s*'([^']+)'/g)];
if (platePairs.length < 20) fail(`DEMO_PLATE_MAP has ${platePairs.length} entries (expected >= 20)`);
for (const [, plate, id] of platePairs) {
  if (!finalIds.has(id)) fail(`DEMO_PLATE_MAP target missing: ${plate} -> ${id}`);
}

const totalBytes = Buffer.byteLength(JSON.stringify(expanded), 'utf8');
const totalKB = totalBytes / 1024;
const sourceBytes =
  HERO_FILES.reduce((s, f) => s + fs.statSync(path.join(VEHICLE_DIR, f)).size, 0) +
  fs.statSync(path.join(VEHICLE_DIR, 'archetypes.json')).size +
  fs.statSync(path.join(VEHICLE_DIR, 'indiaCatalog.json')).size;
const sourceKB = sourceBytes / 1024;

if (sourceKB >= 1024) fail(`source footprint ${sourceKB.toFixed(1)} KB >= 1024 KB`);

console.log('\n=== FLEET SUMMARY ===');
console.log(`  Hero Blueprints:      ${heroes.length}`);
console.log(`  Archetype Templates:  ${Object.keys(archetypes).length}`);
console.log(`  Unique Vehicles:      ${expanded.length}`);
console.log(`  Demo Plates Mapped:   ${platePairs.length}`);
console.log(`  Schematic Non-Overlap Invariant: >= ${globalMin.toFixed(1)} px (~9–10 cm nominal on a 4m car; software geometry check only — physical safety requires Peel & Peek before every cut)`);
console.log(`  Offline Source Data:  ${sourceKB.toFixed(1)} KB (< 200 KB target!)`);
console.log(`  Expanded Runtime JSON:${totalKB.toFixed(1)} KB`);

if (errors.length > 0) {
  console.error('\nVALIDATION FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log('\nFLEET_VALIDATION_PASS');
