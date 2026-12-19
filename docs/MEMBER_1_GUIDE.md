# Member 1 Build Guide — Engine, Vision & Benchmarks (GPU #1)

**Branch:** `feat/engine-vision`  
**Owned Paths:** `src/engine/**`, `src/vision/**`, `benchmarks/**`  
**AI Trigger Prompt:** *"Read GEMINI.md and docs/MEMBER_1_GUIDE.md, then build and test all my deliverables."*

---

## 1. Branch Setup & Push Commands
```bash
git checkout feat/engine-vision
# Work only inside src/engine/, src/vision/, benchmarks/
git add src/engine src/vision benchmarks
git commit -m "feat(engine-vision): implement geometry, fire protocol, crash-aware solver, QR scanner, and 160+ scenario safety audit"
git push -u origin feat/engine-vision
```

---

## 2. Deliverables & Exact Specifications

### A. `src/engine/geometry.ts`
Export exact functions:
- `pointInPolygon(pt: Point2D, polygon: Point2D[]): boolean` — Standard ray-casting algorithm.
- `segmentsIntersect(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): boolean` — Exact 2D segment-segment intersection (including collinear/endpoint boundary checks).
- `segmentIntersectsPolygon(a: Point2D, b: Point2D, polygon: Point2D[]): boolean` — Must return `true` if:
  1. Either endpoint `a` or `b` is inside `polygon`, OR
  2. Segment `a->b` intersects any edge of `polygon`, OR
  3. Any point along segment `a->b` is within an **8px safety margin** of any vertex/edge of `polygon` (e.g., distance from segment to polygon edges/vertices `<= 8`).

### B. `src/engine/fireProtocol.ts`
Export `evaluateFireProtocol(vehicle: VehicleProfile, input: CrashInputState): FireProtocolOutput`:
- **When `input.fireOrLeakActive === false`:** return `{ active: false, waterRule: 'STANDARD_FOAM', evacuationMeters: 0, headline: 'NO ACTIVE FIRE / LEAK', bullets: [], spokenAlert: { en: '', hi: '', ml: '' } }`.
- **Opposite-Water Rule when `input.fireOrLeakActive === true`:**
  - **CNG / Retrofit (`vehicle.fuelType === 'CNG_FACTORY' || vehicle.fuelType === 'CNG_TWIN' || vehicle.fuelType === 'RETROFIT_FALLBACK' || input.localCngRetrofitToggle`):**
    - `waterRule: 'DO_NOT_SPRAY_WATER'`
    - `evacuationMeters: 100`
    - `headline`: Clear command: `DO NOT SPRAY WATER — CNG FIRE / LEAK`
    - `bullets`: Must include:
      1. **100m evacuation perimeter** immediately.
      2. **PRD 104°C cooling blast warning** (thermal pressure relief device vents high-velocity gas).
      3. **15–30 ft jet flame** hazard (direction based on `vehicle.prdVentDirection`).
      4. **45° upwind approach** only; never approach directly from rear/vent axis; let gas burn off or shut manual valve if safe.
    - `spokenAlert`: Short, urgent `en`, `hi`, `ml` voice alerts.
  - **EV / Hybrid (`vehicle.fuelType === 'EV' || vehicle.fuelType === 'HYBRID'`):**
    - `waterRule: 'USE_LARGE_WATER'`
    - `evacuationMeters: 30`
    - `headline`: `USE CONTINUOUS LARGE-VOLUME WATER — EV THERMAL RUNAWAY`
    - `bullets`: Must include:
      1. **30m upwind toxic smoke & HF gas zone**.
      2. **Continuous large-volume water** flood to cool battery pack.
      3. **Do NOT breach or puncture** the HV battery pack.
    - `spokenAlert`: Short, urgent `en`, `hi`, `ml` voice alerts.

### C. `src/engine/solver.ts`
Export `solveExtricationPlan(vehicle: VehicleProfile, input: CrashInputState): ExtricationPlan`:
1. **Conservative Retrofit Injection:** If `input.localCngRetrofitToggle` is `true` (or `vehicle.fuelType === 'RETROFIT_FALLBACK'`), inject **3 conservative red hazard polygons** (`cng_tank` in boot `x: 730..910, y: 120..380`, `cng_line` underbody `x: 240..760, y: 225..275`, and `cng_line` firewall/engine bay `x: 160..260, y: 140..360`) into `effectiveHazards` and set `isConservativeFallback = true`.
2. **Priority Shutoff Promotion:** Sort `vehicle.shutoffs` by `priority` (1 → 2 → 3). A shutoff is **blocked** if:
   - `input.damagedZones.includes(shutoff.accessZone)`, OR
   - Ground-pinned by orientation: `input.orientation === 'side_left' && shutoff.accessZone === 'left'`, `input.orientation === 'side_right' && shutoff.accessZone === 'right'`, `input.orientation === 'inverted' && shutoff.accessZone === 'roof'`.
   - Select the highest-priority unblocked shutoff as `activeShutoff`. If Priority 1 was blocked and a backup was promoted (or all are blocked), set `shutoffBlockedWarning` explaining why.
