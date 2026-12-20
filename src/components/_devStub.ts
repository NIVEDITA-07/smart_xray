import type {
  CrashInputState,
  ExtricationPlan,
  FireProtocolOutput,
  HazardPolygon,
  VehicleProfile,
} from '../types/schema';

export const STUB_PLATE_MAP: Record<string, string> = {
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
};

export const STUB_VEHICLES: VehicleProfile[] = [
  {
    id: 'tata_nexon_ev',
    name: 'Tata Nexon EV',
    brand: 'Tata Motors',
    fuelType: 'EV',
    yearRange: '2020–2026',
    sourceNote: 'ISO 17840 Reference Stub (Member 2 Dev)',
    qrCodes: ['SXR-NEXON-EV', 'KL-07-EV-2026'],
    prdVentDirection: 'none',
    hazards: [
      {
        id: 'nexon_hv_pack',
        type: 'hv_battery',
        label: '400V Underfloor HV Battery',
        isoColor: '#FFA500',
        points: [
          { x: 320, y: 155 },
          { x: 680, y: 155 },
          { x: 680, y: 345 },
          { x: 320, y: 345 },
        ],
      },
      {
        id: 'nexon_hv_cable',
        type: 'hv_cable',
        label: 'Orange HV Bus Cable',
        isoColor: '#FFA500',
        points: [
          { x: 140, y: 235 },
          { x: 325, y: 235 },
          { x: 325, y: 265 },
          { x: 140, y: 265 },
        ],
      },
      {
        id: 'nexon_lv_12v',
        type: 'lv_battery',
        label: '12V Auxiliary Battery',
        isoColor: '#FFFF00',
        points: [
          { x: 105, y: 120 },
          { x: 180, y: 120 },
          { x: 180, y: 180 },
          { x: 105, y: 180 },
        ],
      },
      {
        id: 'nexon_curtain_left',
        type: 'airbag_inflator',
        label: 'Left Curtain Inflator',
        isoColor: '#FF0000',
        points: [
          { x: 635, y: 92 },
          { x: 695, y: 92 },
          { x: 695, y: 118 },
          { x: 635, y: 118 },
        ],
      },
      {
        id: 'nexon_curtain_right',
        type: 'airbag_inflator',
        label: 'Right Curtain Inflator',
        isoColor: '#FF0000',
        points: [
          { x: 635, y: 382 },
          { x: 695, y: 382 },
          { x: 695, y: 408 },
          { x: 635, y: 408 },
        ],
      },
      {
        id: 'nexon_boron_b_right',
        type: 'boron_steel',
        label: 'Boron B-Pillar Right',
        isoColor: '#008080',
        points: [
          { x: 470, y: 392 },
          { x: 520, y: 392 },
          { x: 520, y: 424 },
          { x: 470, y: 424 },
        ],
      },
    ],
    shutoffs: [
      {
        id: 'nexon_shutoff_1',
        priority: 1,
        label: 'Front Bonnet 12V Cut Loop',
        actionShort: 'Cut yellow 12V loop under bonnet (left)',
        accessZone: 'front',
        position: { x: 155, y: 150 },
        waitSeconds: 300,
      },
      {
        id: 'nexon_shutoff_2',
        priority: 2,
        label: 'Rear Boot HV Service Plug',
        actionShort: 'Pull orange MSD plug under rear floor',
        accessZone: 'rear',
        position: { x: 785, y: 250 },
        waitSeconds: 300,
      },
    ],
    cutLines: [
      {
        id: 'cut_a_right',
        pillarName: 'Right A-Pillar Upper',
        start: { x: 305, y: 418 },
        end: { x: 335, y: 386 },
        steelGrade: 'high_strength',
        accessZone: 'right',
        nearbyHazards: [],
      },
      {
        id: 'cut_b_right',
        pillarName: 'Right B-Pillar Upper',
        start: { x: 495, y: 426 },
        end: { x: 495, y: 386 },
        steelGrade: 'boron',
        accessZone: 'right',
        nearbyHazards: ['nexon_boron_b_right'],
      },
      {
        id: 'cut_c_right',
        pillarName: 'Right C-Pillar Mid',
        start: { x: 715, y: 414 },
        end: { x: 735, y: 382 },
        steelGrade: 'high_strength',
        accessZone: 'right',
        nearbyHazards: ['nexon_curtain_right'],
      },
      {
        id: 'cut_a_left',
        pillarName: 'Left A-Pillar Upper',
        start: { x: 305, y: 82 },
        end: { x: 335, y: 114 },
        steelGrade: 'high_strength',
        accessZone: 'left',
        nearbyHazards: [],
      },
      {
        id: 'cut_b_left',
        pillarName: 'Left B-Pillar Upper',
        start: { x: 495, y: 74 },
        end: { x: 495, y: 114 },
        steelGrade: 'boron',
        accessZone: 'left',
        nearbyHazards: [],
      },
    ],
    maneuvers: [
      {
        id: 'man_right_tunnel',
        name: 'Driver-Side B-Pillar Tunnel',
        targetSeats: ['driver_rhd', 'rear_right'],
        requiredZonesClear: ['right'],
        blockedOnOrientations: ['side_right'],
        cutSequence: ['cut_a_right', 'cut_b_right', 'cut_c_right'],
        spokenSummary: {
          en: 'Nexon EV. Cut 12V loop under bonnet. Peel and peek. Cut right A, B, and C pillars. Avoid orange floor battery.',
          hi: 'Nexon EV. Bonnet ke neeche 12V loop kaatein. Peel aur peek karein. Right A, B, C pillar kaatein. Orange battery se bachein.',
          ml: 'Nexon EV. Bonnetinu thazhe 12V loop murikkuka. Peel and peek cheyyuka. Valathu A, B, C pillar murikkuka. Orange battery ozhivakkuka.',
        },
      },
      {
        id: 'man_left_access',
        name: 'Left-Side Opposite Access',
        targetSeats: ['front_pass', 'rear_left', 'driver_rhd'],
        requiredZonesClear: ['left'],
        blockedOnOrientations: ['side_left'],
        cutSequence: ['cut_a_left', 'cut_b_left'],
        spokenSummary: {
          en: 'Nexon EV. Right side blocked. Disconnect 12V. Peel and peek. Cut left A and B pillars for opposite access.',
          hi: 'Nexon EV. Right side band hai. 12V disconnect karein. Peel aur peek karein. Left A aur B pillar kaatein.',
          ml: 'Nexon EV. Valathu bhagam adanju. 12V disconnect cheyyuka. Idathu A, B pillar murikkuka.',
        },
      },
    ],
  },
  {
    id: 'maruti_wagonr_scng',
    name: 'Maruti WagonR S-CNG',
    brand: 'Maruti Suzuki',
    fuelType: 'CNG_FACTORY',
    yearRange: '2019–2026',
    sourceNote: 'OEM S-CNG Rescue Stub (Member 2 Dev)',
    qrCodes: ['SXR-WAGONR-CNG', 'MH-12-CNG-4410'],
    prdVentDirection: 'rear_up',
    hazards: [
      {
        id: 'wagonr_cng_tank',
        type: 'cng_tank',
        label: '200-Bar Boot CNG Cylinder',
        isoColor: '#00B050',
        points: [
          { x: 745, y: 135 },
          { x: 875, y: 135 },
          { x: 875, y: 365 },
          { x: 745, y: 365 },
        ],
      },
      {
        id: 'wagonr_cng_line',
        type: 'cng_line',
        label: 'Underbody High-Pressure CNG Line',
        isoColor: '#00B050',
        points: [
          { x: 240, y: 240 },
          { x: 745, y: 240 },
          { x: 745, y: 262 },
          { x: 240, y: 262 },
        ],
      },
      {
        id: 'wagonr_petrol',
        type: 'petrol_tank',
        label: 'Petrol Tank (Under Rear Seat)',
        isoColor: '#8B0000',
        points: [
          { x: 590, y: 150 },
          { x: 705, y: 150 },
          { x: 705, y: 350 },
          { x: 590, y: 350 },
        ],
      },
    ],
    shutoffs: [
      {
        id: 'wagonr_cng_knob',
        priority: 1,
        label: 'Boot CNG Manual Valve (LH)',
        actionShort: 'Turn boot left-side CNG knob clockwise',
        accessZone: 'rear',
        position: { x: 790, y: 145 },
        waitSeconds: 10,
      },
      {
        id: 'wagonr_12v_front',
        priority: 2,
        label: 'Engine Bay 12V Negative',
        actionShort: 'Disconnect 12V negative under bonnet',
        accessZone: 'front',
        position: { x: 150, y: 165 },
        waitSeconds: 60,
      },
    ],
    cutLines: [
      {
        id: 'w_cut_a_right',
        pillarName: 'Right A-Pillar Upper',
        start: { x: 300, y: 416 },
        end: { x: 332, y: 386 },
        steelGrade: 'mild',
        accessZone: 'right',
        nearbyHazards: [],
      },
      {
        id: 'w_cut_b_right',
        pillarName: 'Right B-Pillar Upper',
        start: { x: 495, y: 422 },
        end: { x: 495, y: 386 },
        steelGrade: 'high_strength',
        accessZone: 'right',
        nearbyHazards: [],
      },
      {
        id: 'w_cut_a_left',
        pillarName: 'Left A-Pillar Upper',
        start: { x: 300, y: 84 },
        end: { x: 332, y: 114 },
        steelGrade: 'mild',
        accessZone: 'left',
        nearbyHazards: [],
      },
    ],
    maneuvers: [
      {
        id: 'w_man_right',
        name: 'Driver-Side Door Flap',
        targetSeats: ['driver_rhd', 'rear_right'],
        requiredZonesClear: ['right'],
        blockedOnOrientations: ['side_right'],
        cutSequence: ['w_cut_a_right', 'w_cut_b_right'],
        spokenSummary: {
          en: 'WagonR S-CNG. Close boot CNG valve clockwise. Peel and peek. Cut right A and B pillars. Keep clear of boot cylinder.',
          hi: 'WagonR S-CNG. Boot CNG valve clockwise band karein. Peel aur peek karein. Right A aur B pillar kaatein.',
          ml: 'WagonR S-CNG. Boot CNG valve clockwise adakkuka. Peel and peek cheyyuka. Valathu A, B pillar murikkuka.',
        },
      },
      {
        id: 'w_man_left',
        name: 'Left Passenger Access',
        targetSeats: ['front_pass', 'rear_left', 'driver_rhd'],
        requiredZonesClear: ['left'],
        blockedOnOrientations: ['side_left'],
        cutSequence: ['w_cut_a_left'],
        spokenSummary: {
          en: 'WagonR S-CNG. Close CNG valve or disconnect front 12V. Cut left A pillar safely.',
          hi: 'WagonR S-CNG. CNG valve band karein ya 12V hatayein. Left A pillar surakshit kaatein.',
          ml: 'WagonR S-CNG. CNG valve adakkuka allenkil 12V ozhivakkuka. Idathu A pillar murikkuka.',
        },
      },
    ],
  },
  {
    id: 'tata_punch_icng',
    name: 'Tata Punch iCNG (Twin)',
    brand: 'Tata Motors',
    fuelType: 'CNG_TWIN',
    yearRange: '2023–2026',
    sourceNote: 'Twin-Cylinder Underfloor Stub (Member 2 Dev)',
    qrCodes: ['SXR-PUNCH-ICNG', 'TN-09-ICNG-88'],
    prdVentDirection: 'underbody_rear',
    hazards: [
      {
        id: 'punch_cng_left',
        type: 'cng_tank',
        label: 'Hidden Twin CNG Cylinder (LH)',
        isoColor: '#00B050',
        points: [
          { x: 725, y: 120 },
          { x: 875, y: 120 },
          { x: 875, y: 230 },
          { x: 725, y: 230 },
        ],
      },
      {
        id: 'punch_cng_right',
        type: 'cng_tank',
        label: 'Hidden Twin CNG Cylinder (RH)',
        isoColor: '#00B050',
        points: [
          { x: 725, y: 270 },
          { x: 875, y: 270 },
          { x: 875, y: 380 },
          { x: 725, y: 380 },
        ],
      },
      {
        id: 'punch_cng_line',
        type: 'cng_line',
        label: 'Twin-Cylinder High-Pressure Line',
        isoColor: '#00B050',
        points: [
          { x: 245, y: 242 },
          { x: 725, y: 242 },
          { x: 725, y: 260 },
          { x: 245, y: 260 },
        ],
      },
    ],
    shutoffs: [
      {
        id: 'punch_cng_valves',
        priority: 1,
        label: 'Twin Rear Underfloor Valves',
        actionShort: 'Lift boot tray; close both CNG valves',
        accessZone: 'rear',
        position: { x: 800, y: 250 },
        waitSeconds: 10,
      },
      {
        id: 'punch_12v_front',
        priority: 2,
        label: 'Front 12V Battery Cutoff',
        actionShort: 'Disconnect 12V negative under bonnet',
        accessZone: 'front',
        position: { x: 155, y: 150 },
        waitSeconds: 60,
      },
    ],
    cutLines: [
      {
        id: 'p_cut_a_right',
        pillarName: 'Right A-Pillar Upper',
        start: { x: 305, y: 416 },
        end: { x: 335, y: 386 },
        steelGrade: 'high_strength',
        accessZone: 'right',
        nearbyHazards: [],
      },
      {
        id: 'p_cut_b_right',
        pillarName: 'Right B-Pillar Upper',
        start: { x: 495, y: 422 },
        end: { x: 495, y: 386 },
        steelGrade: 'boron',
        accessZone: 'right',
        nearbyHazards: [],
      },
    ],
    maneuvers: [
      {
        id: 'p_man_right',
        name: 'Right-Side Pillar Tunnel',
        targetSeats: ['driver_rhd', 'rear_right'],
        requiredZonesClear: ['right'],
        blockedOnOrientations: ['side_right'],
        cutSequence: ['p_cut_a_right', 'p_cut_b_right'],
        spokenSummary: {
          en: 'Tata Punch iCNG. Hidden twin cylinders under boot floor. Close both valves. Peel and peek before cutting right pillars.',
          hi: 'Tata Punch iCNG. Boot floor ke neeche do CNG cylinder hain. Dono valve band karein. Peel aur peek ke baad kaatein.',
          ml: 'Tata Punch iCNG. Boot floorinu thazhe iratta CNG cylinder undu. Randu valuvum adakkuka. Peel and peek cheythu murikkuka.',
        },
      },
    ],
  },
  {
    id: 'retrofit_cng_fallback',
    name: 'Unlisted Wreck / Local CNG',
    brand: 'Conservative Fallback',
    fuelType: 'RETROFIT_FALLBACK',
    yearRange: 'Any Year',
    sourceNote: 'Conservative No-Cut Envelope',
    qrCodes: ['SXR-FALLBACK'],
    prdVentDirection: 'rear_up',
    hazards: [
      {
        id: 'fb_boot',
        type: 'cng_tank',
        label: 'Unverified Boot / Tank Zone',
        isoColor: '#00B050',
        points: [
          { x: 700, y: 90 },
          { x: 940, y: 90 },
          { x: 940, y: 410 },
          { x: 700, y: 410 },
        ],
      },
      {
        id: 'fb_underbody',
        type: 'cng_line',
        label: 'Unverified Underbody Fuel Tunnel',
        isoColor: '#00B050',
        points: [
          { x: 240, y: 195 },
          { x: 705, y: 195 },
          { x: 705, y: 305 },
          { x: 240, y: 305 },
        ],
      },
    ],
    shutoffs: [
      {
        id: 'fb_12v',
        priority: 1,
        label: 'Front 12V Negative',
        actionShort: 'Isolate 12V battery & check boot valve',
        accessZone: 'front',
        position: { x: 155, y: 165 },
        waitSeconds: 120,
      },
    ],
    cutLines: [
      {
        id: 'fb_roof_a_right',
        pillarName: 'Upper Right A-Pillar (Peel First)',
        start: { x: 305, y: 418 },
        end: { x: 332, y: 388 },
        steelGrade: 'high_strength',
        accessZone: 'right',
        nearbyHazards: [],
      },
    ],
    maneuvers: [
      {
        id: 'fb_upper_roof',
        name: 'Conservative Upper-Pillar Access',
        targetSeats: ['driver_rhd', 'front_pass', 'rear_left', 'rear_right'],
        requiredZonesClear: [],
        blockedOnOrientations: [],
        cutSequence: ['fb_roof_a_right'],
        spokenSummary: {
          en: 'Unlisted vehicle fallback. Do not cut floor, boot, or firewall. Peel and peek upper pillars only.',
          hi: 'Unlisted gaadi fallback. Floor, boot ya firewall mat kaatein. Sirf upper pillar peel aur peek karke kaatein.',
          ml: 'Unlisted vahanam fallback. Floor, boot, firewall murikkaruthu. Upper pillar mathram peel and peek cheythu murikkuka.',
        },
      },
    ],
  },
];

