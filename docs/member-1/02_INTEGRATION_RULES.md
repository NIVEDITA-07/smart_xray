# Member 1 — Integration Rules & Export Contract

To guarantee zero broken imports when Member 2 wires the UI and Member 3 merges the 6 vehicle JSONs, your exports MUST match these exact signatures verbatim.

---

## 1. Frozen Export Signatures

### `src/engine/geometry.ts`
```typescript
import type { Point2D } from '../types/schema';

export function pointInPolygon(pt: Point2D, polygon: Point2D[]): boolean;
export function segmentsIntersect(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): boolean;
export function segmentIntersectsPolygon(a: Point2D, b: Point2D, polygon: Point2D[]): boolean;
```

### `src/engine/fireProtocol.ts`
```typescript
import type { CrashInputState, FireProtocolOutput, VehicleProfile } from '../types/schema';

export function evaluateFireProtocol(vehicle: VehicleProfile, input: CrashInputState): FireProtocolOutput;
```

### `src/engine/solver.ts`
```typescript
import type { CrashInputState, ExtricationPlan, VehicleProfile } from '../types/schema';

export function solveExtricationPlan(vehicle: VehicleProfile, input: CrashInputState): ExtricationPlan;
```

### `src/vision/qrPlateScanner.ts`
```typescript
import type { VehicleProfile } from '../types/schema';

export function matchVehicleFromInput(
  rawText: string,
  vehicles: VehicleProfile[],
  plateMap?: Record<string, string>
): VehicleProfile | null;

export function startQrScanner(
  elementId: string,
  onDecoded: (decodedText: string) => void,
  onError?: (err: string) => void
): Promise<() => Promise<void>>;
```

---

## 2. Independent Testing Strategy (Before Member 3 Merges)
- Do **NOT** import from `src/data/vehicles` while working on `feat/engine-vision` (that folder only has `.gitkeep` until Member 3 merges into `main`).
- Instead, create `src/engine/__fixtures__/sampleVehicle.ts` with 3 realistic `VehicleProfile` fixtures (`EV`, `CNG_FACTORY`, `RETROFIT_FALLBACK`) using the exact `1000x500` RHD coordinate frame.
- Run `benchmarks/verify_matrix.test.ts` against your fixtures during development.

---

## 3. Post-Merge Verification (Step 2 of Integration)
Once `feat/data-qa` merges into `main` and you merge `feat/engine-vision` into `main`:
1. Update `benchmarks/verify_matrix.test.ts` to import `VEHICLES` from `../src/data/vehicles` and run the full 160+ scenario matrix on the real 6 Indian vehicles.
2. Confirm **0% hazard-cut intersections** across all 6 vehicles.
3. Copy the printed Markdown benchmark table and share it with Member 4 for `README.md`.
