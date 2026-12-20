import type {
  CrashInputState,
  FireProtocolOutput,
  VehicleProfile,
} from '../types/schema';

/**
 * Determines whether the active vehicle/crash state falls under the CNG fire doctrine.
 */
export function isCngFireRegime(
  vehicle: VehicleProfile,
  input: CrashInputState,
): boolean {
  return (
    input.localCngRetrofitToggle ||
    vehicle.fuelType === 'CNG_FACTORY' ||
    vehicle.fuelType === 'CNG_TWIN' ||
    vehicle.fuelType === 'RETROFIT_FALLBACK'
  );
}

/**
 * Evaluates India's Opposite-Water Fire / Leak Protocol:
 * - Inactive (`fireOrLeakActive === false`): returns standby `NO ACTIVE FIRE / LEAK`.
 * - Active CNG / Retrofit: `DO_NOT_SPRAY_WATER` + 100 m perimeter + PRD 104°C warning.
 * - Active EV / Hybrid: `USE_LARGE_WATER` + 30 m upwind perimeter + do not breach pack.
 * - Active Petrol / Boron: `STANDARD_FOAM` + 20 m perimeter.
 */
export function evaluateFireProtocol(
  vehicle: VehicleProfile,
  input: CrashInputState,
): FireProtocolOutput {
  if (!input.fireOrLeakActive) {
    return {
      active: false,
      waterRule: 'STANDARD_FOAM',
      evacuationMeters: 0,
      headline: 'NO ACTIVE FIRE / LEAK',
      bullets: [],
      spokenAlert: { en: '', hi: '', ml: '' },
    };
  }

  if (isCngFireRegime(vehicle, input)) {
    const ventAxis =
      vehicle.prdVentDirection === 'underbody_rear'
        ? 'underbody/rear twin-tank vent axis'
        : vehicle.prdVentDirection === 'rear_up'
          ? 'rear-upward boot vent axis'
          : 'rear/underbody vent axis (unverified retrofit routing)';

    const isEvOrHybridCoHazard =
      vehicle.fuelType === 'EV' || vehicle.fuelType === 'HYBRID';

    // Primary references: NVFC NGV Training, Cummins/Agility CNG First Responder Guides, USDOT ERG Guide 115.
    const bullets = [
      'IF fire impinges on CNG cylinders or is gas-fed: DO NOT spray water on cylinders/T-PRDs (~100–110°C activation — cooling risks violent rupture).',
      `Evacuate 100 m (330 ft) immediately; expect a 15–30 ft jet flame along the ${ventAxis}. Protect exposures and let venting gas burn out.`,
      'Approach ONLY at 45° upwind angle if safe. Small fires NOT involving CNG cylinders follow standard vehicle-fire tactics under Officer-in-Charge.',
      ...(isEvOrHybridCoHazard
        ? ['EV / HYBRID HV CO-HAZARD: Do NOT breach, puncture, or pry open the high-voltage battery pack alongside the CNG hazard.']
        : []),
      'Refs: NVFC NGV Training • Cummins/Agility CNG Guides • USDOT ERG Guide 115.',
    ];

    return {
      active: true,
      waterRule: 'DO_NOT_SPRAY_WATER',
      evacuationMeters: 100,
      headline: isEvOrHybridCoHazard
        ? 'DO NOT SPRAY WATER ON CNG CYLINDERS — EV + CNG CO-HAZARD'
        : 'DO NOT SPRAY WATER ON CNG CYLINDERS — GAS / PRD FIRE',
      bullets,
      spokenAlert: {
        en: isEvOrHybridCoHazard
          ? 'CNG and EV hazard! Do not spray water on cylinder or breach battery. Evacuate 100 meters upwind.'
          : 'CNG cylinder fire! Do not spray water on cylinder. Evacuate 100 meters now. Approach 45 degrees upwind only.',
        hi: isEvOrHybridCoHazard
          ? 'सीएनजी और ईवी खतरा! सिलेंडर पर पानी न डालें और बैटरी न तोड़ें। 100 मीटर दूर हटें।'
          : 'सीएनजी आग! सिलेंडर पर पानी न डालें। तुरंत 100 मीटर दूर हटें। केवल 45 डिग्री हवा की तरफ से आएं।',
        ml: isEvOrHybridCoHazard
          ? 'സിഎൻജി ഇവി അപകടം! സിലിണ്ടറിൽ വെള്ളം ഒഴിക്കരുത്, ബാറ്ററി പൊളിക്കരുത്. 100 മീറ്റർ മാറുക.'
          : 'സിഎൻജി തീ! സിലിണ്ടറിൽ വെള്ളം ഒഴിക്കരുത്. ഉടൻ 100 മീറ്റർ മാറുക. 45 ഡിഗ്രി കോണിലൂടെ മാത്രം സമീപിക്കുക.',
      },
    };
  }

  if (vehicle.fuelType === 'EV' || vehicle.fuelType === 'HYBRID') {
    return {
      active: true,
      waterRule: 'USE_LARGE_WATER',
      evacuationMeters: 30,
      headline: 'USE CONTINUOUS LARGE-VOLUME WATER — EV THERMAL RUNAWAY',
      bullets: [
        'Establish 30m upwind exclusion zone for toxic smoke & HF gas.',
        'Apply continuous large-volume water flood to cool the HV battery pack and halt thermal runaway.',
        'Do NOT breach, puncture, or pry open the HV battery pack.',
        'Monitor continuously for delayed lithium-ion re-ignition.',
      ],
      spokenAlert: {
        en: 'EV battery fire! Flood with continuous large-volume water. Do not breach pack. Keep 30 meters upwind.',
        hi: 'ईवी बैटरी आग! लगातार भारी मात्रा में पानी डालें। बैटरी पैक न तोड़ें। 30 मीटर दूर रहें।',
        ml: 'ഇവി ബാറ്ററി തീ! തുടർച്ചയായി ധാരാളം വെള്ളം ഒഴിക്കുക. ബാറ്ററി പൊളിക്കരുത്. 30 മീറ്റർ അകലം പാലിക്കുക.',
      },
    };
  }

  return {
    active: true,
    waterRule: 'STANDARD_FOAM',
    evacuationMeters: 20,
    headline: 'PETROL / BORON FIRE — USE STANDARD FOAM & 20M PERIMETER',
    bullets: [
      'Apply AFFF foam or dry chemical suppression; avoid spreading liquid fuel with straight water jets.',
      'Maintain a 20m upwind perimeter and watch for undeployed airbag inflators and pressurized gas struts.',
      'Disconnect 12V battery only after flames are knocked down and access zone is safe.',
    ],
    spokenAlert: {
      en: 'Fuel fire! Use foam or dry chemical. Keep 20 meter upwind perimeter. Watch undeployed airbags.',
      hi: 'पेट्रोल आग! फोम या ड्राई केमिकल डालें। 20 मीटर दूर रहें। एयरबैग से सावधान।',
      ml: 'ഇന്ധന തീ! ഫോം അല്ലെങ്കിൽ ഡ്രൈ കെമിക്കൽ ഉപയോഗിക്കുക. 20 മീറ്റർ അകലം പാലിക്കുക.',
    },
  };
}
