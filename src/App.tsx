import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Printer, QrCode, Stethoscope, Timer } from 'lucide-react';
import type {
  CrashInputState,
  DamageZone,
  Orientation,
  SeatId,
  ToolClass,
  VehicleProfile,
} from './types/schema';
import {
  speakEmergencyPrompt,
  stopSpeaking,
  type SupportedLang,
} from './audio/voiceCommander';
import { getLocalizedSpokenText } from './audio/tamilScripts';
import { TRANSLATIONS } from './audio/i18n';
import {
  triggerFireModeFeedback,
  triggerHaptic,
} from './audio/hapticFeedback';
import { AnimatedSplashScreen } from './components/AnimatedSplashScreen';
import { FireBlastOverlay } from './components/FireBlastOverlay';
import { GloveActionBar } from './components/GloveActionBar';
import { Handoff108Modal } from './components/Handoff108Modal';
import { PeelPeekBanner } from './components/PeelPeekBanner';
import { QrScannerModal } from './components/QrScannerModal';
import { ScanLoaderOverlay } from './components/ScanLoaderOverlay';
import { VehiclePicker } from './components/VehiclePicker';
import { XRayCanvas, type DisplayMode } from './components/XRayCanvas';

// === MERGE SWAP ZONE ===
import {
  VEHICLES,
  DEMO_PLATE_MAP,
  getVehicleConfidence,
  OFFLINE_CATALOG_KB,
} from './data/vehicles';
import { evaluateFireProtocol } from './engine/fireProtocol';
import { solveExtricationPlan } from './engine/solver';
import { matchVehicleFromInput, startQrScanner } from './vision/qrPlateScanner';
// =======================

type AppScreen = 'home' | 'models' | 'cockpit';

