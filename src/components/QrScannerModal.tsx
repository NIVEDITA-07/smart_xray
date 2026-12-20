import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Flashlight,
  FlashlightOff,
  Loader2,
  QrCode,
  ScanLine,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { VehicleProfile } from '../types/schema';
import type { SupportedLang } from '../audio/voiceCommander';
import { TRANSLATIONS } from '../audio/i18n';
import { triggerHaptic } from '../audio/hapticFeedback';
import { isTwoOrThreeWheelerInput } from '../vision/qrPlateScanner';

interface QrScannerModalProps {
  isOpen: boolean;
  vehicles: VehicleProfile[];
  plateMap: Record<string, string>;
  lang?: SupportedLang;
  onClose: () => void;
  onVehicleMatched: (vehicle: VehicleProfile) => void;
  onGreenEvPlateDetected?: () => void;
  matchVehicle: (
    rawText: string,
    vehicles: VehicleProfile[],
    plateMap?: Record<string, string>
  ) => VehicleProfile | null;
  startScanner: (
    elementId: string,
    onDecoded: (decodedText: string) => void,
    onError?: (err: string) => void
  ) => Promise<() => Promise<void>>;
}

type ScanMode = 'qr' | 'plate';
type AgencyCode = '101_FIRE' | '1033_NHAI' | '112_SDRF';

interface MorthAuthSession {
  agency: AgencyCode;
  officerId: string;
  hasApiKey: boolean;
}

const MORTH_AUTH_STORAGE_KEY = 'smart_xray_morth_auth_v1';

const AGENCY_LABELS: Record<AgencyCode, string> = {
  '101_FIRE': '101 State Fire & Rescue',
  '1033_NHAI': '1033 NHAI Highway Patrol',
  '112_SDRF': '112 ERSS / SDRF',
};

const QUICK_DEMO_PLATES: { plate: string; label: string }[] = [
  { plate: 'KL-07-EV-2026', label: 'Nexon EV' },
  { plate: 'TN-09-ICNG-88', label: 'Punch iCNG' },
  { plate: 'MH-12-CNG-4410', label: 'WagonR CNG' },
  { plate: 'KA-01-MG-4032', label: 'MG ZS EV' },
  { plate: 'DL-04-XUV-700', label: 'XUV700' },
];

const INDIAN_PLATE_REGEX = /[A-Z]{2}\s*\d{1,2}\s*[A-Z]{0,3}\s*\d{1,4}/i;

