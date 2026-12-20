import type { VehicleProfile } from '../../types/schema';
import mahindraXuv700Suv from './mahindra_xuv700_suv.json';
import marutiWagonrScng from './maruti_wagonr_scng.json';
import mgZsIso from './mg_zs_iso.json';
import retrofitCngFallback from './retrofit_cng_fallback.json';
import tataNexonEv from './tata_nexon_ev.json';
import tataPunchIcng from './tata_punch_icng.json';

export const VEHICLES: VehicleProfile[] = [
  tataNexonEv as VehicleProfile,
  marutiWagonrScng as VehicleProfile,
  tataPunchIcng as VehicleProfile,
  mgZsIso as VehicleProfile,
  mahindraXuv700Suv as VehicleProfile,
  retrofitCngFallback as VehicleProfile,
];

export const DEMO_PLATE_MAP: Record<string, string> = {
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
  'KA-01-MG-4032': 'mg_zs_iso',
  'DL-04-XUV-700': 'mahindra_xuv700_suv',
  'UP-16-RETRO-99': 'retrofit_cng_fallback',
};
