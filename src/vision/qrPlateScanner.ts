import { Html5Qrcode } from 'html5-qrcode';
import type { VehicleProfile } from '../types/schema';

export type VehicleMatchType =
  | 'qr_exact'
  | 'plate_exact'
  | 'plate_prefix'
  | 'vehicle_id'
  | 'name_query';

export interface VehicleLookupMatch {
  vehicle: VehicleProfile;
  matchType: VehicleMatchType;
  confidence: number;
  matchedToken: string;
  latencyMs: number;
}

/**
 * Default offline Indian demo registration plates (Member 3's DEMO_PLATE_MAP
 * can be passed via `plateMap` to override or extend these at runtime).
 */
export const DEFAULT_DEMO_PLATES: Readonly<Record<string, string>> = {
  'KL-07-EV-2026': 'tata_nexon_ev',
  'MH-12-CNG-4410': 'maruti_wagonr_scng',
  'TN-09-ICNG-88': 'tata_punch_icng',
  'KA-01-MG-1784': 'mg_zs_iso',
  'DL-04-SUV-700': 'mahindra_xuv700_boron',
  'UP-16-CNG-0000': 'retrofit_cng_fallback',
};

/**
 * Uppercases and strips spaces, hyphens, slashes, and punctuation for robust
 * Indian license-plate and Rescue QR matching.
 */
export function normalizeLookupCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Extracts candidate identifiers from plain Rescue QR strings, URLs/URIs,
 * or JSON-encoded stickers (e.g., `https://smartxray.in/qr/SXR-NEXON-EV`).
 */
