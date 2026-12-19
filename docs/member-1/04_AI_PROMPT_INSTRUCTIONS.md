# Member 1 — AI Prompt Instructions

## Primary Build Prompt (Copy & Paste)
> Read `GEMINI.md`, `src/types/schema.ts`, and all files in `docs/member-1/` (`01_BASIC_GUIDELINES.md`, `02_INTEGRATION_RULES.md`, `03_IMPLEMENTATION_HELPLINE.md`). Confirm we are on branch `feat/engine-vision`. Do NOT edit any file outside `src/engine/`, `src/vision/`, and `benchmarks/`. Now implement:
> 1. `src/engine/geometry.ts`
> 2. `src/engine/fireProtocol.ts`
> 3. `src/engine/solver.ts`
> 4. `src/vision/qrPlateScanner.ts`
> 5. `src/engine/__fixtures__/sampleVehicle.ts`
> 6. `benchmarks/verify_matrix.test.ts` (160+ scenarios, printing a Markdown benchmark summary table)
>
> Run `npx tsc --noEmit && npm test` and fix any issues until all tests pass with 0 errors.

---

## Post-Merge Benchmark Prompt (After Member 3 Merges `feat/data-qa` into `main`)
> We have merged `feat/data-qa` into `main`. Update `benchmarks/verify_matrix.test.ts` so it also runs the full scenario matrix against `VEHICLES` from `src/data/vehicles/index.ts`. Run `npx tsc --noEmit && npm test` and verify 0% hazard-cut intersections across all 6 real Indian vehicles. Print the Markdown benchmark table so Member 4 can paste it into `README.md`.
