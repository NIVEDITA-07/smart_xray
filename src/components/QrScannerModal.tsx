import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Loader2,
  QrCode,
  ScanLine,
  Search,
  Wifi,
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

const QUICK_DEMO_PLATES: { plate: string; label: string }[] = [
  { plate: 'KL-07-EV-2026', label: 'Nexon EV' },
  { plate: 'TN-09-ICNG-88', label: 'Punch iCNG' },
  { plate: 'MH-12-CNG-4410', label: 'WagonR CNG' },
  { plate: 'KA-01-MG-4032', label: 'MG ZS EV' },
  { plate: 'DL-04-XUV-700', label: 'XUV700' },
];

const INDIAN_PLATE_REGEX = /[A-Z]{2}\s*\d{1,2}\s*[A-Z]{0,3}\s*\d{1,4}/i;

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
  const [scanMode, setScanMode] = useState<ScanMode>('qr');
  const [showInternetNotice, setShowInternetNotice] = useState(false);
  const [showFourWheelerOnlyModal, setShowFourWheelerOnlyModal] =
    useState(false);
  const [plateInput, setPlateInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [greenEvDetected, setGreenEvDetected] = useState(false);
  const [isReadingPlate, setIsReadingPlate] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastDecodedRef = useRef<{ text: string; at: number }>({
    text: '',
    at: 0,
  });

  const t = TRANSLATIONS[lang];

  const processCandidateText = useCallback(
    (raw: string, fromPlateOcr = false) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      // Guard: reject 2-wheelers & 3-wheelers immediately with explicit 4-wheeler-only prompt
      if (isTwoOrThreeWheelerInput(trimmed)) {
        triggerHaptic([120, 80, 120]);
        setShowFourWheelerOnlyModal(true);
        return;
      }

      const found = matchVehicle(trimmed, vehicles, plateMap);
      if (found) {
        triggerHaptic(40);
        setStatusMessage(null);
        onVehicleMatched(found);
      } else if (fromPlateOcr) {
        setStatusMessage(
          `Read plate "${trimmed}". Live MoRTH Vahan API requires govt 101/1033 agency key — select model or scan Rescue QR.`
        );
      } else {
        setStatusMessage(
          `No offline 4-wheeler match for "${trimmed}". Live MoRTH Vahan lookup requires govt credentials — tap a demo plate or browse models.`
        );
      }
    },
    [matchVehicle, vehicles, plateMap, onVehicleMatched]
  );

  // Single smooth 640x480 @ 30fps rear camera stream for BOTH jsQR decoding & Plate OCR
  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    let stream: MediaStream | null = null;
    let scanTimer: number | null = null;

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

          if (scanMode === 'qr') {
            // Fast, deterministic jsQR decoding on 320x240 frame (~4ms CPU, works 100% offline on all Android WebViews)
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
            // Ultra-lightweight 48x24 Green EV plate detector in Plate Mode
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
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
    };
  }, [isOpen, scanMode, processCandidateText]);

  // Real on-demand camera OCR for Number Plate Mode (Tesseract.js loaded lazily)
  const handleCaptureAndReadPlate = async () => {
    const v = videoRef.current;
    if (!v || v.readyState < 2 || v.videoWidth === 0) {
      setStatusMessage('Camera not ready yet — wait 1 second or enter plate manually.');
      return;
    }

    triggerHaptic(35);
    setIsReadingPlate(true);
    setStatusMessage('Reading number plate from camera...');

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

      // High-contrast grayscale preprocessing for crisp license plate characters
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
      const extracted = plateMatch ? plateMatch[0].replace(/\s+/g, '-') : rawText;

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

          <button
            type="button"
            onClick={() => {
              triggerHaptic(30);
              setShowFourWheelerOnlyModal(true);
            }}
            className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[10px] font-extrabold text-slate-600 active:bg-slate-200"
          >
            4W ONLY
          </button>
        </div>

        {/* Clean Minimal Segmented Mode Switch */}
        <div className="mx-auto w-full max-w-xl px-4 pb-3">
          <div className="flex h-12 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => {
                setShowInternetNotice(false);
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
            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                setGreenEvDetected(false);
                setStatusMessage(null);
                setScanMode('plate');
                setShowInternetNotice(true);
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
              processCandidateText(plateInput, false);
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

          {/* Minimal Demo Plate Chips */}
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
        </div>
      </div>

      {/* Minimal White Popup: Internet Required for Live Number Plate Lookup */}
      {showInternetNotice && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/50 p-5 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#E2E8F0] bg-white p-5 text-[#0F172A] shadow-xl">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
                <Wifi className="h-5 w-5" />
              </span>
              <h3 className="text-sm font-extrabold leading-tight">
                {t.plateInternetTitle}
              </h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed font-semibold text-slate-600">
              {t.plateInternetBody}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(25);
                  setShowInternetNotice(false);
                }}
                className="h-12 w-full rounded-xl bg-[#0F172A] text-xs font-extrabold text-white active:bg-slate-800"
              >
                {t.plateInternetContinue}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInternetNotice(false);
                  setScanMode('qr');
                }}
                className="h-11 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-extrabold text-slate-700 active:bg-slate-200"
              >
                {t.plateInternetUseQr}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Minimal White Popup: 4-Wheeler Vehicles Only (2W / 3W Guard) */}
      {showFourWheelerOnlyModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0F172A]/50 p-5 backdrop-blur-xs"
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