export function extractQrCandidateTokens(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const candidates = new Set<string>();
  candidates.add(normalizeLookupCode(trimmed));

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      for (const key of ['qr', 'qrCode', 'code', 'vehicleId', 'id', 'plate']) {
        const val = parsed[key];
        if (typeof val === 'string' && val.trim()) {
          candidates.add(normalizeLookupCode(val));
        }
      }
    } catch {
      // Ignore malformed JSON and fall through to plain text extraction
    }
  }

  if (trimmed.includes('://') || trimmed.includes('/')) {
    const withoutQuery = trimmed.split(/[?#]/)[0];
    const segments = withoutQuery.split('/').filter(Boolean);
    if (segments.length > 0) {
      candidates.add(normalizeLookupCode(segments[segments.length - 1]));
    }
    const queryIdx = trimmed.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(trimmed.slice(queryIdx + 1));
      for (const key of ['qr', 'code', 'v', 'vehicle', 'plate']) {
        const val = params.get(key);
        if (val) candidates.add(normalizeLookupCode(val));
      }
    }
  }

  return Array.from(candidates).filter((c) => c.length > 0);
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

/**
 * Detailed offline lookup returning match metadata + sub-millisecond latency.
 */
export function matchVehicleFromPlateOrQuery(
  rawText: string,
  vehicles: VehicleProfile[],
  plateMap?: Record<string, string>,
): VehicleLookupMatch | null {
  const t0 = nowMs();
  const trimmed = rawText.trim();
  if (!trimmed || vehicles.length === 0) {
    return null;
  }

  const byId = new Map<string, VehicleProfile>(vehicles.map((v) => [v.id, v]));
  const candidateTokens = extractQrCandidateTokens(trimmed);
  const normalizedQuery = normalizeLookupCode(trimmed);

  // 1. Exact or substring Rescue QR sticker match (`vehicle.qrCodes`)
  for (const vehicle of vehicles) {
    for (const qr of vehicle.qrCodes) {
      const normQr = normalizeLookupCode(qr);
      if (
        normQr.length > 0 &&
        (candidateTokens.includes(normQr) ||
          (normalizedQuery.length >= 4 && normalizedQuery.includes(normQr)))
      ) {
        return {
          vehicle,
          matchType: 'qr_exact',
          confidence: 1.0,
          matchedToken: qr,
          latencyMs: nowMs() - t0,
        };
      }
    }
  }

  // Merge caller's plateMap over offline demo defaults
  const mergedEntries = Object.entries({
    ...DEFAULT_DEMO_PLATES,
    ...(plateMap ?? {}),
  });
  const normalizedPlates = mergedEntries.map(([rawPlate, vehicleId]) => ({
    rawPlate,
    normPlate: normalizeLookupCode(rawPlate),
    vehicleId,
  }));

  // 2. Exact Indian plate match
  for (const entry of normalizedPlates) {
    if (candidateTokens.includes(entry.normPlate)) {
      const vehicle = byId.get(entry.vehicleId);
      if (vehicle) {
        return {
          vehicle,
          matchType: 'plate_exact',
          confidence: 0.98,
          matchedToken: entry.rawPlate,
          latencyMs: nowMs() - t0,
        };
      }
    }
  }

  // 3. Direct vehicle ID match
  for (const vehicle of vehicles) {
    if (candidateTokens.includes(normalizeLookupCode(vehicle.id))) {
      return {
        vehicle,
        matchType: 'vehicle_id',
        confidence: 0.95,
        matchedToken: vehicle.id,
        latencyMs: nowMs() - t0,
      };
    }
  }

  // 4. Plate prefix match (e.g., partial plate "KL-07-EV" or "TN09ICNG")
  if (normalizedQuery.length >= 4) {
    const prefixMatches = normalizedPlates
      .filter(
        (entry) =>
          entry.normPlate.startsWith(normalizedQuery) ||
          normalizedQuery.startsWith(entry.normPlate),
      )
      .sort((a, b) => b.normPlate.length - a.normPlate.length);

    for (const hit of prefixMatches) {
      const vehicle = byId.get(hit.vehicleId);
      if (vehicle) {
        return {
          vehicle,
          matchType: 'plate_prefix',
          confidence: 0.85,
          matchedToken: hit.rawPlate,
          latencyMs: nowMs() - t0,
        };
      }
    }
  }

  // 5. Offline keyword / name / brand fallback ("nexon", "wagon", "punch", "zs", "xuv", "retrofit")
  const queryWords = trimmed
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);

  if (queryWords.length === 0) {
    return null;
  }

  let bestVehicle: VehicleProfile | null = null;
  let bestScore = 0;

  for (const vehicle of vehicles) {
    const haystack = `${vehicle.name} ${vehicle.brand} ${vehicle.id} ${vehicle.fuelType}`
      .toLowerCase();
    const compactHaystack = haystack.replace(/[^a-z0-9]/g, '');

    let score = 0;
    if (
      normalizedQuery.length >= 3 &&
      compactHaystack.includes(normalizedQuery.toLowerCase())
    ) {
      score += 5;
    }

    for (const word of queryWords) {
      if (haystack.includes(word)) {
        score += 2;
      } else if (compactHaystack.includes(word)) {
        score += 1.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestVehicle = vehicle;
    }
  }

  if (bestVehicle && bestScore >= 2) {
    return {
      vehicle: bestVehicle,
      matchType: 'name_query',
      confidence: Math.min(0.8, 0.4 + bestScore * 0.08),
      matchedToken: bestVehicle.name,
      latencyMs: nowMs() - t0,
    };
  }

  return null;
}

/**
 * Frozen Integration Contract Export (consumed by Member 2's QrScannerModal & App.tsx).
 * Matches an offline Rescue QR code, Indian plate, or model keyword in <5 ms.
 */
export function matchVehicleFromInput(
  rawText: string,
  vehicles: VehicleProfile[],
  plateMap?: Record<string, string>,
): VehicleProfile | null {
  return matchVehicleFromPlateOrQuery(rawText, vehicles, plateMap)?.vehicle ?? null;
}

/**
 * Frozen Integration Contract Export (consumed by Member 2's QrScannerModal & App.tsx).
 * Starts rear-camera QR scanning on DOM container `elementId` using `html5-qrcode`
 * and returns a clean async stop/cleanup function.
 */
export async function startQrScanner(
  elementId: string,
  onDecoded: (decodedText: string) => void,
  onError?: (err: string) => void,
): Promise<() => Promise<void>> {
  let scanner: Html5Qrcode | null = null;
  let stopped = false;
  let lastText = '';
  let lastDecodedAt = 0;
  const DEBOUNCE_MS = 1200;

  try {
    scanner = new Html5Qrcode(elementId);
    await scanner.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: { width: 240, height: 240 },
      },
      (decodedText: string) => {
        const now = Date.now();
        if (decodedText === lastText && now - lastDecodedAt < DEBOUNCE_MS) {
          return;
        }
        lastText = decodedText;
        lastDecodedAt = now;
        onDecoded(decodedText);
      },
      () => {
        // Suppress per-frame non-decode scan misses while aiming camera
      },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    onError?.(message);
    if (scanner) {
      try {
        scanner.clear();
      } catch {
        // Ignore DOM cleanup errors
      }
    }
    return async () => {};
  }

  return async () => {
    if (stopped || !scanner) return;
    stopped = true;
    const active = scanner;
    scanner = null;
    try {
      await active.stop();
      active.clear();
    } catch {
      // Ignore cleanup errors if element unmounted first
    }
  };
}
