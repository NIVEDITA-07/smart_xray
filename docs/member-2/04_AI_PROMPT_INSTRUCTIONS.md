# Member 2 — AI Prompt Instructions

## Primary Build Prompt (Copy & Paste)
> Read `GEMINI.md`, `src/types/schema.ts`, and all files in `docs/member-2/` (`01_BASIC_GUIDELINES.md`, `02_INTEGRATION_RULES.md`, `03_IMPLEMENTATION_HELPLINE.md`). Confirm we are on branch `feat/ui-audio-pwa`. Do NOT edit any file outside `src/components/`, `src/audio/`, `src/App.tsx`, `src/index.css`, `vite.config.ts`, and `index.html`. Use a **Professional Minimal Classy White Mode** (`#F8FAFC` background, `#FFFFFF` elevated cards, `#E2E8F0` crisp borders, `#0F172A` high-contrast slate typography, clean semantic rescue accents, and `>= 56px` glove-ready touch targets). Now implement:
> 1. `src/components/_devStub.ts` (isolated temporary stub for independent build)
> 2. `src/audio/voiceCommander.ts`
> 3. `src/components/VehiclePicker.tsx`
> 4. `src/components/QrScannerModal.tsx`
> 5. `src/components/XRayCanvas.tsx` (1000×500 RHD top-down SVG facing LEFT, Traffic Light + ISO 17840 modes)
> 6. `src/components/FireBlastOverlay.tsx`
> 7. `src/components/PeelPeekBanner.tsx` & `src/components/GloveActionBar.tsx`
> 8. `src/App.tsx` (with `// === MERGE SWAP ZONE ===` clearly marked), `src/index.css`, `index.html`, and `vite.config.ts` (PWA precaching)
>
> Run `npx tsc --noEmit && npm run build` and verify 0 errors.

---

## Post-Merge Swap Prompt (After Member 1 & Member 3 Merge into `main`)
> We have merged `feat/data-qa` and `feat/engine-vision` into `main`. Delete `src/components/_devStub.ts`, update `src/App.tsx` to replace the `// === MERGE SWAP ZONE ===` imports with the real imports from `./data/vehicles`, `./engine/solver`, and `./vision/qrPlateScanner`, then run `npx tsc --noEmit && npm run build && npm test`.
