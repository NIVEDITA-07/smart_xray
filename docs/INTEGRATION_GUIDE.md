# Smart X-Ray — Team Integration & Zero-Conflict Collaboration Guide

This guide guarantees that all 4 team members (and their AI coding agents) can build **100% independently** on separate laptops and merge into `main` with **ZERO merge conflicts** and **ZERO broken imports**.

---

## 1. Golden Rules of Zero-Conflict Collaboration
1. **Strict Folder Ownership:** Never create, edit, or delete any file outside your assigned folders.
2. **Frozen Files (Read-Only for Everyone):**
   - `src/types/schema.ts`
   - `package.json`, `package-lock.json`
   - `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
   - `tailwind.config.js`
   - `GEMINI.md`, `AGENTS.md`, `.cursorrules`, `CONTRIBUTING.md`
   - `docs/A_TO_Z_PROJECT_GUIDE.md`, `docs/INTEGRATION_GUIDE.md`, `docs/MEMBER_*_GUIDE.md`, `docs/member-*/`
3. **Branch Isolation:** Never commit directly to `main`. Always commit to your own `feat/*` branch:
   - Member 1 → `feat/engine-vision`
   - Member 2 → `feat/ui-audio-pwa`
   - Member 3 → `feat/data-qa`
   - Member 4 → `feat/docs-video`

---

## 2. Frozen Cross-Module Export Contracts
Because Member 1, Member 2, and Member 3 are coding in parallel, these exact file paths, function names, parameter types, and return types are **locked**:

| Producer | File Path | Exact Exports | Consumer |
| :--- | :--- | :--- | :--- |
| **Member 3** | `src/data/vehicles/index.ts` | `export const VEHICLES: VehicleProfile[];`<br>`export const DEMO_PLATE_MAP: Record<string, string>;` | Member 1 (`benchmarks/`), Member 2 (`App.tsx`) |
| **Member 1** | `src/engine/geometry.ts` | `pointInPolygon(pt, polygon)`<br>`segmentsIntersect(p1, p2, p3, p4)`<br>`segmentIntersectsPolygon(a, b, polygon)` | Member 1 (`solver.ts`, `benchmarks/`) |
| **Member 1** | `src/engine/fireProtocol.ts` | `evaluateFireProtocol(vehicle, input): FireProtocolOutput` | Member 1 (`solver.ts`), Member 2 (`App.tsx` via solver) |
| **Member 1** | `src/engine/solver.ts` | `solveExtricationPlan(vehicle, input): ExtricationPlan` | Member 2 (`App.tsx`) |
| **Member 1** | `src/vision/qrPlateScanner.ts` | `matchVehicleFromInput(rawText, vehicles, plateMap?)`<br>`startQrScanner(elementId, onDecoded, onError?)` | Member 2 (`QrScannerModal.tsx`, `App.tsx`) |
| **Member 2** | `src/audio/voiceCommander.ts` | `export type SupportedLang = 'en' \| 'hi' \| 'ml';`<br>`speakEmergencyPrompt(text, lang)`<br>`stopSpeaking()` | Member 2 (`App.tsx`, `GloveActionBar.tsx`) |

---

## 3. How Independent Development Works (Stubs & Fixtures)
- **Member 1** does NOT wait for Member 3's 6 JSONs. Member 1 creates `src/engine/__fixtures__/sampleVehicle.ts` to test `geometry.ts`, `fireProtocol.ts`, `solver.ts`, and `verify_matrix.test.ts` immediately.
- **Member 2** does NOT wait for Member 1 or Member 3. Member 2 creates `src/components/_devStub.ts` and isolates stub imports inside `// === MERGE SWAP ZONE ===` in `src/App.tsx`.
- **Member 3** does NOT need Member 1 or Member 2. Member 3 validates all 6 JSONs + `index.ts` against `src/types/schema.ts` using `npx tsc --noEmit`.
- **Member 4** does NOT need code builds. Member 4 writes `README.md` (with `<!-- BENCHMARK_TABLE_PLACEHOLDER -->`) and `docs/DEMO_SCRIPT.md`.

---

## 4. Exact Merge Order & Integration Checklist

### Step 1: Merge Member 3 (`feat/data-qa` → `main`)
```bash
git checkout main
git pull origin main
git merge --no-ff origin/feat/data-qa
npx tsc --noEmit
git push origin main
```
**Verify:** All 6 `.json` files + `src/data/vehicles/index.ts` + `public/qr-test/rescue-qr-sheet.html` compile cleanly.

### Step 2: Merge Member 1 (`feat/engine-vision` → `main`)
```bash
git checkout main
git pull origin main
git merge --no-ff origin/feat/engine-vision
npx tsc --noEmit
npm test
git push origin main
```
**Critical Post-Merge Check:** Update `benchmarks/verify_matrix.test.ts` (if it was using fixtures) to also run against the real `VEHICLES` from `src/data/vehicles/index.ts`. Verify **0% hazard-cut intersections** across all 6 real Indian vehicles! Copy the printed Markdown benchmark table.

### Step 3: Merge Member 2 (`feat/ui-audio-pwa` → `main`)
```bash
git checkout main
git pull origin main
git merge --no-ff origin/feat/ui-audio-pwa
```
Now perform the **2-Minute Integration Swap**:
1. Delete `src/components/_devStub.ts`.
2. Open `src/App.tsx` and replace `// === MERGE SWAP ZONE ===` with real imports:
   ```typescript
   import { VEHICLES, DEMO_PLATE_MAP } from './data/vehicles';
   import { solveExtricationPlan } from './engine/solver';
   import { matchVehicleFromInput, startQrScanner } from './vision/qrPlateScanner';
   ```
3. Run:
   ```bash
   npx tsc --noEmit
   npm run build
   npm test
   ```
4. Commit and push to `main`:
   ```bash
   git add -A
   git commit -m "chore(integration): wire Member 2 UI to real Member 1 engine and Member 3 vehicle data"
   git push origin main
   ```

### Step 4: Merge Member 4 (`feat/docs-video` → `main`)
```bash
git checkout main
git pull origin main
git merge --no-ff origin/feat/docs-video
```
Paste Member 1's real `npm test` Markdown benchmark table into `README.md` at `<!-- BENCHMARK_TABLE_PLACEHOLDER -->`, commit, and push `main`.

---

## 5. Emergency Conflict Resolution Helpline
- **If `npm run build` fails after merge:** Check `src/types/schema.ts` — nobody should have modified it. Ensure Member 2 deleted `_devStub.ts` and swapped imports in `App.tsx`.
- **If `benchmarks/verify_matrix.test.ts` reports a hazard overlap on a real vehicle JSON:** Member 3 adjusts the offending `CutLine` coordinates in that vehicle's `.json` so it has `>= 10px` clearance from all lethal `HazardPolygon`s, then re-run `npm test`.
- **If two members accidentally touched the same file:** Keep the file from its **Owner** in the Ownership Matrix (`GEMINI.md` Section 3).
