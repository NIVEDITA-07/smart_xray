import type { VehicleProfile } from '../../types/schema';
import { ARCHETYPES } from './archetypes';
import { INDIA_CATALOG } from './indiaCatalog';

import tataNexonEv from './tata_nexon_ev.json';
import marutiWagonrScng from './maruti_wagonr_scng.json';
import tataPunchIcng from './tata_punch_icng.json';
import mgZsIso from './mg_zs_iso.json';
import mahindraXuv700Suv from './mahindra_xuv700_suv.json';
import marutiErtigaScng from './maruti_ertiga_scng.json';
import tataAceCng from './tata_ace_cng.json';
import highwayCngBus from './highway_cng_bus.json';
import retrofitCngFallback from './retrofit_cng_fallback.json';

const HERO_BLUEPRINTS: VehicleProfile[] = [
  tataNexonEv as VehicleProfile,
  marutiWagonrScng as VehicleProfile,
  tataPunchIcng as VehicleProfile,
  mgZsIso as VehicleProfile,
  mahindraXuv700Suv as VehicleProfile,
  marutiErtigaScng as VehicleProfile,
  tataAceCng as VehicleProfile,
  highwayCngBus as VehicleProfile,
  retrofitCngFallback as VehicleProfile,
];

const heroIds = new Set(HERO_BLUEPRINTS.map((v) => v.id));

const CATALOG_VEHICLES: VehicleProfile[] = INDIA_CATALOG
  .filter((entry) => !heroIds.has(entry.id))
  .map((entry) => {
    const tpl = ARCHETYPES[entry.archetype];
    return {
      id: entry.id,
      name: entry.name,
      brand: entry.brand,
      fuelType: tpl.fuelType,
      yearRange: entry.yearRange,
      sourceNote:
        'CLASS FALLBACK — CONSERVATIVE ENVELOPE (OEM SHEET PENDING)',
      qrCodes:
        entry.id === 'maruti_grand_vitara_hybrid'
          ? [
              `SMARTXRAY:${entry.id.toUpperCase()}`,
              'SXR-GRAND-VITARA',
              'KL-75-F-6747',
              'KL75F6747',
            ]
          : [`SMARTXRAY:${entry.id.toUpperCase()}`],
      prdVentDirection: tpl.prdVentDirection,
      hazards: tpl.hazards,
      shutoffs: tpl.shutoffs,
      cutLines: tpl.cutLines,
      maneuvers: tpl.maneuvers,
    };
  });

export {
  getVehicleConfidence,
  OFFLINE_CATALOG_KB,
  type ConfidenceTier,
  type VehicleConfidenceInfo,
} from './confidenceTier';

export const VEHICLES: VehicleProfile[] = [
  ...HERO_BLUEPRINTS,
  ...CATALOG_VEHICLES,
];

export const DEMO_PLATE_MAP: Record<string, string> = {
  'KL-75-F-6747': 'maruti_grand_vitara_hybrid',
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
  'KA-01-MG-4032': 'mg_zs_iso',
  'DL-04-XUV-700': 'mahindra_xuv700_suv',
  'MH-04-CNG-9012': 'maruti_ertiga_scng',
  'GJ-05-CNG-4401': 'tata_ace_cng',
  'DL-1P-CNG-7788': 'highway_cng_bus',
  'UP-16-RETRO-99': 'retrofit_cng_fallback',
  'KL-01-EV-1010': 'tata_curvv_ev',
  'KL-11-EV-3099': 'mg_windsor_ev',
  'MH-02-EV-5522': 'mahindra_be_6_ev',
  'MH-14-EV-9001': 'mahindra_xev_9e_ev',
  'TN-01-CNG-2211': 'hyundai_exter_cng',
  'TN-07-HYB-8844': 'toyota_innova_hycross_hybrid',
  'KA-03-HYB-4422': 'maruti_grand_vitara_hybrid',
  'KA-05-EV-6006': 'hyundai_ioniq_5_ev',
  'DL-08-EV-1122': 'byd_atto_3',
  'GJ-01-CNG-7711': 'maruti_swift_cng',
  'GJ-06-CNG-3322': 'tata_altroz_icng',
  'HR-26-EV-9988': 'tata_punch_ev',
  'HR-55-CNG-5544': 'maruti_super_carry_cng',
  'UP-14-EV-4455': 'tata_tiago_ev',
  'UP-32-SUV-8800': 'mahindra_scorpio_n',
};
