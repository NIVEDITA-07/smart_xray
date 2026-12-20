import type { VehicleProfile } from '../../types/schema';

export type ConfidenceTier = 1 | 2 | 3;

export interface VehicleConfidenceInfo {
  tier: ConfidenceTier;
  shortLabel: string;
  fullLabel: string;
  description: string;
  bgHex: string;
  textHex: string;
  borderHex: string;
}

/**
 * Deterministic 3-Tier Confidence Classifier for Smart X-Ray's All-India Offline Engine:
 *  - Tier 1 (Green): Verified OEM / ISO 17840 hero blueprint with exact coordinates.
 *  - Tier 2 (Amber): Platform-inherited archetype match (Peel & Peek required).
 *  - Tier 3 (Red): Conservative safety envelope (Unlisted wreck or Local CNG Kit override).
 */
export function getVehicleConfidence(
  vehicle: VehicleProfile,
  localCngRetrofitToggle = false,
): VehicleConfidenceInfo {
  if (localCngRetrofitToggle || vehicle.fuelType === 'RETROFIT_FALLBACK') {
    return {
      tier: 3,
      shortLabel: 'T3 CONSERVATIVE',
      fullLabel: 'TIER 3 • CONSERVATIVE ENVELOPE',
      description:
        'Wide no-cut safety envelope for unverified aftermarket CNG kits or unlisted wrecks. Mandatory Peel & Peek.',
      bgHex: '#FEE2E2',
      textHex: '#B91C1C',
      borderHex: '#FCA5A5',
    };
  }

  const isCatalogFallback = vehicle.sourceNote
    .toUpperCase()
    .includes('CLASS FALLBACK');

  if (isCatalogFallback) {
    return {
      tier: 2,
      shortLabel: 'T2 PLATFORM',
      fullLabel: 'TIER 2 • PLATFORM-INHERITED',
      description:
        'Inherited from verified Indian platform archetype (OEM ISO 17840 sheet pending). Peel & Peek before every cut.',
      bgHex: '#FEF3C7',
      textHex: '#B45309',
      borderHex: '#FCD34D',
    };
  }

  return {
    tier: 1,
    shortLabel: 'T1 VERIFIED',
    fullLabel: 'TIER 1 • VERIFIED OEM SHEET',
    description:
      'Exact ISO 17840-1 hazard geometry, shutoff locations, and boron-steel pillars verified.',
    bgHex: '#DCFCE7',
    textHex: '#15803D',
    borderHex: '#86EFAC',
  };
}

/**
 * Static offline footprint metadata for the Telemetry HUD.
 * indiaCatalog.json (33.9 KB) + archetypes.json (37.2 KB) = 71 KB uncompressed (~14 KB gzipped).
 */
export const OFFLINE_CATALOG_KB = 71;
