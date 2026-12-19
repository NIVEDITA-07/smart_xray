# Member 3 — Basic Guidelines (Vehicle Data, QR Deck & QA)

**Role:** Core i3 — 6 Indian Vehicle ISO 17840 JSON Profiles, `DEMO_PLATE_MAP`, Printable Rescue QR Sheet & Data QA  
**Branch:** `feat/data-qa`

---

## 1. Setup & Branch Hygiene
You are already on `feat/data-qa` in the master workspace (or on another machine):
```bash
git checkout feat/data-qa
git branch --show-current
```

> **Core i3 Performance Tip:** You only author JSON, TypeScript exports, and a static HTML page. Do **NOT** run `vite` dev server if your laptop is low-RAM — just run `npx tsc --noEmit` to validate every JSON and TypeScript export.

---

## 2. Strict File Ownership
### You OWN (Create & Edit freely):
- `src/data/vehicles/tata_nexon_ev.json`
- `src/data/vehicles/maruti_wagonr_scng.json`
- `src/data/vehicles/tata_punch_icng.json`
- `src/data/vehicles/mg_zs_iso.json`
- `src/data/vehicles/mahindra_xuv700_suv.json`
- `src/data/vehicles/retrofit_cng_fallback.json`
- `src/data/vehicles/index.ts`
- `public/qr-test/rescue-qr-sheet.html`

### You MUST NEVER Edit (Frozen or Owned by Others):
- `src/types/schema.ts` (Frozen contract)
- `package.json`, `tsconfig*.json`, `tailwind.config.js`
- `src/engine/**`, `src/vision/**`, `benchmarks/**` (Member 1)
- `src/components/**`, `src/audio/**`, `src/App.tsx`, `vite.config.ts` (Member 2)
- `README.md`, `docs/**` (Member 4 / Shared Docs)