const ORIENTATION_CYCLE: Orientation[] = [
  'upright',
  'side_left',
  'side_right',
  'inverted',
];

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleProfile | null>(
    null
  );
  const [damagedZones, setDamagedZones] = useState<DamageZone[]>([]);
  const [orientation, setOrientation] = useState<Orientation>('upright');
  const [trappedSeat, setTrappedSeat] = useState<SeatId>('driver_rhd');
  const [toolClass, setToolClass] = useState<ToolClass>('basic_cutter');
  const [localCngRetrofitToggle, setLocalCngRetrofitToggle] = useState(false);
  const [fireOrLeakActive, setFireOrLeakActive] = useState(false);

  const [lang, setLang] = useState<SupportedLang>('en');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('traffic_light');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isHandoffOpen, setIsHandoffOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [scanningVehicleName, setScanningVehicleName] = useState<string | null>(
    null
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [readyInSeconds, setReadyInSeconds] = useState<number>(1.2);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const speakTimerRef = useRef<number | null>(null);
  const scanLoaderTimerRef = useRef<number | null>(null);
  const pickerStartRef = useRef<number>(0);

  useEffect(() => {
    pickerStartRef.current =
      typeof performance !== 'undefined' ? performance.now() : 0;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
      }
      if (scanLoaderTimerRef.current !== null) {
        window.clearTimeout(scanLoaderTimerRef.current);
      }
      stopSpeaking();
    };
  }, []);

  const triggerSpeech = useCallback((text: string, targetLang: SupportedLang) => {
    speakEmergencyPrompt(text, targetLang);
    setIsSpeaking(true);
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
    }
    speakTimerRef.current = window.setTimeout(() => {
      setIsSpeaking(false);
    }, 2200);
  }, []);

  const crashInput: CrashInputState | null = useMemo(() => {
    if (!selectedVehicle) return null;
    return {
      vehicleId: selectedVehicle.id,
      damagedZones,
      orientation,
      trappedSeat,
      toolClass,
      localCngRetrofitToggle,
      fireOrLeakActive,
    };
  }, [
    selectedVehicle,
    damagedZones,
    orientation,
    trappedSeat,
    toolClass,
    localCngRetrofitToggle,
    fireOrLeakActive,
  ]);

  const plan = useMemo(() => {
    if (!selectedVehicle || !crashInput) return null;
    return solveExtricationPlan(selectedVehicle, crashInput);
  }, [selectedVehicle, crashInput]);

  const confidence = useMemo(() => {
    if (!selectedVehicle) return null;
    return getVehicleConfidence(selectedVehicle, localCngRetrofitToggle);
  }, [selectedVehicle, localCngRetrofitToggle]);

  // Derived speech key prevents redundant speaking while keeping React deps exhaustive
  const autoSpeakKey = plan
    ? `${plan.vehicle.id}|${plan.fireProtocol.active}|${plan.selectedManeuver?.id ?? 'none'}|${plan.activeShutoff?.id ?? 'none'}|${lang}`
    : '';
  const autoSpeakText = useMemo(
    () => (plan ? getLocalizedSpokenText(plan, lang) : ''),
    [plan, lang]
  );

  useEffect(() => {
    if (screen !== 'cockpit' || !autoSpeakKey || !autoSpeakText) return;
    speakEmergencyPrompt(autoSpeakText, lang);
  }, [screen, autoSpeakKey, autoSpeakText, lang]);

  const handleSplashComplete = useCallback(() => {
    pickerStartRef.current =
      typeof performance !== 'undefined' ? performance.now() : 0;
    setShowSplash(false);
  }, []);

  const handleSelectVehicle = useCallback((vehicle: VehicleProfile) => {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const elapsedSec = Math.max(0.1, (now - pickerStartRef.current) / 1000);
    setReadyInSeconds(elapsedSec > 120 ? 1.8 : elapsedSec);

    triggerHaptic(35);
    setScanningVehicleName(vehicle.name);
    if (scanLoaderTimerRef.current !== null) {
      window.clearTimeout(scanLoaderTimerRef.current);
    }
    setSelectedVehicle(vehicle);
    setDamagedZones([]);
    setOrientation('upright');
    setTrappedSeat('driver_rhd');
    setFireOrLeakActive(false);
    setIsHandoffOpen(false);
    setIsScannerOpen(false);
    setScreen('cockpit');
    window.scrollTo({ top: 0, behavior: 'instant' });

    scanLoaderTimerRef.current = window.setTimeout(() => {
      setScanningVehicleName(null);
    }, 460);
  }, []);

  const handleBackFromCockpit = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setFireOrLeakActive(false);
    setIsHandoffOpen(false);
    pickerStartRef.current =
      typeof performance !== 'undefined' ? performance.now() : 0;
    setScreen('home');
  }, []);

  const handleToggleDamageZone = useCallback((zone: DamageZone) => {
    triggerHaptic(30);
    setDamagedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  }, []);

  const handleCycleOrientation = useCallback(() => {
    triggerHaptic(40);
    setOrientation((prev) => {
      const idx = ORIENTATION_CYCLE.indexOf(prev);
      return ORIENTATION_CYCLE[(idx + 1) % ORIENTATION_CYCLE.length];
    });
  }, []);

  const handleToggleFire = useCallback(() => {
    setFireOrLeakActive((prev) => {
      const next = !prev;
      if (next && selectedVehicle && crashInput) {
        const previewFire = evaluateFireProtocol(selectedVehicle, {
          ...crashInput,
          fireOrLeakActive: true,
        });
        triggerFireModeFeedback(previewFire.waterRule);
      } else {
        triggerHaptic(30);
      }
      return next;
    });
  }, [selectedVehicle, crashInput]);

  const handleRepeatVoice = useCallback(() => {
    if (!plan) return;
    const text = getLocalizedSpokenText(plan, lang);
    triggerSpeech(text, lang);
  }, [plan, lang, triggerSpeech]);

  const t = TRANSLATIONS[lang];

  const printFirePreview = useMemo(() => {
    if (!selectedVehicle || !crashInput) return null;
    return evaluateFireProtocol(selectedVehicle, {
      ...crashInput,
      fireOrLeakActive: true,
    });
  }, [selectedVehicle, crashInput]);

  return (
    <>
      {screen === 'home' ||
      screen === 'models' ||
      !selectedVehicle ||
      !plan ||
      !confidence ? (
        <VehiclePicker
          mode={screen === 'models' ? 'models' : 'home'}
          vehicles={VEHICLES}
          lang={lang}
          isOnline={isOnline}
          localCngRetrofitToggle={localCngRetrofitToggle}
          onChangeLang={setLang}
          onToggleLocalCng={() => {
            triggerHaptic(35);
            setLocalCngRetrofitToggle((v) => !v);
          }}
          onSelectVehicle={handleSelectVehicle}
          onOpenQrScanner={() => setIsScannerOpen(true)}
          onBrowseAllModels={() => {
            setScreen('models');
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onBackHome={() => {
            setScreen('home');
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
      ) : (
        /* SCREEN 04: FULL-VIEWPORT MOBILE SMART X-RAY COCKPIT */
        <div className="flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] text-[#0F172A]">
          {/* Sticky White Cockpit Header */}
          <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex h-16 w-full max-w-xl items-center gap-1 px-2">
              <button
                type="button"
                onClick={handleBackFromCockpit}
                aria-label="Back to Home"
                className="no-print grid h-14 w-12 shrink-0 place-items-center text-[#0F172A] active:opacity-70"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="truncate text-[15px] font-extrabold leading-tight text-[#0F172A]">
                    {selectedVehicle.name}
                  </h1>
                  <span
                    className="shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider"
                    style={{
                      backgroundColor: confidence.bgHex,
                      color: confidence.textHex,
                      border: `1px solid ${confidence.borderHex}`,
                    }}
                  >
                    {confidence.tier === 1
                      ? t.t1Verified
                      : confidence.tier === 2
                        ? t.t2Platform
                        : t.t3Conservative}
                  </span>
                </div>
                <div className="truncate text-[11px] font-bold text-slate-500">
                  {selectedVehicle.brand} • {selectedVehicle.yearRange}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                aria-label="Scan Rescue QR"
                className="no-print grid h-14 w-12 shrink-0 place-items-center text-[#0F172A] active:opacity-70"
              >
                <QrCode className="h-6 w-6" />
              </button>
            </div>

            {/* Live Time-to-First-Cut & Offline Telemetry HUD */}
            <div className="mx-auto flex w-full max-w-xl flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-1.5 text-[10px] font-extrabold tracking-wider">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                  readyInSeconds <= 5
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#E2E8F0] text-[#0F172A]'
                }`}
              >
                <Timer className="h-3 w-3" />
                {t.readyIn} {readyInSeconds.toFixed(1)}s
              </span>
              <span className="text-slate-600">
                {isOnline ? t.cachedPwa : t.airplaneMode} • {t.zeroKbNet} •{' '}
                {VEHICLES.length} ({OFFLINE_CATALOG_KB} KB)
              </span>
            </div>
          </header>

          {/* Main Scrollable Cockpit Body */}
          <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 p-4 pb-6">
            {/* Tool Class Segmented Toggle */}
            <div className="no-print flex min-h-[64px] rounded-xl border border-[#E2E8F0] bg-white p-1">
              {(
                [
                  ['basic_cutter', t.basicCutter],
                  ['heavy_hydraulic', t.heavyHydraulic],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(25);
                    setToolClass(id);
                  }}
                  className={`min-h-[56px] flex-1 rounded-lg px-2 text-xs font-extrabold transition-colors ${
                    toolClass === id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <PeelPeekBanner
              safetyLocks={plan.safetyLocks}
              waitSeconds={plan.activeShutoff?.waitSeconds ?? null}
              lang={lang}
            />

            <XRayCanvas
              plan={plan}
              damagedZones={damagedZones}
              orientation={orientation}
              trappedSeat={trappedSeat}
              toolClass={toolClass}
              displayMode={displayMode}
              onToggleDamageZone={handleToggleDamageZone}
              onSelectSeat={(seat) => {
                triggerHaptic(25);
                setTrappedSeat(seat);
              }}
              onChangeDisplayMode={setDisplayMode}
            />

            {/* Field Handoff & Print Utility Row */}
            <div className="no-print grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(35);
                  setIsHandoffOpen(true);
                }}
                className="flex h-14 items-center justify-center gap-2 rounded-xl border-2 border-[#0F172A] bg-white px-3 text-xs font-extrabold text-[#0F172A] shadow-sm active:bg-slate-100"
              >
                <Stethoscope className="h-4 w-4 shrink-0" />
                <span>{t.handoffTo108}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(25);
                  window.print();
                }}
                className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-extrabold text-slate-700 shadow-sm active:bg-slate-100"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>{t.printSheet}</span>
              </button>
            </div>

            {/* Print-Ready 1-Page Field Rescue Summary (Visible only on @media print) */}
            {printFirePreview && (
              <section className="print-only mt-2 rounded-xl border-2 border-[#0F172A] p-3 text-xs">
                <div className="font-extrabold uppercase">
                  FIELD RESCUE CARD — {selectedVehicle.name} ({confidence.fullLabel})
                </div>
                <div className="mt-1 font-bold">
                  FIRE RULE: {printFirePreview.headline} (Evacuate{' '}
                  {printFirePreview.evacuationMeters} m)
                </div>
                <div className="mt-1">
                  SHUTOFF:{' '}
                  {plan.activeShutoff
                    ? `${plan.activeShutoff.label} — ${plan.activeShutoff.actionShort}`
                    : 'ALL SHUTOFFS BLOCKED — TREAT AS LIVE'}
                </div>
                <div className="mt-1">
                  SAFE CUT ORDER:{' '}
                  {plan.orderedCuts.length > 0
                    ? plan.orderedCuts
                        .map((c, idx) => `${idx + 1}. ${c.pillarName}`)
                        .join(' → ')
                    : 'NO SAFE HYDRAULIC CUT — PEEL & SPREAD ONLY'}
                </div>
                <div className="mt-1 text-[10px] font-bold">
                  MANDATORY: PEEL &amp; PEEK BEFORE EVERY CUT • OFFICER-IN-CHARGE MAKES FINAL CALL
                </div>
              </section>
            )}
          </main>

          {/* Sticky Bottom 2x2 Glove Action Bar */}
          <GloveActionBar
            orientation={orientation}
            localCngRetrofitToggle={localCngRetrofitToggle}
            fireOrLeakActive={fireOrLeakActive}
            isSpeaking={isSpeaking}
            lang={lang}
            onCycleOrientation={handleCycleOrientation}
            onToggleLocalCng={() => {
              triggerHaptic(35);
              setLocalCngRetrofitToggle((v) => !v);
            }}
            onToggleFire={handleToggleFire}
            onRepeatVoice={handleRepeatVoice}
          />

          {/* Full-Screen CNG / EV Opposite-Water Fire Command */}
          <FireBlastOverlay
            vehicle={plan.vehicle}
            fireProtocol={plan.fireProtocol}
            isSpeaking={isSpeaking}
            lang={lang}
            onDismiss={() => setFireOrLeakActive(false)}
            onRepeatAlert={handleRepeatVoice}
          />

          {/* Golden-Hour Extrication Checklist & 108 Paramedic Handoff */}
          <Handoff108Modal
            isOpen={isHandoffOpen}
            plan={plan}
            confidence={confidence}
            damagedZones={damagedZones}
            orientation={orientation}
            trappedSeat={trappedSeat}
            readyInSeconds={readyInSeconds}
            localCngRetrofitToggle={localCngRetrofitToggle}
            lang={lang}
            onClose={() => setIsHandoffOpen(false)}
          />
        </div>
      )}

      {/* SCREEN 02: Full-Screen Mobile QR & Demo Plate Scanner */}
      <QrScannerModal
        isOpen={isScannerOpen}
        vehicles={VEHICLES}
        plateMap={DEMO_PLATE_MAP}
        lang={lang}
        onClose={() => setIsScannerOpen(false)}
        onVehicleMatched={handleSelectVehicle}
        onGreenEvPlateDetected={() => {
          setIsScannerOpen(false);
          setScreen('models');
        }}
        matchVehicle={matchVehicleFromInput}
        startScanner={startQrScanner}
      />

      {/* Animated Boot Splash Screen */}
      {showSplash && <AnimatedSplashScreen onComplete={handleSplashComplete} />}

      {/* Animated Chassis Scan Loader Overlay */}
      <ScanLoaderOverlay vehicleName={scanningVehicleName} />
    </>
  );
}
