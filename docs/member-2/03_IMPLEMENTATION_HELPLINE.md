# Member 2 — Implementation Helpline & A–Z Blueprint

## 1. `src/audio/voiceCommander.ts`
- Map `SupportedLang`: `'en'` → `'en-IN'`, `'hi'` → `'hi-IN'`, `'ml'` → `'ml-IN'`.
- Always call `window.speechSynthesis.cancel()` before `speak()` so rapid button taps never overlap audio.
- Guard `typeof window === 'undefined' || !('speechSynthesis' in window)` so SSR/Vitest never crashes.

## 2. `src/components/VehiclePicker.tsx` (Screen 1 — <5s Selection)
- Prominent **Scan QR / Plate** button at top (`min-h-[56px]`).
- **Fuel Filter Chips** (`ALL`, `EV`, `CNG`, `HYBRID`) + large Vehicle Model cards (`min-h-[64px]`).
- **Local CNG Kit** toggle (`localCngRetrofitToggle`) clearly visible.
- **Unlisted Wreck / Fallback** card that selects the `RETROFIT_FALLBACK` vehicle.

## 3. `src/components/QrScannerModal.tsx`
- Renders `<div id="smart-xray-qr-reader" className="w-full min-h-[240px]" />` and calls `startQrScanner` on mount, cleaning up the returned stop function on unmount.
- Includes **Instant Offline Demo Plate Chips**: `KL-07-EV-2026`, `MH-12-CNG-4410`, `TN-09-ICNG-88` + manual plate/QR input box so demos work even without a webcam.

## 4. `src/components/XRayCanvas.tsx` (`viewBox="0 0 1000 500"`)
- Top-down Indian **RHD** car silhouette facing **LEFT**:
  - Front bonnet (`x: 60..280`), Cabin (`x: 280..720`), Rear boot (`x: 720..940`).
  - Left = Passenger (`y: 70..220`), Right = Driver (`y: 280..430`).
- **Interactive Damage Zones:** Clicking `front`, `rear`, `left`, `right`, or `roof` toggles that zone in `damagedZones` (highlight damaged zones in semi-transparent red/amber).
- **Interactive Seat Icons:** Clicking `driver_rhd`, `front_pass`, `rear_left`, `rear_right` sets `trappedSeat`.
- **Two Rendering Modes (1-tap toggle):**
  - `TRAFFIC LIGHT` (Default):
    - `activeShutoff` = Flashing Yellow target + `actionShort` callout.
    - `effectiveHazards` = Glowing Red No-Cut polygons.
    - `orderedCuts` = Pulsing Green Dashed lines with numbered `1`, `2`, `3` badges.
  - `ISO 17840 FULL`:
    - Renders each `HazardPolygon` using its exact `h.isoColor` hex.
- **Status Banners:** Show `orientation` badge, `shutoffBlockedWarning` banner (when primary shutoff is blocked), and `boronToolWarning` banner.

## 5. `src/components/FireBlastOverlay.tsx`
- Only visible when `fireProtocol.active === true` (with a clear dismiss/toggle button).
- If `waterRule === 'DO_NOT_SPRAY_WATER'`: Red emergency screen, `DO NOT SPRAY WATER`, animated `100m` blast ring SVG, PRD jet-flame cone, 45° upwind approach arrow, and bullets.
- If `waterRule === 'USE_LARGE_WATER'`: Blue/Cyan emergency screen, `CONTINUOUS LARGE VOLUME WATER`, `30m` upwind smoke zone, and bullets.

## 6. `src/components/PeelPeekBanner.tsx` & `GloveActionBar.tsx`
- `PeelPeekBanner`: Sticky amber warning strip showing `plan.safetyLocks` + `"PEEL & PEEK BEFORE EVERY CUT • OFFICER IN CHARGE DECIDES"` footer.
- `GloveActionBar`: 4 giant `min-h-[60px]` bottom buttons:
  1. `CAR FLIPPED` (cycles `upright` → `side_left` → `side_right` → `inverted`)
  2. `LOCAL CNG KIT` (toggles `localCngRetrofitToggle`)
  3. `FIRE / HISS / SMOKE` (toggles `fireOrLeakActive`)
  4. `REPEAT VOICE` (calls `speakEmergencyPrompt`)

## 7. `vite.config.ts` (PWA Offline Mode)
- Configure `VitePWA({ registerType: 'autoUpdate', workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'] }, manifest: { ... } })`.
- Note: In `src/App.tsx`, track `navigator.onLine` via `online`/`offline` window events to show `OFFLINE CACHE READY` / `100% OFFLINE ACTIVE` badge.
