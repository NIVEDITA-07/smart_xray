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

    return {
      active: true,
      waterRule: 'DO_NOT_SPRAY_WATER',
      evacuationMeters: 100,
      headline: 'DO NOT SPRAY WATER — CNG FIRE / GAS LEAK',
      bullets: [
        'Evacuate all personnel & bystanders 100 meters immediately.',
        'PRD 104°C cooling blast warning: spraying water cools the thermal relief device and risks violent cylinder rupture.',
        `Expect a 15–30 ft high-velocity jet flame along the ${ventAxis}.`,
        'Approach ONLY at 45° upwind angle — never from rear/vent axis; let controlled gas burn off or shut manual valve if safe.',
      ],
      spokenAlert: {
        en: 'CNG fire! Do not spray water on cylinder. Evacuate 100 meters now. Approach 45 degrees upwind only.',
        hi: 'सीएनजी आग! सिलेंडर पर पानी न डालें। तुरंत 100 मीटर दूर हटें। केवल 45 डिग्री हवा की तरफ से आएं।',
        ml: 'സിഎൻജി തീ! സിലിണ്ടറിൽ വെള്ളം ഒഴിക്കരുത്. ഉടൻ 100 മീറ്റർ മാറുക. 45 ഡിഗ്രി കോണിലൂടെ മാത്രം സമീപിക്കുക.',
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
