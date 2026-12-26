import type {
  CrashInputState,
  CutLine,
  DamageZone,
  ExtricationManeuver,
  ExtricationPlan,
  HazardPolygon,
  Orientation,
  ShutoffPoint,
  VehicleProfile,
} from '../types/schema';
import { evaluateFireProtocol } from './fireProtocol';
import {
  createRectPolygon,
  findCutHazardIntersections,
  segmentIntersectsPolygon,
} from './geometry';

export const MANDATORY_SAFETY_LOCKS: readonly string[] = [
  'PEEL & PEEK BEFORE EVERY CUT: Strip interior trim first',
  '5-10-20 AIRBAG STANDOFF: Assume undeployed inflators are live',
  'HV/CNG RESIDUAL RISK: Officer-in-Charge makes final call',
];

const RETROFIT_BOOT_ID = 'retrofit-cng-boot';
const RETROFIT_TUNNEL_ID = 'retrofit-cng-tunnel';
const RETROFIT_FIREWALL_ID = 'retrofit-cng-firewall';

/**
 * Generates 3 conservative red hazard polygons for unverified aftermarket CNG retrofits:
 *  - Boot cylinder envelope: x 730..910, y 120..380
 *  - Underbody CNG fuel tunnel: x 240..760, y 225..275
 *  - Firewall / engine-bay routing: x 160..260, y 140..360
 */
export function buildRetrofitCngHazards(): HazardPolygon[] {
  return [
    {
      id: RETROFIT_BOOT_ID,
      type: 'cng_tank',
      label: 'UNVERIFIED RETROFIT CNG BOOT — DO NOT CUT',
      points: createRectPolygon(730, 120, 910, 380),
      isoColor: '#FF0000',
      blockedZones: ['rear'],
    },
    {
      id: RETROFIT_TUNNEL_ID,
      type: 'cng_line',
      label: 'UNVERIFIED RETROFIT UNDERBODY LINE — DO NOT CUT',
      points: createRectPolygon(240, 225, 760, 275),
      isoColor: '#FF0000',
    },
    {
      id: RETROFIT_FIREWALL_ID,
      type: 'cng_line',
      label: 'UNVERIFIED RETROFIT FIREWALL — DO NOT CUT',
      points: createRectPolygon(160, 140, 260, 360),
      isoColor: '#FF0000',
      blockedZones: ['front'],
    },
  ];
}

/**
 * Returns the vehicle zone physically pinned to the road surface for a given orientation.
 */
export function getGroundPinnedZone(orientation: Orientation): DamageZone | null {
  switch (orientation) {
    case 'side_left':
      return 'left';
    case 'side_right':
      return 'right';
    case 'inverted':
      return 'roof';
    case 'upright':
      return null;
  }
}

/**
 * True if a vehicle access zone is unreachable due to crush damage or ground-pinning.
 */
export function isZoneBlocked(
  zone: DamageZone,
  damagedZones: ReadonlySet<DamageZone>,
  orientation: Orientation,
): boolean {
  if (damagedZones.has(zone)) return true;
  const pinned = getGroundPinnedZone(orientation);
  return pinned !== null && zone === pinned;
}

interface ShutoffResolution {
  activeShutoff: ShutoffPoint | null;
  shutoffBlockedWarning: string | null;
  allBlocked: boolean;
}

