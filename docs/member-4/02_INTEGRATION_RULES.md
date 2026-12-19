# Member 4 — Integration Rules

You are **Step 4** (final polish) in the merge order (`feat/docs-video` → `main`).

---

## 1. Benchmark Table Integration
In `README.md`, include this exact placeholder comment where Member 1's real `npm test` output will go:
```markdown
<!-- BENCHMARK_TABLE_PLACEHOLDER -->
```
Once Member 1 runs `benchmarks/verify_matrix.test.ts` against the real 6 vehicle JSONs on `main`, paste that verified Markdown table directly in place of the placeholder. **Never fabricate or guess benchmark numbers.**

---

## 2. Exact Naming Consistency
Always refer to exact filenames, types, and demo plates from the frozen contract:
- Demo plates: `KL-07-EV-2026` (Tata Nexon EV), `MH-12-CNG-4410` (Maruti WagonR S-CNG), `TN-09-ICNG-88` (Tata Punch iCNG), `KA-01-MG-4032` (MG ZS EV), `DL-04-XUV-700` (Mahindra XUV700), `UP-16-RETRO-99` (Aftermarket Retrofit CNG).
- Opposite-Water Rule: `DO_NOT_SPRAY_WATER` (`100m`, PRD 104°C, 15–30 ft jet flame, 45° upwind) vs `USE_LARGE_WATER` (`30m` upwind smoke zone).
- Peel & Peek: `"PEEL & PEEK BEFORE EVERY CUT"`.