3. **Maneuver Hard-Rejection & Scoring:**
   - Filter `vehicle.maneuvers`:
     - Hard-reject if `maneuver.blockedOnOrientations.includes(input.orientation)`.
     - Hard-reject if any `zone` in `maneuver.requiredZonesClear` is in `input.damagedZones` or ground-pinned by `input.orientation`.
     - Hard-reject if **any** `CutLine` in `maneuver.cutSequence` intersects **any** lethal hazard polygon (`hv_battery`, `hv_cable`, `cng_tank`, `cng_line`, `petrol_tank`, `airbag_inflator`, `pretensioner`) in `effectiveHazards` using `segmentIntersectsPolygon` from `geometry.ts`.
   - Score remaining safe maneuvers:
     - Strongly prefer maneuvers where `maneuver.targetSeats.includes(input.trappedSeat)`.
     - Prefer fewer cuts (`cutSequence.length`).
     - If `input.toolClass === 'basic_cutter'`, penalize maneuvers containing `'boron'` steel cuts.
   - **Extreme-Crush Fallback:** If all maneuvers are rejected, set `selectedManeuver = null`, `orderedCuts = []`, `isConservativeFallback = true`, and include an explicit extreme-crush manual spread/peel warning in `safetyLocks` and `spokenScript`.
4. **Boron Tool Warning:** If any cut in `orderedCuts` has `steelGrade === 'boron'` and `input.toolClass === 'basic_cutter'`, set `boronToolWarning` (e.g., `"BORON STEEL DETECTED — Basic cutter may fail; use heavy hydraulic spreader/ram or alternate relief cut."`).
5. **Mandatory `safetyLocks`:** Always include at least 3 locks, always starting with `"PEEL & PEEK BEFORE EVERY CUT"`, plus capacitor wait reminder (if `activeShutoff?.waitSeconds > 0`) and orientation/stabilization lock.
6. **Concise Walkie-Talkie `spokenScript`:** `< 25 words` each in `en`, `hi`, and `ml` summarizing: Shutoff action + Safe Maneuver / Cut sequence + Peel & Peek.

### D. `src/vision/qrPlateScanner.ts`
Export exact functions:
- `matchVehicleFromInput(rawText: string, vehicles: VehicleProfile[], plateMap?: Record<string, string>): VehicleProfile | null`
  - Normalize input (trim, uppercase).
  - Check `plateMap` exact or prefix match → find matching `vehicle.id`.
  - Check `vehicle.qrCodes` case-insensitive substring/exact match.
  - Check `vehicle.id` or `vehicle.name` keyword match (e.g., `"nexon"`, `"wagon"`, `"punch"`, `"zs"`, `"xuv"`, `"retrofit"`).
- `startQrScanner(elementId: string, onDecoded: (decodedText: string) => void, onError?: (err: string) => void): Promise<() => Promise<void>>`
  - Uses `Html5Qrcode` from `html5-qrcode` to start camera scanning on `elementId` (`facingMode: "environment"`), returning a clean async stop/cleanup function.

### E. `src/engine/__fixtures__/sampleVehicle.ts` & `benchmarks/verify_matrix.test.ts`
- Create `src/engine/__fixtures__/sampleVehicle.ts` with 2–3 representative mock `VehicleProfile` fixtures (EV, CNG, Retrofit) so your tests run independently before Member 3 merges.
- Create `benchmarks/verify_matrix.test.ts` (Vitest) testing **160+ scenarios** (combinations of vehicles × damagedZones × orientations × trappedSeats × toolClass × localCngRetrofitToggle × fireOrLeakActive):
  - Assert **0% hazard-cut intersections** across all selected maneuvers.
  - Assert **100% backup shutoff promotion** when primary `accessZone` is damaged or ground-pinned.
  - Assert **100% CNG No-Water enforcement** (`DO_NOT_SPRAY_WATER` + `100m`) and **100% EV Large-Water enforcement** (`USE_LARGE_WATER` + `30m`).
  - Print a clean **Markdown benchmark summary table** to stdout so Member 4 can paste it into `README.md`.

---

## 3. Verification Commands
```bash
npx tsc --noEmit && npm test
```
Both MUST pass with 0 errors before pushing `feat/engine-vision`.