function resolveShutoff(
  shutoffs: ShutoffPoint[],
  damagedZones: ReadonlySet<DamageZone>,
  orientation: Orientation,
): ShutoffResolution {
  if (shutoffs.length === 0) {
    return {
      activeShutoff: null,
      shutoffBlockedWarning:
        'ALL shutoffs unavailable — treat vehicle as LIVE (HV / pressurized CNG).',
      allBlocked: true,
    };
  }

  const sorted = [...shutoffs].sort((a, b) => a.priority - b.priority);
  const pinned = getGroundPinnedZone(orientation);

  const reasonFor = (s: ShutoffPoint): string | null => {
    if (damagedZones.has(s.accessZone)) return `${s.accessZone} crushed`;
    if (pinned !== null && s.accessZone === pinned) return `${s.accessZone} pinned (${orientation})`;
    return null;
  };

  const primary = sorted[0];
  const primaryBlockedReason = reasonFor(primary);
  const reachable = sorted.find((s) => reasonFor(s) === null) ?? null;

  if (!reachable) {
    return {
      activeShutoff: null,
      shutoffBlockedWarning:
        'ALL shutoffs blocked by crash damage/orientation — treat vehicle as LIVE.',
      allBlocked: true,
    };
  }

  if (primaryBlockedReason !== null && reachable.id !== primary.id) {
    return {
      activeShutoff: reachable,
      shutoffBlockedWarning: `Primary shutoff blocked (${primaryBlockedReason}) — promoted Backup Priority ${reachable.priority}: ${reachable.label}.`,
      allBlocked: false,
    };
  }

  return {
    activeShutoff: reachable,
    shutoffBlockedWarning: null,
    allBlocked: false,
  };
}

interface ScoredCandidate {
  maneuver: ExtricationManeuver;
  orderedCuts: CutLine[];
  boronCuts: CutLine[];
  score: number;
  index: number;
}

function isBoronCut(cut: CutLine, boronHazards: HazardPolygon[]): boolean {
  if (cut.steelGrade === 'boron') return true;
  for (const h of boronHazards) {
    if (segmentIntersectsPolygon(cut.start, cut.end, h.points, 0)) {
      return true;
    }
  }
  return false;
}

/**
 * Builds a concise <25-word radio script while GUARANTEEING the mandatory safety
 * suffix (Boron warning + "Peel and peek") is NEVER truncated off the end.
 */
function capWithGuaranteedSuffix(
  body: string,
  suffix: string,
  maxWords = 24,
): string {
  const suffixWords = suffix.trim().split(/\s+/).filter(Boolean);
  const bodyWords = body.trim().split(/\s+/).filter(Boolean);
  const bodyBudget = Math.max(0, maxWords - suffixWords.length);
  const trimmedBody =
    bodyWords.length <= bodyBudget
      ? bodyWords
      : bodyWords.slice(0, bodyBudget);
  return [...trimmedBody, ...suffixWords].join(' ');
}

function capWords(text: string, maxWords = 24): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return `${words.slice(0, maxWords).join(' ')}.`;
}

function buildSpokenScript(
  activeShutoff: ShutoffPoint | null,
  shutoffBlockedWarning: string | null,
  selectedManeuver: ExtricationManeuver | null,
  boronToolWarning: string | null,
  fireProtocol: ReturnType<typeof evaluateFireProtocol>,
): { en: string; hi: string; ml: string } {
  if (fireProtocol.active) {
    return {
      en: capWords(fireProtocol.spokenAlert.en),
      hi: capWords(fireProtocol.spokenAlert.hi),
      ml: capWords(fireProtocol.spokenAlert.ml),
    };
  }

  const shutoffEn = activeShutoff
    ? shutoffBlockedWarning
      ? `Backup shutoff: ${activeShutoff.actionShort}.`
      : `Shutoff: ${activeShutoff.actionShort}.`
    : 'Shutoffs blocked, treat live.';

  const shutoffHi = activeShutoff
    ? shutoffBlockedWarning
      ? `बैकअप शटऑफ: ${activeShutoff.label}।`
      : `शटऑफ: ${activeShutoff.label}।`
    : 'शटऑफ बंद, वाहन लाइव मानें।';

  const shutoffMl = activeShutoff
    ? shutoffBlockedWarning
      ? `ബാക്കപ്പ് ഷട്ട്ഓഫ്: ${activeShutoff.label}.`
      : `ഷട്ട്ഓഫ്: ${activeShutoff.label}.`
    : 'ഷട്ട്ഓഫ് തടസ്സപ്പെട്ടു, വാഹനം ലൈവ്.';

  const maneuverEn = selectedManeuver
    ? selectedManeuver.spokenSummary.en
    : 'No safe cut. Manual peel and spread only.';

  const maneuverHi = selectedManeuver
    ? selectedManeuver.spokenSummary.hi
    : 'कोई सुरक्षित कट नहीं। केवल मैनुअल स्प्रेडर उपयोग करें।';

  const maneuverMl = selectedManeuver
    ? selectedManeuver.spokenSummary.ml
    : 'സുരക്ഷിത കട്ട് ഇല്ല. മാനുവൽ സ്പ്രെഡർ മാത്രം.';

  const suffixEn = boronToolWarning
    ? 'Boron steel, heavy cutter. Peel and peek.'
    : 'Peel and peek.';
  const suffixHi = boronToolWarning
    ? 'बोरॉन स्टील, भारी कटर। पहले ट्रिम जांचें।'
    : 'पहले ट्रिम जांचें।';
  const suffixMl = boronToolWarning
    ? 'ബോറോൺ സ്റ്റീൽ, ഹെവി കട്ടർ. മുമ്പ് ട്രിം പരിശോധിക്കുക.'
    : 'മുമ്പ് ട്രിം പരിശോധിക്കുക.';

  return {
    en: capWithGuaranteedSuffix(`${shutoffEn} ${maneuverEn}`, suffixEn),
    hi: capWithGuaranteedSuffix(`${shutoffHi} ${maneuverHi}`, suffixHi),
    ml: capWithGuaranteedSuffix(`${shutoffMl} ${maneuverMl}`, suffixMl),
  };
}