export function stubMatchVehicleFromInput(
  rawText: string,
  vehicles: VehicleProfile[],
  plateMap: Record<string, string> = STUB_PLATE_MAP
): VehicleProfile | null {
  const normalized = rawText.trim().toUpperCase();
  if (!normalized) return null;

  const mappedId = plateMap[normalized];
  if (mappedId) {
    return vehicles.find((v) => v.id === mappedId) ?? null;
  }

  return (
    vehicles.find(
      (v) =>
        v.id.toUpperCase() === normalized ||
        v.name.toUpperCase().includes(normalized) ||
        v.qrCodes.some((q) => q.toUpperCase() === normalized)
    ) ?? null
  );
}

export async function stubStartQrScanner(
  _elementId: string,
  _onDecoded: (decodedText: string) => void,
  onError?: (err: string) => void
): Promise<() => Promise<void>> {
  onError?.('Dev stub active — use Demo Plate Chips or manual input below.');
  return async () => {};
}

export function stubSolveExtricationPlan(
  vehicle: VehicleProfile,
  input: CrashInputState
): ExtricationPlan {
  const isCng =
    vehicle.fuelType === 'CNG_FACTORY' ||
    vehicle.fuelType === 'CNG_TWIN' ||
    vehicle.fuelType === 'RETROFIT_FALLBACK' ||
    input.localCngRetrofitToggle;

  const effectiveHazards: HazardPolygon[] = [...vehicle.hazards];
  let isConservativeFallback = vehicle.fuelType === 'RETROFIT_FALLBACK';

  if (input.localCngRetrofitToggle && !isConservativeFallback) {
    isConservativeFallback = true;
    effectiveHazards.push(
      {
        id: 'retrofit_boot_envelope',
        type: 'cng_tank',
        label: 'UNVERIFIED RETROFIT CNG — DO NOT CUT',
        isoColor: '#00B050',
        points: [
          { x: 700, y: 85 },
          { x: 950, y: 85 },
          { x: 950, y: 415 },
          { x: 700, y: 415 },
        ],
      },
      {
        id: 'retrofit_tunnel_envelope',
        type: 'cng_line',
        label: 'UNVERIFIED RETROFIT CNG LINE',
        isoColor: '#00B050',
        points: [
          { x: 240, y: 205 },
          { x: 710, y: 205 },
          { x: 710, y: 295 },
          { x: 240, y: 295 },
        ],
      }
    );
  }

  const sortedShutoffs = [...vehicle.shutoffs].sort((a, b) => a.priority - b.priority);
  const reachableShutoff =
    sortedShutoffs.find((s) => !input.damagedZones.includes(s.accessZone)) ?? null;
  const primaryBlocked =
    sortedShutoffs.length > 0 &&
    input.damagedZones.includes(sortedShutoffs[0].accessZone);

  const shutoffBlockedWarning = primaryBlocked
    ? reachableShutoff
      ? `Primary shutoff (${sortedShutoffs[0].label}) blocked by ${sortedShutoffs[0].accessZone.toUpperCase()} crush — switched to Backup: ${reachableShutoff.actionShort}.`
      : `All mapped shutoffs blocked by crash damage — assume system LIVE and follow Officer-in-Charge protocol.`
    : null;

  const candidateManeuver =
    vehicle.maneuvers.find(
      (m) =>
        m.targetSeats.includes(input.trappedSeat) &&
        !m.blockedOnOrientations.includes(input.orientation) &&
        m.requiredZonesClear.every((z) => !input.damagedZones.includes(z))
    ) ??
    vehicle.maneuvers.find(
      (m) =>
        !m.blockedOnOrientations.includes(input.orientation) &&
        m.requiredZonesClear.every((z) => !input.damagedZones.includes(z))
    ) ??
    null;

  const orderedCuts = candidateManeuver
    ? candidateManeuver.cutSequence
        .map((id) => vehicle.cutLines.find((c) => c.id === id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];

  const hasBoronCut = orderedCuts.some((c) => c.steelGrade === 'boron');
  const boronToolWarning =
    hasBoronCut && input.toolClass === 'basic_cutter'
      ? 'BORON STEEL DETECTED: Basic cutter may stall or shatter blades. Switch to Heavy Hydraulic or relocate cut.'
      : null;

  const fireProtocol: FireProtocolOutput = isCng
    ? {
        active: input.fireOrLeakActive,
        waterRule: 'DO_NOT_SPRAY_WATER',
        evacuationMeters: 100,
        headline: 'CNG FIRE / LEAK: DO NOT SPRAY WATER ON CYLINDER — EVACUATE 100M',
        bullets: [
          'NEVER cool CNG cylinder with water — blocks 104°C PRD thermal vent and causes violent tank rupture.',
          'Establish 100 meter (330 ft) blast perimeter immediately.',
          'Expect 15–30 ft directional PRD jet flame; approach at 45° upwind angle only.',
        ],
        spokenAlert: {
          en: 'CNG Fire Alert. Do not spray water on cylinder. Evacuate 100 meters immediately. Approach at 45 degree upwind angle.',
          hi: 'CNG Aag Alert. Cylinder par paani bilkul mat daalein. 100 meter door hat jaayein. 45 degree upwind se aayein.',
          ml: 'CNG Thee Alert. Cylinderil vellam ozhikkaruthu. 100 meter maari nilkkuka. 45 degree upwind vazhi mathram aduthu pokuka.',
        },
      }
    : vehicle.fuelType === 'EV' || vehicle.fuelType === 'HYBRID'
      ? {
          active: input.fireOrLeakActive,
          waterRule: 'USE_LARGE_WATER',
          evacuationMeters: 30,
          headline: 'EV THERMAL RUNAWAY: CONTINUOUS LARGE VOLUME WATER — DO NOT BREACH PACK',
          bullets: [
            'Apply continuous, high-volume water stream to cool HV battery pack and stop thermal propagation.',
            'Maintain 30m upwind perimeter against toxic HF/CO battery off-gassing; wear full SCBA.',
            'DO NOT puncture or pry open HV battery casing; monitor for delayed re-ignition.',
          ],
          spokenAlert: {
            en: 'EV Thermal Runaway. Use continuous large volume water. Do not breach battery pack. Keep 30 meter upwind smoke zone.',
            hi: 'EV Thermal Runaway. Lagaatar zyada paani daalein. Battery pack mat todein. 30 meter upwind dhuein se door rahein.',
            ml: 'EV Thermal Runaway. Thudarchayayi kooduthal vellam ozhikkuka. Battery pack thurakkaruthu. 30 meter upwind nilkkuka.',
          },
        }
      : {
          active: input.fireOrLeakActive,
          waterRule: 'STANDARD_FOAM',
          evacuationMeters: 20,
          headline: 'VEHICLE FIRE: STANDARD FOAM / WATER SUPPRESSION — 20M PERIMETER',
          bullets: [
            'Use standard AFFF foam or fog stream; protect victim and fuel tank.',
            'Maintain 20m safety perimeter and wear full turnout gear with SCBA.',
          ],
          spokenAlert: {
            en: 'Vehicle fire active. Apply standard foam suppression and keep 20 meter perimeter.',
            hi: 'Gaadi mein aag lagi hai. Standard foam use karein aur 20 meter doori rakhein.',
            ml: 'Vahanathil thee pidichu. Standard foam upayogikkuka, 20 meter akalam paalikkuka.',
          },
        };

  const spokenScript = candidateManeuver
    ? candidateManeuver.spokenSummary
    : {
        en: `${vehicle.name}. Primary routes blocked. Isolate power if safe. Peel and peek before every cut.`,
        hi: `${vehicle.name}. Mukhya rasta band hai. Surakshit ho toh power band karein. Har cut se pehle peel aur peek karein.`,
        ml: `${vehicle.name}. Pradhana vazhi adanju. Surakshithamanenkil power off cheyyuka. Ella cuttinum munpu peel and peek cheyyuka.`,
      };

  return {
    vehicle,
    effectiveHazards,
    activeShutoff: reachableShutoff,
    shutoffBlockedWarning,
    selectedManeuver: candidateManeuver,
    orderedCuts,
    boronToolWarning,
    safetyLocks: [
      'PEEL & PEEK BEFORE EVERY CUT: Strip interior trim before placing hydraulic blades',
      '5-10-20 AIRBAG STANDOFF: Assume all undeployed inflators remain live',
      'RESIDUAL HV / CNG RISK: Wait post-disconnect capacitor discharge • Officer-in-Charge makes final call',
    ],
    fireProtocol,
    spokenScript,
    isConservativeFallback,
  };
}
