# Member 1 — Implementation Helpline & A–Z Blueprint

## 1. `src/engine/geometry.ts` — Exact Math & Edge Cases
- **`pointInPolygon(pt, polygon)`**:
  - Guard: if `polygon.length < 3`, return `false`.
  - Standard ray-casting along `+X`: toggle `inside` when `(yi > y) !== (yj > y)` and `x < ((xj - xi) * (y - yi)) / (yj - yi) + xi`.
- **`segmentsIntersect(p1, p2, p3, p4)`**:
  - Use orientation (`ccw` / cross product) + `onSegment` collinear bounding-box check so touching endpoints or collinear overlaps return `true`.
- **`segmentIntersectsPolygon(a, b, polygon)`**:
  - Return `true` if `pointInPolygon(a, polygon)` or `pointInPolygon(b, polygon)`.
  - Return `true` if `segmentsIntersect(a, b, polygon[i], polygon[j])` for any edge `(i, j)`.
  - **8px Safety Buffer:** Compute minimum point-to-segment distance between:
    - Each polygon vertex and segment `a->b`, AND
    - Endpoints `a`, `b` and each polygon edge.
    - If `minDist <= 8`, return `true`.

---

## 2. `src/engine/fireProtocol.ts` — Opposite-Water Rule
- When `!input.fireOrLeakActive`:
  - Return `{ active: false, waterRule: 'STANDARD_FOAM', evacuationMeters: 0, headline: 'NO ACTIVE FIRE / LEAK', bullets: [], spokenAlert: { en: '', hi: '', ml: '' } }`.
- When `input.fireOrLeakActive` is `true`:
  - **CNG / Retrofit** (`['CNG_FACTORY', 'CNG_TWIN', 'RETROFIT_FALLBACK'].includes(vehicle.fuelType) || input.localCngRetrofitToggle`):
    - `waterRule: 'DO_NOT_SPRAY_WATER'`, `evacuationMeters: 100`
    - `headline: 'DO NOT SPRAY WATER — CNG FIRE / GAS LEAK'`
    - `bullets`:
      - `'Evacuate all personnel & bystanders 100 meters immediately'`
      - `'PRD thermal relief vents at 104°C — expect 15–30 ft jet flame'`
      - `'Approach ONLY at 45° upwind angle — never from rear/vent axis'`
      - `'Do NOT use water spray; let controlled gas burn or close manual valve if safe'`
    - `spokenAlert`: Concise urgent `en`, `hi`, `ml` warnings.
  - **EV / Hybrid** (`vehicle.fuelType === 'EV' || vehicle.fuelType === 'HYBRID'`):
    - `waterRule: 'USE_LARGE_WATER'`, `evacuationMeters: 30`
    - `headline: 'USE CONTINUOUS LARGE-VOLUME WATER — EV THERMAL RUNAWAY'`
    - `bullets`:
      - `'Establish 30m upwind exclusion zone (toxic HF / battery smoke)'`
      - `'Apply continuous large-volume water to cool HV battery pack'`
      - `'Do NOT puncture, pry, or breach the HV battery casing'`
    - `spokenAlert`: Concise urgent `en`, `hi`, `ml` warnings.
  - **Petrol / Boron SUV** (`vehicle.fuelType === 'PETROL_BORON'`):
    - `waterRule: 'STANDARD_FOAM'`, `evacuationMeters: 20`
    - `headline: 'PETROL / BORON FIRE — USE STANDARD FOAM & 20M PERIMETER'`
    - `bullets`: Standard AFFF/foam suppression, 20m perimeter, watch for undeployed gas struts/inflators.
    - `spokenAlert`: Concise `en`, `hi`, `ml` warnings.

---

## 3. `src/engine/solver.ts` — Crash-Aware Extrication Logic
1. **Conservative Retrofit Hazards:**
   - Start with `effectiveHazards = [...vehicle.hazards]`.
   - If `input.localCngRetrofitToggle || vehicle.fuelType === 'RETROFIT_FALLBACK'`, inject 3 conservative `HazardPolygon`s (`cng_tank` boot, `cng_line` underbody, `cng_line` firewall) and set `isConservativeFallback = true`.
