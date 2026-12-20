import type {
  CutLine,
  ExtricationManeuver,
  FuelType,
  HazardPolygon,
  ShutoffPoint,
} from '../../types/schema';
import rawArchetypes from './archetypes.json';

export type ArchetypeId =
  | 'EV_SUV_FLOOR_PACK'
  | 'EV_HATCH_COMPACT'
  | 'CNG_BOOT_SINGLE'
  | 'CNG_TWIN_UNDERFLOOR'
  | 'STRONG_HYBRID_DUAL'
  | 'ICE_6AIRBAG_BORON'
  | 'COMMERCIAL_CNG_LCV'
  | 'BUS_ROOF_TANK';

export interface VehicleArchetype {
  fuelType: FuelType;
  prdVentDirection: 'rear_up' | 'underbody_rear' | 'none';
  hazards: HazardPolygon[];
  shutoffs: ShutoffPoint[];
  cutLines: CutLine[];
  maneuvers: ExtricationManeuver[];
}

export const ARCHETYPES = rawArchetypes as Record<ArchetypeId, VehicleArchetype>;
