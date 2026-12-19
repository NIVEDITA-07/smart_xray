# Member 3 — AI Prompt Instructions

## Primary Build Prompt (Copy & Paste)
> Read `GEMINI.md`, `src/types/schema.ts`, and all files in `docs/member-3/` (`01_BASIC_GUIDELINES.md`, `02_INTEGRATION_RULES.md`, `03_IMPLEMENTATION_HELPLINE.md`). Confirm we are on branch `feat/data-qa`. Do NOT edit any file outside `src/data/` and `public/qr-test/`. Now implement:
> 1. `src/data/vehicles/tata_nexon_ev.json`
> 2. `src/data/vehicles/maruti_wagonr_scng.json`
> 3. `src/data/vehicles/tata_punch_icng.json`
> 4. `src/data/vehicles/mg_zs_iso.json`
> 5. `src/data/vehicles/mahindra_xuv700_suv.json`
> 6. `src/data/vehicles/retrofit_cng_fallback.json`
> 7. `src/data/vehicles/index.ts` (exporting `VEHICLES` and `DEMO_PLATE_MAP`)
> 8. `public/qr-test/rescue-qr-sheet.html` (printable offline QR stickers for all 6 vehicles)
>
> Ensure every safe `CutLine` has >= 12px clearance from all lethal hazard polygons, and run `npx tsc --noEmit` until it passes with exit code 0.

---

## Post-QA Fix Prompt (If Member 1's `verify_matrix` Finds Any Overlap)
> Member 1's `verify_matrix.test.ts` reported a hazard-cut overlap on `<vehicle_id>` at `<cutLine_id>`. Adjust the `CutLine` coordinates in `src/data/vehicles/<vehicle_id>.json` so it has >= 12px clearance from all lethal hazard polygons, then run `npx tsc --noEmit`.
