# Member 1 — Basic Guidelines (Engine, Vision & Benchmarks)

**Role:** GPU #1 — Geometry Engine, Fire Protocol, Crash-Aware Solver, QR/Plate Vision & 160+ Scenario Safety Benchmarks  
**Branch:** `feat/engine-vision`

---

## 1. Setup & Branch Hygiene
```bash
git clone https://github.com/NIVEDITA-07/smart_xray.git
cd smart_xray
git checkout feat/engine-vision
npm install
```
Always verify you are on `feat/engine-vision` before coding:
```bash
git branch --show-current
```

---

## 2. Strict File Ownership
### You OWN (Create & Edit freely):
- `src/engine/geometry.ts`
- `src/engine/fireProtocol.ts`
- `src/engine/solver.ts`
- `src/engine/__fixtures__/sampleVehicle.ts`
- `src/vision/qrPlateScanner.ts`
- `benchmarks/verify_matrix.test.ts`

### You MUST NEVER Edit (Frozen or Owned by Others):
- `src/types/schema.ts` (Frozen contract)
- `package.json`, `tsconfig*.json`, `tailwind.config.js`
- `src/data/**`, `public/qr-test/**` (Member 3)
- `src/components/**`, `src/audio/**`, `src/App.tsx`, `vite.config.ts`, `index.html` (Member 2)
- `README.md`, `docs/**` (Member 4 / Shared Docs)

---

## 3. Coding Standards
- Pure TypeScript with zero side effects in `src/engine/` (no DOM, no `window`, no `localStorage`).
- All engine functions must be **deterministic** and **synchronous** (`< 1ms` execution per `solveExtricationPlan` call).
- Never use `any` or `@ts-ignore`.
- Verify before every commit:
  ```bash
  npx tsc --noEmit && npm test
  ```
