# Member 2 — Integration Rules & Stub-Swap Guide

To work 100% independently while Member 1 and Member 3 build in parallel, you MUST use a temporary local stub and isolate it in `src/App.tsx`.

---

## 1. Your Outgoing Export Contract (`src/audio/voiceCommander.ts`)
```typescript
export type SupportedLang = 'en' | 'hi' | 'ml';
export function speakEmergencyPrompt(text: string, lang: SupportedLang): void;
export function stopSpeaking(): void;
```

---

## 2. Temporary Stub Strategy (`src/components/_devStub.ts`)
Create `src/components/_devStub.ts` exporting:
- `STUB_VEHICLES: VehicleProfile[]` (2 mock vehicles: 1 EV, 1 CNG)
- `STUB_PLATE_MAP: Record<string, string>` (mapping `'KL-07-EV-2026'`, `'MH-12-CNG-4410'`, `'TN-09-ICNG-88'`)
- `stubSolveExtricationPlan(vehicle: VehicleProfile, input: CrashInputState): ExtricationPlan`
- `stubMatchVehicleFromInput(rawText: string, vehicles: VehicleProfile[], plateMap?: Record<string, string>): VehicleProfile | null`
- `stubStartQrScanner(elementId: string, onDecoded: (t: string) => void, onError?: (e: string) => void): Promise<() => Promise<void>>`

In `src/App.tsx`, wrap ONLY those imports in:
```typescript
// === MERGE SWAP ZONE ===
import {
  STUB_VEHICLES as VEHICLES,
  STUB_PLATE_MAP as DEMO_PLATE_MAP,
  stubSolveExtricationPlan as solveExtricationPlan,
  stubMatchVehicleFromInput as matchVehicleFromInput,
  stubStartQrScanner as startQrScanner,
} from './components/_devStub';
// =======================
```

---

## 3. Exact 2-Minute Post-Merge Swap (Step 3 of Integration)
After `feat/data-qa` and `feat/engine-vision` are merged into `main`:
1. Merge `feat/ui-audio-pwa` into `main` (or pull `main` into your branch).
2. Delete `src/components/_devStub.ts`.
3. Replace the `// === MERGE SWAP ZONE ===` block in `src/App.tsx` with:
```typescript
import { VEHICLES, DEMO_PLATE_MAP } from './data/vehicles';
import { solveExtricationPlan } from './engine/solver';
import { matchVehicleFromInput, startQrScanner } from './vision/qrPlateScanner';
```
4. Run `npx tsc --noEmit && npm run build && npm test`.
