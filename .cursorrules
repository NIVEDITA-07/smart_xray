# Smart X-Ray — Master AI Agent & Contributor Rules

## 1. Project Mission
**Smart X-Ray** is an offline-first, zero-reading, crash-aware vehicle extrication & post-crash hazard PWA built for Indian Fire & Rescue (101) and NHAI Highway Patrol (1033) teams (IIT Madras CoERS Road Safety Innovation Challenge 2027 — Theme 3: Emergency Care).

Core operational requirements:
- **<5 second workflow** in **100% Airplane Mode** (pre-cached PWA, zero cloud dependency).
- **Tap-the-Damage recalculation**: dynamically reroutes shutoffs and extrication cut paths when crash damage or vehicle orientation blocks primary access.
- **Opposite-Water Rule**: enforces `DO_NOT_SPRAY_WATER` + 100m evacuation for CNG/retrofit fires vs. `USE_LARGE_WATER` + 30m upwind smoke zone for EV/Hybrid thermal runaway.
- **Peel & Peek safety doctrine**: mandatory trim/pillar peel before every hydraulic cut.
- **Bharat NCAP 2.0 (Oct 2027) alignment**: Rescue QR & ISO 17840-1 rescue sheet compliance.

---

## 2. Mandatory Agent Pre-Flight Check
Before writing or editing ANY code, every AI coding agent MUST:
1. Run `git branch --show-current` to detect the active member branch.
2. Read the corresponding guide in `docs/MEMBER_X_GUIDE.md` and the frozen contract `src/types/schema.ts`.
3. **REFUSE** to edit any file outside that member's **Owned Paths** or any **Frozen File**:
   - Frozen Files: `src/types/schema.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.js`, `GEMINI.md`, `AGENTS.md`, `.cursorrules`, `CONTRIBUTING.md`.
4. **NEVER** commit or push directly to `main`. Always work on your assigned `feat/*` branch.

---

## 3. Strict 4-Member Branch & Folder Ownership Matrix

| Member | Role | Branch | Owned Paths (Exclusive Write Access) |
| :--- | :--- | :--- | :--- |
| **Member 1** | GPU #1 — Engine, Vision & Benchmarks | `feat/engine-vision` | `src/engine/**`, `src/vision/**`, `benchmarks/**` |
| **Member 2** | GPU #2 — UI, SVG, Voice & PWA | `feat/ui-audio-pwa` | `src/components/**`, `src/audio/**`, `src/App.tsx`, `src/index.css`, `vite.config.ts`, `index.html` |
| **Member 3** | Core i3 — Vehicle Data, QR Deck & QA | `feat/data-qa` | `src/data/**`, `public/qr-test/**` |
| **Member 4** | Docs, Pitch Deck & Video | `feat/docs-video` | `README.md`, `docs/**` (DO NOT overwrite `docs/MEMBER_1_GUIDE.md`, `docs/MEMBER_2_GUIDE.md`, `docs/MEMBER_3_GUIDE.md`, `docs/MEMBER_4_GUIDE.md`) |

---

## 4. Frozen Cross-Module Export Contract (Exact Signatures — Zero Deviation)

### `src/data/vehicles/index.ts` (Member 3)
```typescript
export const VEHICLES: VehicleProfile[];
export const DEMO_PLATE_MAP: Record<string, string>;
```

### `src/engine/geometry.ts` (Member 1)
```typescript
export function pointInPolygon(pt: Point2D, polygon: Point2D[]): boolean;
export function segmentsIntersect(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): boolean;
export function segmentIntersectsPolygon(a: Point2D, b: Point2D, polygon: Point2D[]): boolean;
```

### `src/engine/fireProtocol.ts` (Member 1)
```typescript
export function evaluateFireProtocol(vehicle: VehicleProfile, input: CrashInputState): FireProtocolOutput;
```

### `src/engine/solver.ts` (Member 1)
```typescript
export function solveExtricationPlan(vehicle: VehicleProfile, input: CrashInputState): ExtricationPlan;
```

### `src/vision/qrPlateScanner.ts` (Member 1)
```typescript
export function matchVehicleFromInput(rawText: string, vehicles: VehicleProfile[], plateMap?: Record<string, string>): VehicleProfile | null;
export function startQrScanner(elementId: string, onDecoded: (decodedText: string) => void, onError?: (err: string) => void): Promise<() => Promise<void>>;
```

### `src/audio/voiceCommander.ts` (Member 2)
```typescript
export type SupportedLang = 'en' | 'hi' | 'ml';
export function speakEmergencyPrompt(text: string, lang: SupportedLang): void;
export function stopSpeaking(): void;
```

---

## 5. Coordinate System & ISO 17840-1 Color Standard
- **SVG ViewBox:** `viewBox="0 0 1000 500"` — Top-down Indian Right-Hand-Drive (RHD) vehicle facing **LEFT**.
- **X-Axis Zones:**
  - Front bonnet: `x: 60..280`
  - Cabin: `x: 280..720`
  - Rear boot: `x: 720..940`
- **Y-Axis Zones (RHD India):**
  - Left side (Passenger side in RHD India): `y: 70..220`
  - Right side (Driver side in RHD India): `y: 280..430`
- **ISO 17840-1 Hex Colors:**
  - `hv_battery` / `hv_cable`: `#FFA500`
  - `lv_battery`: `#FFFF00`
  - `cng_tank` / `cng_line`: `#00B050`
  - `petrol_tank`: `#8B0000`
  - `airbag_inflator`: `#FF0000`
  - `pretensioner`: `#982B8F`
  - `boron_steel`: `#008080`

---

## 6. Exact Integration Merge Order into `main`
1. `feat/data-qa` → `main`
2. `feat/engine-vision` → `main` (run `npm test` against real 6 vehicle JSONs to confirm 0% hazard overlaps)
3. `feat/ui-audio-pwa` → `main` (delete `src/components/_devStub.ts`, swap 3 imports in `src/App.tsx`, run `npm run build`, deploy to Vercel)
4. `feat/docs-video` → `main` (add final `README.md` with verified benchmark table + `docs/DEMO_SCRIPT.md`)