/**
 * Deterministic constraint-based extrication solver.
 * Guarantees 0% lethal hazard-intersection cuts (with 8px shear clearance buffer)
 * across all damage zones, orientations, tool classes, and retrofit CNG toggles.
 */
export function solveExtricationPlan(
  vehicle: VehicleProfile,
  input: CrashInputState,
): ExtricationPlan {
  const damagedSet = new Set<DamageZone>(input.damagedZones);
  let isConservativeFallback = vehicle.fuelType === 'RETROFIT_FALLBACK';

  // 1. Assemble effective hazard polygons (injecting conservative retrofit zones without duplicating)
  const effectiveHazards: HazardPolygon[] = [...vehicle.hazards];
  if (input.localCngRetrofitToggle || vehicle.fuelType === 'RETROFIT_FALLBACK') {
    isConservativeFallback = true;
    const existingIds = new Set(effectiveHazards.map((h) => h.id));
    const aliasMap: Record<string, string[]> = {
      [RETROFIT_BOOT_ID]: [RETROFIT_BOOT_ID, 'retro-boot'],
      [RETROFIT_TUNNEL_ID]: [RETROFIT_TUNNEL_ID, 'retro-tunnel'],
      [RETROFIT_FIREWALL_ID]: [RETROFIT_FIREWALL_ID, 'retro-firewall'],
    };
    for (const retro of buildRetrofitCngHazards()) {
      const aliases = aliasMap[retro.id] ?? [retro.id];
      if (!aliases.some((id) => existingIds.has(id))) {
        effectiveHazards.push(retro);
      }
    }
  }

  // 2. Evaluate Opposite-Water Fire / Leak Protocol
  const fireProtocol = evaluateFireProtocol(vehicle, input);

  // 3. Priority Shutoff Promotion
  const shutoffResult = resolveShutoff(
    vehicle.shutoffs,
    damagedSet,
    input.orientation,
  );
  if (shutoffResult.allBlocked) {
    isConservativeFallback = true;
  }

  // 4. Hard-Reject Unsafe Maneuvers & Score Safe Candidates
  const cutLineMap = new Map<string, CutLine>(
    vehicle.cutLines.map((c) => [c.id, c]),
  );
  const boronHazards = effectiveHazards.filter((h) => h.type === 'boron_steel');

  const candidates: ScoredCandidate[] = [];

  for (let index = 0; index < vehicle.maneuvers.length; index++) {
    const maneuver = vehicle.maneuvers[index];

    if (maneuver.blockedOnOrientations.includes(input.orientation)) {
      continue;
    }

    if (
      maneuver.requiredZonesClear.some((z) =>
        isZoneBlocked(z, damagedSet, input.orientation),
      )
    ) {
      continue;
    }

    const orderedCuts: CutLine[] = [];
    let invalidCut = false;
    for (const cutId of maneuver.cutSequence) {
      const cut = cutLineMap.get(cutId);
      if (!cut || isZoneBlocked(cut.accessZone, damagedSet, input.orientation)) {
        invalidCut = true;
        break;
      }
      if (findCutHazardIntersections(cut, effectiveHazards).length > 0) {
        invalidCut = true;
        break;
      }
      orderedCuts.push(cut);
    }

    if (invalidCut || orderedCuts.length === 0) {
      continue;
    }

    const boronCuts = orderedCuts.filter((cut) => isBoronCut(cut, boronHazards));

    let score = 0;
    if (maneuver.targetSeats.includes(input.trappedSeat)) {
      score += 100;
    }
    score -= orderedCuts.length * 5;
    if (input.toolClass === 'basic_cutter' && boronCuts.length > 0) {
      score -= 30 * boronCuts.length;
    }

    candidates.push({
      maneuver,
      orderedCuts,
      boronCuts,
      score,
      index,
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.orderedCuts.length !== b.orderedCuts.length) {
      return a.orderedCuts.length - b.orderedCuts.length;
    }
    return a.index - b.index;
  });

  const best = candidates[0] ?? null;

  let selectedManeuver: ExtricationManeuver | null = null;
  let orderedCuts: CutLine[] = [];
  let boronToolWarning: string | null = null;

  // Safety interlock: NEVER recommend hydraulic cutting during an active fire or gas leak
  if (fireProtocol.active) {
    selectedManeuver = null;
    orderedCuts = [];
    isConservativeFallback = true;
  } else if (best) {
    selectedManeuver = best.maneuver;
    orderedCuts = best.orderedCuts;
    if (input.toolClass === 'basic_cutter' && best.boronCuts.length > 0) {
      const pillarList = best.boronCuts.map((c) => c.pillarName).join(', ');
      boronToolWarning = `BORON STEEL DETECTED (${pillarList}) — Basic cutter may fail; use heavy hydraulic spreader/ram or alternate relief cut.`;
    }
  } else {
    isConservativeFallback = true;
  }

  // 5. Mandatory Safety Locks (always starting with PEEL & PEEK)
  const safetyLocks: string[] = [...MANDATORY_SAFETY_LOCKS];
  if (fireProtocol.active) {
    safetyLocks.push(
      `ACTIVE FIRE / LEAK LOCK: ALL HYDRAULIC CUTS SUSPENDED — ${fireProtocol.headline}`,
    );
  }
  if (shutoffResult.activeShutoff && shutoffResult.activeShutoff.waitSeconds > 0) {
    safetyLocks.push(
      `CAPACITOR WAIT: Allow ${shutoffResult.activeShutoff.waitSeconds}s post-disconnect bleed-down before working near SRS/HV`,
    );
  }
  if (input.orientation !== 'upright') {
    safetyLocks.push(
      `STABILIZATION LOCK (${input.orientation.toUpperCase()}): Chock, crib, and tension-strut before cutting`,
    );
  }
  if (
    selectedManeuver &&
    !selectedManeuver.targetSeats.includes(input.trappedSeat)
  ) {
    safetyLocks.push(
      `ALTERNATE ACCESS: Direct access to ${input.trappedSeat.replace('_', ' ').toUpperCase()} blocked — using ${selectedManeuver.name}`,
    );
  }
  if (!fireProtocol.active && !selectedManeuver) {
    safetyLocks.push(
      'EXTREME CRUSH: NO SAFE HYDRAULIC CUT — USE SPREADER / MANUAL PEEL ONLY',
    );
  }

  // 6. Concise <25-word multilingual walkie-talkie script
  const spokenScript = buildSpokenScript(
    shutoffResult.activeShutoff,
    shutoffResult.shutoffBlockedWarning,
    selectedManeuver,
    boronToolWarning,
    fireProtocol,
  );

  return {
    vehicle,
    effectiveHazards,
    activeShutoff: shutoffResult.activeShutoff,
    shutoffBlockedWarning: shutoffResult.shutoffBlockedWarning,
    selectedManeuver,
    orderedCuts,
    boronToolWarning,
    safetyLocks,
    fireProtocol,
    spokenScript,
    isConservativeFallback,
  };
}