2. **Shutoff Promotion:**
   - Helper `isZoneBlocked(zone, input)`:
     - `input.damagedZones.includes(zone)` OR
     - `(input.orientation === 'side_left' && zone === 'left')` OR
     - `(input.orientation === 'side_right' && zone === 'right')` OR
     - `(input.orientation === 'inverted' && zone === 'roof')`.
   - Sort `[...vehicle.shutoffs].sort((a, b) => a.priority - b.priority)`.
   - Pick first shutoff where `!isZoneBlocked(s.accessZone, input)`.
   - If Priority 1 was skipped, set `shutoffBlockedWarning = 'Primary shutoff blocked — promoted Backup Priority X shutoff.'`.
   - If all shutoffs are blocked, `activeShutoff = null` and `shutoffBlockedWarning = 'ALL shutoffs blocked by crash damage/orientation — treat vehicle as LIVE.'`.
3. **Lethal Hazard Filter:**
   - Lethal types: `['hv_battery', 'hv_cable', 'cng_tank', 'cng_line', 'petrol_tank', 'airbag_inflator', 'pretensioner']`.
   - For each `maneuver` in `vehicle.maneuvers`:
     - Reject if `maneuver.blockedOnOrientations.includes(input.orientation)`.
     - Reject if `maneuver.requiredZonesClear.some(z => isZoneBlocked(z, input))`.
     - Map `maneuver.cutSequence` to `CutLine` objects; reject if any `CutLine` is missing OR `isZoneBlocked(cut.accessZone, input)` OR `lethalHazards.some(h => segmentIntersectsPolygon(cut.start, cut.end, h.points))`.
4. **Scoring Safe Maneuvers:**
   - `+100` if `maneuver.targetSeats.includes(input.trappedSeat)`.
   - `-5 * maneuver.cutSequence.length` (fewer cuts = faster extrication).
   - `-30` if `input.toolClass === 'basic_cutter'` and any cut has `steelGrade === 'boron'`.
5. **Extreme-Crush Fallback:**
   - If 0 safe maneuvers remain: `selectedManeuver = null`, `orderedCuts = []`, `isConservativeFallback = true`, add `"EXTREME CRUSH: NO SAFE HYDRAULIC CUT — USE SPREADER / MANUAL PEEL ONLY"` to `safetyLocks`.
6. **Mandatory `safetyLocks` & `<25 word` `spokenScript`:**
   - `safetyLocks` MUST always include:
     - `"PEEL & PEEK BEFORE EVERY CUT: Strip interior trim first"`
     - `"5-10-20 AIRBAG STANDOFF: Assume undeployed inflators are live"`
     - `"HV/CNG RESIDUAL RISK: Officer-in-Charge makes final call"`
   - `spokenScript` in `en`, `hi`, `ml` must be `< 25 words` each.

---

## 4. `src/vision/qrPlateScanner.ts` — Troubleshooting
- `Html5Qrcode` camera start may fail in headless/test environments or without HTTPS/camera permission — wrap `start()` in `try/catch`, call `onError(String(err))`, and return a safe no-op `async () => {}` cleanup function.
- `matchVehicleFromInput` must trim whitespace, uppercase, check `plateMap?.[normalized]`, check `vehicle.qrCodes`, and fallback to keyword matching (`nexon`, `wagon`, `punch`, `zs`, `mg`, `xuv`, `retrofit`).

---

## 5. `benchmarks/verify_matrix.test.ts` — 160+ Scenario Audit
- Generate Cartesian product across fixtures (`3+ vehicles × 5 damage states × 4 orientations × 2 fire states × 2 tool classes` = `120–240+` scenarios).
- Assert:
  1. `0` hazard-cut intersections in any selected maneuver.
  2. `100%` backup shutoff promotion when primary zone is damaged/pinned.
  3. `100%` CNG `DO_NOT_SPRAY_WATER` (`100m`) and EV `USE_LARGE_WATER` (`30m`) accuracy.
- Print a Markdown summary table with `console.log`.
