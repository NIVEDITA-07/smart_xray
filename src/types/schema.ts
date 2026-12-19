export type FuelType = 'EV' | 'CNG_FACTORY' | 'CNG_TWIN' | 'HYBRID' | 'PETROL_BORON' | 'RETROFIT_FALLBACK';
export type DamageZone = 'front' | 'rear' | 'left' | 'right' | 'roof';
export type Orientation = 'upright' | 'side_left' | 'side_right' | 'inverted';
export type SeatId = 'driver_rhd' | 'front_pass' | 'rear_left' | 'rear_right';
export type ToolClass = 'basic_cutter' | 'heavy_hydraulic';
export type HazardType =
  | 'hv_battery' | 'hv_cable' | 'cng_tank' | 'cng_line'
  | 'petrol_tank' | 'airbag_inflator' | 'pretensioner' | 'boron_steel' | 'lv_battery';

export interface Point2D { x: number; y: number; } // Normalized 0..1000 x 0..500 SVG viewBox

export interface HazardPolygon {
  id: string;
  type: HazardType;
  label: string;
  points: Point2D[]; // SVG polygon or polyline points
  isoColor: string;  // Exact ISO 17840-1 RGB hex
  blockedZones?: DamageZone[];
}

export interface ShutoffPoint {
  id: string;
  priority: 1 | 2 | 3; // 1 = primary, 2 = backup, 3 = emergency
  label: string;
  actionShort: string; // e.g. "Pull rear-right seat MSD plug"
  accessZone: DamageZone;
  position: Point2D;
  waitSeconds: number; // Post-disconnect capacitor wait
}

export interface CutLine {
  id: string;
  pillarName: string; // e.g. "Left A-Pillar Upper"
  start: Point2D;
  end: Point2D;
  steelGrade: 'mild' | 'high_strength' | 'boron';
  accessZone: DamageZone;
  nearbyHazards: string[]; // Hazard IDs to warn about during Peel & Peek
}

export interface ExtricationManeuver {
  id: string;
  name: string; // e.g. "Left-Side B-Pillar Tunnel" or "3-Cut Roof Flap"
  targetSeats: SeatId[];
  requiredZonesClear: DamageZone[];
  blockedOnOrientations: Orientation[];
  cutSequence: string[]; // Ordered CutLine IDs
  spokenSummary: { en: string; hi: string; ml: string; };
}

export interface VehicleProfile {
  id: string;
  name: string;
  brand: string;
  fuelType: FuelType;
  yearRange: string;
  sourceNote: string; // e.g. "ISO 17840 Sheet / OEM Manual / Conservative Fallback"
  qrCodes: string[];  // Supported Rescue QR codes or demo plate prefixes
  hazards: HazardPolygon[];
  shutoffs: ShutoffPoint[];
  cutLines: CutLine[];
  maneuvers: ExtricationManeuver[];
  prdVentDirection?: 'rear_up' | 'underbody_rear' | 'none';
}

export interface CrashInputState {
  vehicleId: string;
  damagedZones: DamageZone[];
  orientation: Orientation;
  trappedSeat: SeatId;
  toolClass: ToolClass;
  localCngRetrofitToggle: boolean;
  fireOrLeakActive: boolean;
}

export interface FireProtocolOutput {
  active: boolean;
  waterRule: 'USE_LARGE_WATER' | 'DO_NOT_SPRAY_WATER' | 'STANDARD_FOAM';
  evacuationMeters: number; // 100 for CNG fire, 30 for EV
  headline: string;
  bullets: string[];
  spokenAlert: { en: string; hi: string; ml: string; };
}

export interface ExtricationPlan {
  vehicle: VehicleProfile;
  effectiveHazards: HazardPolygon[];
  activeShutoff: ShutoffPoint | null;
  shutoffBlockedWarning: string | null;
  selectedManeuver: ExtricationManeuver | null;
  orderedCuts: CutLine[];
  boronToolWarning: string | null;
  safetyLocks: string[]; // Always includes "PEEL & PEEK BEFORE EVERY CUT"
  fireProtocol: FireProtocolOutput;
  spokenScript: { en: string; hi: string; ml: string; };
  isConservativeFallback: boolean;
}
