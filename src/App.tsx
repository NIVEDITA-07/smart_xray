import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, QrCode } from 'lucide-react';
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
import { FireBlastOverlay } from './components/FireBlastOverlay';
import { GloveActionBar } from './components/GloveActionBar';
import { PeelPeekBanner } from './components/PeelPeekBanner';
import { QrScannerModal } from './components/QrScannerModal';
import { VehiclePicker } from './components/VehiclePicker';
import { XRayCanvas, type DisplayMode } from './components/XRayCanvas';

// === MERGE SWAP ZONE ===
import {
  STUB_VEHICLES as VEHICLES,
  STUB_PLATE_MAP as DEMO_PLATE_MAP,
  stubSolveExtricationPlan as solveExtricationPlan,
  stubMatchVehicleFromInput as matchVehicleFromInput,
  stubStartQrScanner as startQrScanner,
} from './components/_devStub';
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const speakTimerRef = useRef<number | null>(null);

  useEffect(() => {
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

  // Auto-speak emergency fire alert or extrication script on key state changes
  useEffect(() => {
    if (!plan || screen !== 'cockpit') return;
    const text = getLocalizedSpokenText(plan, lang);
    triggerSpeech(text, lang);
  }, [
    screen,
    plan?.vehicle.id,
    plan?.fireProtocol.active,
    plan?.selectedManeuver?.id,
    plan?.activeShutoff?.id,
    lang,
    triggerSpeech,
  ]);

  const handleSelectVehicle = useCallback((vehicle: VehicleProfile) => {
    setSelectedVehicle(vehicle);
    setDamagedZones([]);
    setOrientation('upright');
    setTrappedSeat('driver_rhd');
    setFireOrLeakActive(false);
    setIsScannerOpen(false);
    setScreen('cockpit');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleBackFromCockpit = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setFireOrLeakActive(false);
    setScreen('home');
  }, []);

  const handleToggleDamageZone = useCallback((zone: DamageZone) => {
    setDamagedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  }, []);

  const handleCycleOrientation = useCallback(() => {
    setOrientation((prev) => {
      const idx = ORIENTATION_CYCLE.indexOf(prev);
      return ORIENTATION_CYCLE[(idx + 1) % ORIENTATION_CYCLE.length];
    });
  }, []);

  const handleRepeatVoice = useCallback(() => {
    if (!plan) return;
    const text = getLocalizedSpokenText(plan, lang);
    triggerSpeech(text, lang);
  }, [plan, lang, triggerSpeech]);

  return (
    <>
      {screen === 'home' || screen === 'models' || !selectedVehicle || !plan ? (
        <VehiclePicker
          mode={screen === 'models' ? 'models' : 'home'}
          vehicles={VEHICLES}
          lang={lang}
          isOnline={isOnline}
          localCngRetrofitToggle={localCngRetrofitToggle}
          onChangeLang={setLang}
          onToggleLocalCng={() => setLocalCngRetrofitToggle((v) => !v)}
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
                className="grid h-14 w-12 shrink-0 place-items-center text-[#0F172A] active:opacity-70"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-[15px] font-extrabold leading-tight text-[#0F172A]">
                  {selectedVehicle.name}
                </h1>
                <div className="truncate text-[11px] font-bold text-slate-500">
                  {selectedVehicle.brand} • {selectedVehicle.yearRange}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                aria-label="Scan Rescue QR"
                className="grid h-14 w-12 shrink-0 place-items-center text-[#0F172A] active:opacity-70"
              >
                <QrCode className="h-6 w-6" />
              </button>
            </div>
          </header>

          {/* Main Scrollable Cockpit Body */}
          <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-3 p-4">
            {/* Tool Class Segmented Toggle */}
            <div className="flex h-14 rounded-xl border border-[#E2E8F0] bg-white p-1">
              {(
                [
                  ['basic_cutter', 'Basic Cutter'],
                  ['heavy_hydraulic', 'Heavy Hydraulic'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setToolClass(id)}
                  className={`flex-1 rounded-lg text-xs font-extrabold transition-colors ${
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
            />

            <XRayCanvas
              plan={plan}
              damagedZones={damagedZones}
              orientation={orientation}
              trappedSeat={trappedSeat}
              toolClass={toolClass}
              displayMode={displayMode}
              onToggleDamageZone={handleToggleDamageZone}
              onSelectSeat={setTrappedSeat}
              onChangeDisplayMode={setDisplayMode}
            />
          </main>

          {/* Sticky Bottom 2x2 Glove Action Bar */}
          <GloveActionBar
            orientation={orientation}
            localCngRetrofitToggle={localCngRetrofitToggle}
            fireOrLeakActive={fireOrLeakActive}
            isSpeaking={isSpeaking}
            lang={lang}
            onCycleOrientation={handleCycleOrientation}
            onToggleLocalCng={() => setLocalCngRetrofitToggle((v) => !v)}
            onToggleFire={() => setFireOrLeakActive((v) => !v)}
            onRepeatVoice={handleRepeatVoice}
          />

          {/* Full-Screen CNG / EV Opposite-Water Fire Command */}
          <FireBlastOverlay
            vehicle={plan.vehicle}
            fireProtocol={plan.fireProtocol}
            isSpeaking={isSpeaking}
            onDismiss={() => setFireOrLeakActive(false)}
            onRepeatAlert={handleRepeatVoice}
          />
        </div>
      )}

      {/* SCREEN 02: Full-Screen Mobile QR & Demo Plate Scanner */}
      <QrScannerModal
        isOpen={isScannerOpen}
        vehicles={VEHICLES}
        plateMap={DEMO_PLATE_MAP}
        onClose={() => setIsScannerOpen(false)}
        onVehicleMatched={handleSelectVehicle}
        matchVehicle={matchVehicleFromInput}
        startScanner={startQrScanner}
      />
    </>
  );
}