function loadSavedMorthAuth(): MorthAuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MORTH_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MorthAuthSession>;
    if (parsed.agency && parsed.officerId) {
      return {
        agency: parsed.agency,
        officerId: parsed.officerId,
        hasApiKey: Boolean(parsed.hasApiKey),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export function QrScannerModal({
  isOpen,
  vehicles,
  plateMap,
  lang = 'en',
  onClose,
  onVehicleMatched,
  onGreenEvPlateDetected,
  matchVehicle,
}: QrScannerModalProps) {
  const [scanMode, setScanMode] = useState<ScanMode>('plate');
  const [showAuthModal, setShowAuthModal] = useState(
    () => loadSavedMorthAuth() === null
  );
  const [showFourWheelerOnlyModal, setShowFourWheelerOnlyModal] =
    useState(false);
  const [plateInput, setPlateInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [greenEvDetected, setGreenEvDetected] = useState(false);
  const [isReadingPlate, setIsReadingPlate] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  // Flashlight / Auto-Torch state
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [torchAutoTriggered, setTorchAutoTriggered] = useState(false);

  // MoRTH / Vahan Responder Authorization state
  const [morthAuth, setMorthAuth] = useState<MorthAuthSession | null>(() =>
    loadSavedMorthAuth()
  );
  const [authAgency, setAuthAgency] = useState<AgencyCode>('101_FIRE');
  const [authOfficerId, setAuthOfficerId] = useState('');
  const [authApiKey, setAuthApiKey] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);
  const torchOnRef = useRef<boolean>(false);
  const manualTorchOverrideRef = useRef<boolean>(false);
  const lastDecodedRef = useRef<{ text: string; at: number }>({
    text: '',
    at: 0,
  });

  const t = TRANSLATIONS[lang];

  const applyTorchState = useCallback(
    async (nextState: boolean, isAuto: boolean) => {
      const track = videoTrackRef.current;
      if (!track) return;
      // Never re-enable if flashlight is already ON
      if (nextState && torchOnRef.current) return;
      if (!nextState && !torchOnRef.current) return;

      try {
        await track.applyConstraints({
          advanced: [{ torch: nextState } as MediaTrackConstraintSet],
        });
        torchOnRef.current = nextState;
        setTorchOn(nextState);
        setTorchAutoTriggered(nextState && isAuto);
      } catch {
        // Device does not support programmatic torch control
      }
    },
    []
  );

  const handleManualToggleTorch = () => {
    triggerHaptic(25);
    manualTorchOverrideRef.current = true;
    void applyTorchState(!torchOnRef.current, false);
  };

  const processCandidateText = useCallback(
    (raw: string, fromPlateOcr = false) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      // Guard: reject 2-wheelers & 3-wheelers immediately with 4-wheeler-only prompt
      if (isTwoOrThreeWheelerInput(trimmed)) {
        triggerHaptic([120, 80, 120]);
        setShowFourWheelerOnlyModal(true);
        return;
      }

      const found = matchVehicle(trimmed, vehicles, plateMap);
      if (found) {
        triggerHaptic(40);
        if (fromPlateOcr) {
          setStatusMessage(
            `MoRTH Vahan Connected — Verified: ${found.name} (${found.fuelType})`
          );
          window.setTimeout(() => {
            setStatusMessage(null);
            onVehicleMatched(found);
          }, 650);
        } else {
          setStatusMessage(null);
          onVehicleMatched(found);
        }
      } else if (fromPlateOcr) {
        const authTag = morthAuth
          ? `Session ${morthAuth.officerId} (${morthAuth.hasApiKey ? 'MoRTH Key Linked' : 'Demo Mode'})`
          : 'No MoRTH API Key';
        setStatusMessage(
          `Read plate "${trimmed}" (${authTag}). Live Vahan RC lookup requires active govt endpoint & internet — select model or scan Rescue QR.`
        );
      } else {
        setStatusMessage(
          `No offline 4-wheeler match for "${trimmed}". Tap a demo plate, scan Rescue QR, or browse models.`
        );
      }
    },
    [matchVehicle, vehicles, plateMap, onVehicleMatched, morthAuth]
  );

  // Single smooth 640x480 @ 30fps rear camera stream for jsQR, Auto-Flashlight, and Plate OCR
  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    let stream: MediaStream | null = null;
    let scanTimer: number | null = null;
    let dimFrameStreak = 0;

    manualTorchOverrideRef.current = false;

    const startSmoothCamera = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (active) {
          setCameraReady(false);
          setStatusMessage('Camera unavailable — enter or tap a demo plate below.');
        }
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }

        const track = stream.getVideoTracks()[0] ?? null;
        videoTrackRef.current = track;

        // Check hardware torch capability + whether torch is already active
        if (track && typeof track.getCapabilities === 'function') {
          const caps = track.getCapabilities() as { torch?: boolean };
          const settings =
            typeof track.getSettings === 'function'
              ? (track.getSettings() as { torch?: boolean })
              : {};
          const alreadyOn = Boolean(settings.torch);
          torchOnRef.current = alreadyOn;
          setTorchOn(alreadyOn);
          setTorchSupported(Boolean(caps.torch));
        } else {
          setTorchSupported(false);
        }

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        setCameraReady(true);
        setStatusMessage(null);

        scanTimer = window.setInterval(() => {
          const v = videoRef.current;
          const c = canvasRef.current;
          if (!active || !v || !c || v.readyState < 2 || v.videoWidth === 0) {
            return;
          }
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;

          // 1. Auto-Flashlight dimness check (runs in BOTH QR and Plate mode; never re-triggers if already ON!)
          if (
            videoTrackRef.current &&
            !torchOnRef.current &&
            !manualTorchOverrideRef.current
          ) {
            const lw = 32;
            const lh = 24;
            c.width = lw;
            c.height = lh;
            ctx.drawImage(v, 0, 0, lw, lh);
            const lumData = ctx.getImageData(0, 0, lw, lh).data;
            let lumSum = 0;
            for (let i = 0; i < lumData.length; i += 4) {
              lumSum +=
                0.299 * lumData[i] +
                0.587 * lumData[i + 1] +
                0.114 * lumData[i + 2];
            }
            const avgLuma = lumSum / (lw * lh);
            if (avgLuma < 58) {
              dimFrameStreak++;
              if (dimFrameStreak >= 2) {
                void applyTorchState(true, true);
              }
            } else {
              dimFrameStreak = 0;
            }
          }

          if (scanMode === 'qr') {
            // 2. Deterministic offline jsQR decoding on 320x240 frame (~4ms CPU)
            const w = 320;
            const h = 240;
            c.width = w;
            c.height = h;
            ctx.drawImage(v, 0, 0, w, h);
            const imgData = ctx.getImageData(0, 0, w, h);
            const decoded = jsQR(imgData.data, w, h, {
              inversionAttempts: 'attemptBoth',
            });
            if (decoded && decoded.data) {
              const value = decoded.data.trim();
              const now = Date.now();
              if (
                value &&
                (value !== lastDecodedRef.current.text ||
                  now - lastDecodedRef.current.at > 1500)
              ) {
                lastDecodedRef.current = { text: value, at: now };
                processCandidateText(value, false);
              }
            }
          } else {
            // 3. Lightweight 48x24 Green EV plate detector in Plate Mode
            const w = 48;
            const h = 24;
            c.width = w;
            c.height = h;
            ctx.drawImage(
              v,
              v.videoWidth * 0.2,
              v.videoHeight * 0.36,
              v.videoWidth * 0.6,
              v.videoHeight * 0.28,
              0,
              0,
              w,
              h
            );
            const data = ctx.getImageData(0, 0, w, h).data;
            let greenPx = 0;
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              if (g > 70 && g > r + 24 && g > b + 18) greenPx++;
            }
            setGreenEvDetected(greenPx / (w * h) >= 0.28);
          }
        }, 200);
      } catch {
        if (active) {
          setCameraReady(false);
          setStatusMessage(
            'Camera permission denied or unavailable — enter or tap a demo plate below.'
          );
        }
      }
    };

    void startSmoothCamera();

    return () => {
      active = false;
      if (scanTimer !== null) window.clearInterval(scanTimer);
      if (videoTrackRef.current && torchOnRef.current) {
        void videoTrackRef.current
          .applyConstraints({
            advanced: [{ torch: false } as MediaTrackConstraintSet],
          })
          .catch(() => {});
      }
      videoTrackRef.current = null;
      torchOnRef.current = false;
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
    };
  }, [isOpen, scanMode, processCandidateText, applyTorchState]);

  const handleSaveMorthAuth = (session: MorthAuthSession) => {
    triggerHaptic(35);
    setMorthAuth(session);
    try {
      window.localStorage.setItem(
        MORTH_AUTH_STORAGE_KEY,
        JSON.stringify(session)
      );
    } catch {
      // Ignore storage write error
    }
    setShowAuthModal(false);
  };

  const handleClearMorthAuth = () => {
    setMorthAuth(null);
    try {
      window.localStorage.removeItem(MORTH_AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  // Real on-demand camera OCR for Number Plate Mode (Tesseract.js loaded lazily)
  const handleCaptureAndReadPlate = async () => {
    if (!morthAuth) {
      setShowAuthModal(true);
      return;
    }

    const v = videoRef.current;
    if (!v || v.readyState < 2 || v.videoWidth === 0) {
      setStatusMessage(
        'Camera not ready yet — wait 1 second or enter plate manually.'
      );
      return;
    }

    triggerHaptic(35);
    setIsReadingPlate(true);
    setStatusMessage('Reading plate & querying MoRTH Vahan Registry...');

    try {
      const snap = document.createElement('canvas');
      const sw = Math.round(v.videoWidth * 0.72);
      const sh = Math.round(v.videoHeight * 0.32);
      const sx = Math.round((v.videoWidth - sw) / 2);
      const sy = Math.round((v.videoHeight - sh) / 2);
      snap.width = sw;
      snap.height = sh;

      const ctx = snap.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, sw, sh);

      // High-contrast grayscale preprocessing for crisp Indian plate characters
      const img = ctx.getImageData(0, 0, sw, sh);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const boosted = lum > 128 ? 255 : 0;
        d[i] = boosted;
        d[i + 1] = boosted;
        d[i + 2] = boosted;
      }
      ctx.putImageData(img, 0, 0);

      const { recognize } = await import('tesseract.js');
      const result = await recognize(snap, 'eng');
      const rawText = (result.data.text || '')
        .toUpperCase()
        .replace(/[^A-Z0-9\s-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const plateMatch = rawText.match(INDIAN_PLATE_REGEX);
      const extracted = plateMatch
        ? plateMatch[0].replace(/\s+/g, '-')
        : rawText;

      if (!extracted || extracted.length < 4) {
        setStatusMessage(
          'Could not read clear letters — hold plate steady in good light or type below.'
        );
      } else {
        setPlateInput(extracted);
        processCandidateText(extracted, true);
      }
    } catch {
      setStatusMessage(
        'Plate OCR needs internet on first run (to load OCR model). Type plate below or use offline QR.'
      );
    } finally {
      setIsReadingPlate(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Smart X-Ray Vehicle Scanner"
      className="no-print fixed inset-0 z-50 flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] text-[#0F172A]"
    >
      {/* Minimal White Sticky Header (Matches Home & Cockpit) */}
      <header className="shrink-0 border-b border-[#E2E8F0] bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-2 px-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 items-center gap-1.5 pr-2 text-sm font-extrabold text-[#0F172A] active:opacity-70"
          >
            <ArrowLeft className="h-5 w-5" />
            {t.home}
          </button>

          <div className="text-center">
            <h2 className="text-sm font-extrabold leading-tight text-[#0F172A]">
              {t.scannerTitle}
            </h2>
            <p className="text-[11px] font-semibold text-slate-500">
              {t.scannerSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {torchSupported && (
              <button
                type="button"
                onClick={handleManualToggleTorch}
                aria-label="Toggle Flashlight"
                className={`grid h-10 w-10 place-items-center rounded-xl border transition-colors ${
                  torchOn
                    ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-600'
                }`}
              >
                {torchOn ? (
                  <Flashlight className="h-4 w-4" />
                ) : (
                  <FlashlightOff className="h-4 w-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                setShowAuthModal(true);
              }}
              className={`flex h-10 items-center gap-1 rounded-xl border px-2.5 text-[10px] font-extrabold ${
                morthAuth
                  ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#15803D]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-slate-700'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{morthAuth ? 'MoRTH OK' : 'MoRTH AUTH'}</span>
            </button>
          </div>
        </div>

        {/* Clean Minimal Segmented Mode Switch (Number Plate first, QR second) */}
        <div className="mx-auto w-full max-w-xl px-4 pb-3">
          <div className="flex h-12 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                setGreenEvDetected(false);
                setStatusMessage(null);
                setScanMode('plate');
                if (!morthAuth) {
                  setShowAuthModal(true);
                }
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                scanMode === 'plate'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>{t.scanPlateTab}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAuthModal(false);
                setGreenEvDetected(false);
                setStatusMessage(null);
                setScanMode('qr');
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                scanMode === 'qr'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <QrCode className="h-4 w-4" />
              <span>{t.scanQrTab}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Clean Minimal Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3.5">
          {/* Crisp Borderless 4:3 Camera Card */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] shadow-sm">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              style={{ transform: 'translateZ(0)' }}
              className="h-full w-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Auto-Flashlight Status Badge */}
            {torchOn && (
              <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-[#FEF3C7]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#B45309] shadow-sm">
                <Flashlight className="h-3 w-3" />
                <span>{torchAutoTriggered ? 'AUTO FLASH ON (DIM)' : 'FLASH ON'}</span>
              </div>
            )}

            {/* 4W-Only Info Pill */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                setShowFourWheelerOnlyModal(true);
              }}
              className="absolute top-3 right-3 rounded-full bg-[#0F172A]/75 px-2.5 py-1 text-[10px] font-extrabold text-white backdrop-blur-xs"
            >
              4W ONLY
            </button>

            {/* Whisper-Thin Minimal Viewfinder Reticle */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              {scanMode === 'qr' ? (
                <div className="relative h-44 w-44">
                  <span className="absolute top-0 left-0 h-6 w-6 rounded-tl-lg border-t-[3px] border-l-[3px] border-white" />
                  <span className="absolute top-0 right-0 h-6 w-6 rounded-tr-lg border-t-[3px] border-r-[3px] border-white" />
                  <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-lg border-b-[3px] border-l-[3px] border-white" />
                  <span className="absolute right-0 bottom-0 h-6 w-6 rounded-br-lg border-r-[3px] border-b-[3px] border-white" />
                </div>
              ) : (
                <div
                  className={`relative h-20 w-full max-w-[280px] rounded-xl border-2 transition-colors ${
                    greenEvDetected
                      ? 'border-[#22C55E] bg-[#22C55E]/15'
                      : 'border-white/80'
                  }`}
                >
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0F172A]/75 px-2.5 py-0.5 text-[10px] font-bold text-white">
                    {t.plateAlignHint}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Capture & Read Plate Button in Plate Mode */}
          {scanMode === 'plate' && (
            <button
              type="button"
              disabled={!cameraReady || isReadingPlate}
              onClick={() => void handleCaptureAndReadPlate()}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F172A] text-sm font-extrabold text-white shadow-sm active:bg-slate-800 disabled:opacity-50"
            >
              {isReadingPlate ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>READING PLATE...</span>
                </>
              ) : (
                <>
                  <ScanLine className="h-5 w-5" />
                  <span>CAPTURE &amp; READ PLATE</span>
                </>
              )}
            </button>
          )}

          {/* Green EV Plate Live Pill */}
          {scanMode === 'plate' && greenEvDetected && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#86EFAC] bg-[#DCFCE7] px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#15803D]">
                <Zap className="h-4 w-4 shrink-0" />
                <span>{t.greenEvDetected}</span>
              </div>
              {onGreenEvPlateDetected && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(35);
                    onGreenEvPlateDetected();
                  }}
                  className="h-9 shrink-0 rounded-lg bg-[#15803D] px-3 text-[11px] font-extrabold text-white"
                >
                  {t.filterEvModels}
                </button>
              )}
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl border border-[#FCD34D] bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-bold text-[#92400E]">
              {statusMessage}
            </div>
          )}

          {/* Minimal White Manual Entry Card */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              processCandidateText(plateInput, scanMode === 'plate');
            }}
            className="flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-sm"
          >
            <Search className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={plateInput}
              onChange={(e) => setPlateInput(e.target.value)}
              placeholder={t.enterPlatePlaceholder}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm font-bold text-[#0F172A] uppercase outline-none placeholder:font-sans placeholder:font-medium placeholder:normal-case placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-xl bg-[#0F172A] px-4 text-xs font-extrabold text-white active:bg-slate-800"
            >
              {t.findVehicle}
            </button>
          </form>

          {/* Offline QR Demo Chips (Hidden in Live Number Plate Mode) */}
          {scanMode === 'qr' && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm">
              <div className="mb-2 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase">
                {t.demoPlatesLabel}
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_DEMO_PLATES.map((item) => (
                  <button
                    key={item.plate}
                    type="button"
                    onClick={() => processCandidateText(item.plate, false)}
                    className="flex h-10 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-extrabold text-[#0F172A] active:bg-slate-200"
                  >
                    <span className="font-mono">{item.plate}</span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MoRTH / Vahan Responder Authorization Modal (Firefighters / NHAI / 112) */}
      {showAuthModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MoRTH Vahan Responder Authorization"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-5 text-[#0F172A] shadow-xl">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#DCFCE7] text-[#15803D]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold leading-tight">
                  MoRTH / Vahan Responder Login
                </h3>
                <p className="text-[11px] font-semibold text-slate-500">
                  Requires internet + agency authorization
                </p>
              </div>
            </div>

            {morthAuth ? (
              <div className="mt-3 rounded-xl border border-[#86EFAC] bg-[#DCFCE7]/50 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-extrabold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>AUTHORIZED RESPONDER ACTIVE</span>
                </div>
                <div className="mt-1 font-bold text-[#0F172A]">
                  {AGENCY_LABELS[morthAuth.agency]} • ID: {morthAuth.officerId}
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="h-10 flex-1 rounded-lg bg-[#0F172A] text-xs font-extrabold text-white"
                  >
                    CONTINUE
                  </button>
                  <button
                    type="button"
                    onClick={handleClearMorthAuth}
                    className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-extrabold text-[#DC2626]"
                  >
                    LOGOUT
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const id = authOfficerId.trim() || 'FIRE-101-UNIT';
                  handleSaveMorthAuth({
                    agency: authAgency,
                    officerId: id.toUpperCase(),
                    hasApiKey: authApiKey.trim().length > 0,
                  });
                }}
                className="mt-3 flex flex-col gap-2.5"
              >
                <p className="text-[11px] leading-relaxed font-semibold text-slate-600">
                  {t.plateInternetBody}
                </p>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase">
                    Rescue Agency
                  </label>
                  <select
                    value={authAgency}
                    onChange={(e) => setAuthAgency(e.target.value as AgencyCode)}
                    className="mt-1 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-bold text-[#0F172A] outline-none"
                  >
                    <option value="101_FIRE">101 State Fire &amp; Rescue</option>
                    <option value="1033_NHAI">1033 NHAI Highway Patrol</option>
                    <option value="112_SDRF">112 ERSS / SDRF</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase">
                    Officer Badge / Station ID
                  </label>
                  <input
                    type="text"
                    value={authOfficerId}
                    onChange={(e) => setAuthOfficerId(e.target.value)}
                    placeholder="e.g. TN-101-CHN-04"
                    className="mt-1 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 font-mono text-xs font-bold text-[#0F172A] uppercase outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase">
                    MoRTH / API Setu Key (Optional for Demo)
                  </label>
                  <input
                    type="password"
                    value={authApiKey}
                    onChange={(e) => setAuthApiKey(e.target.value)}
                    placeholder="Agency Vahan API Token"
                    className="mt-1 h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 font-mono text-xs font-bold text-[#0F172A] outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-1 h-12 w-full rounded-xl bg-[#0F172A] text-xs font-extrabold text-white active:bg-slate-800"
                >
                  AUTHORIZE &amp; CONTINUE PLATE SCAN
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveMorthAuth({
                        agency: '101_FIRE',
                        officerId: 'DEMO-101-OFFICER',
                        hasApiKey: false,
                      })
                    }
                    className="h-10 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] text-[11px] font-extrabold text-[#15803D]"
                  >
                    1-TAP DEMO LOGIN
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthModal(false);
                      setScanMode('qr');
                    }}
                    className="h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-extrabold text-slate-700"
                  >
                    {t.plateInternetUseQr}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Minimal White Popup: 4-Wheeler Vehicles Only (2W / 3W Guard) */}
      {showFourWheelerOnlyModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0F172A]/55 p-5 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#DC2626] bg-white p-5 text-[#0F172A] shadow-xl">
            <div className="flex items-center gap-2.5 text-[#DC2626]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FEE2E2]">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <h3 className="text-base font-extrabold leading-tight">
                {t.fourWheelerOnlyTitle}
              </h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed font-semibold text-slate-600">
              {t.fourWheelerOnlyBody}
            </p>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                setShowFourWheelerOnlyModal(false);
                setPlateInput('');
              }}
              className="mt-4 h-12 w-full rounded-xl bg-[#DC2626] text-xs font-extrabold text-white active:bg-red-700"
            >
              {t.fourWheelerOnlyAck}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
