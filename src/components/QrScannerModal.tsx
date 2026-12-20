import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  QrCode,
  Search,
  Wifi,
  Zap,
} from 'lucide-react';
import type { VehicleProfile } from '../types/schema';
import type { SupportedLang } from '../audio/voiceCommander';
import { TRANSLATIONS } from '../audio/i18n';
import { triggerHaptic } from '../audio/hapticFeedback';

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

export function QrScannerModal({
  isOpen,
  vehicles,
  plateMap,
  lang = 'en',
  onClose,
  onVehicleMatched,
  onGreenEvPlateDetected,
  matchVehicle,
  startScanner,
}: QrScannerModalProps) {
  const [scanMode, setScanMode] = useState<ScanMode>('qr');
  const [showInternetNotice, setShowInternetNotice] = useState(false);
  const [plateInput, setPlateInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [greenEvDetected, setGreenEvDetected] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const t = TRANSLATIONS[lang];

  // Mode 1: Rescue QR Scanner via html5-qrcode
  useEffect(() => {
    if (!isOpen || scanMode !== 'qr') return;

    let active = true;
    let stopFn: (() => Promise<void>) | null = null;

    const handleDecoded = (decodedText: string) => {
      if (!active) return;
      const found = matchVehicle(decodedText, vehicles, plateMap);
      if (found) {
        triggerHaptic(40);
        setStatusMessage(null);
        onVehicleMatched(found);
      } else {
        setStatusMessage(`Scanned "${decodedText}" — no matching vehicle found.`);
      }
    };

    startScanner('smart-xray-qr-reader', handleDecoded, (err) => {
      if (active) setStatusMessage(err);
    })
      .then((fn) => {
        if (active) {
          stopFn = fn;
          setStatusMessage(null);
        } else {
          void fn();
        }
      })
      .catch(() => {
        if (active) {
          setStatusMessage('Camera unavailable — tap a Demo Plate below.');
        }
      });

    return () => {
      active = false;
      if (stopFn) {
        void stopFn();
      }
    };
  }, [isOpen, scanMode, vehicles, plateMap, matchVehicle, onVehicleMatched, startScanner]);

  // Mode 2: Live Camera Number-Plate Alignment + Offline Green EV Plate Color Detector
  useEffect(() => {
    if (!isOpen || scanMode !== 'plate' || showInternetNotice) return;

    let active = true;
    let stream: MediaStream | null = null;
    let intervalId: number | null = null;

    const startPlateCamera = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (active) {
          setStatusMessage('Camera unavailable — enter or tap a Demo Plate below.');
        }
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatusMessage(null);

        // Sample center plate ROI every 450ms to detect Indian Green EV plates offline
        intervalId = window.setInterval(() => {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) {
            return;
          }
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;

          const w = 120;
          const h = 44;
          canvas.width = w;
          canvas.height = h;
          const sx = video.videoWidth * 0.2;
          const sy = video.videoHeight * 0.38;
          const sw = video.videoWidth * 0.6;
          const sh = video.videoHeight * 0.24;
          ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);

          const data = ctx.getImageData(0, 0, w, h).data;
          let greenPixels = 0;
          const total = w * h;
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            if (g > 70 && g > r + 24 && g > b + 18) {
              greenPixels++;
            }
          }
          const ratio = greenPixels / total;
          setGreenEvDetected(ratio >= 0.28);
        }, 450);
      } catch {
        if (active) {
          setStatusMessage('Camera unavailable — enter or tap a Demo Plate below.');
        }
      }
    };

    void startPlateCamera();

    return () => {
      active = false;
      if (intervalId !== null) window.clearInterval(intervalId);
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
    };
  }, [isOpen, scanMode, showInternetNotice]);

  if (!isOpen) return null;

  const handleLookupPlate = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const found = matchVehicle(trimmed, vehicles, plateMap);
    if (found) {
      triggerHaptic(40);
      setStatusMessage(null);
      onVehicleMatched(found);
    } else {
      setStatusMessage(`No offline match for "${trimmed}". Use Vahan online or select model.`);
    }
  };

  const handleSwitchToPlate = () => {
    triggerHaptic(30);
    setGreenEvDetected(false);
    setScanMode('plate');
    setShowInternetNotice(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rescue QR and Number Plate Scanner"
      className="no-print fixed inset-0 z-50 flex min-h-[100dvh] w-full flex-col bg-[#0F172A] text-white"
    >
      {/* Top Header */}
      <header className="shrink-0 border-b border-slate-800 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-14 items-center gap-1.5 px-2 text-sm font-extrabold text-white active:opacity-75"
          >
            <ArrowLeft className="h-5 w-5" />
            {t.home}
          </button>

          <div className="flex rounded-xl bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                setShowInternetNotice(false);
                setScanMode('qr');
              }}
              className={`flex h-10 items-center gap-1.5 rounded-lg px-3 text-[11px] font-extrabold transition-colors ${
                scanMode === 'qr' ? 'bg-white text-[#0F172A]' : 'text-slate-300'
              }`}
            >
              <QrCode className="h-4 w-4" />
              <span>{t.scanQrTab}</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchToPlate}
              className={`flex h-10 items-center gap-1.5 rounded-lg px-3 text-[11px] font-extrabold transition-colors ${
                scanMode === 'plate' ? 'bg-sky-400 text-[#0F172A]' : 'text-slate-300'
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>{t.scanPlateTab}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
          {scanMode === 'qr' ? (
            <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-black">
              <div id="smart-xray-qr-reader" className="min-h-[260px] w-full" />
              <div className="sx-scan pointer-events-none absolute right-6 left-6 h-0.5 bg-sky-400 shadow-[0_0_12px_#38BDF8]" />
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl border border-sky-400/40 bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-[240px] w-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Indian License Plate Alignment Overlay */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6">
                <div
                  className={`flex h-20 w-full max-w-[300px] items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
                    greenEvDetected
                      ? 'border-emerald-400 bg-emerald-500/20'
                      : 'border-sky-400 bg-black/25'
                  }`}
                >
                  <span className="rounded bg-black/60 px-2 py-1 font-mono text-xs font-extrabold tracking-widest text-white">
                    IND [ KL 07 EV 2026 ]
                  </span>
                </div>
                <p className="mt-2 rounded-full bg-black/70 px-3 py-1 text-center text-[11px] font-bold text-slate-200">
                  {t.plateAlignHint}
                </p>
              </div>
            </div>
          )}

          {/* Live Green EV Plate Detected Banner */}
          {scanMode === 'plate' && greenEvDetected && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400 bg-emerald-500/20 p-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                <Zap className="h-5 w-5 shrink-0" />
                <span>{t.greenEvDetected}</span>
              </div>
              {onGreenEvPlateDetected && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(40);
                    onGreenEvPlateDetected();
                  }}
                  className="h-10 shrink-0 rounded-lg bg-emerald-400 px-3 text-xs font-extrabold text-[#0F172A]"
                >
                  {t.filterEvModels}
                </button>
              )}
            </div>
          )}

          {statusMessage && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-bold text-amber-200">
              {statusMessage}
            </div>
          )}

          {/* Manual Plate Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookupPlate(plateInput);
            }}
            className="flex gap-2"
          >
            <div className="flex h-14 flex-1 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={plateInput}
                onChange={(e) => setPlateInput(e.target.value)}
                placeholder={t.enterPlatePlaceholder}
                className="min-w-0 flex-1 bg-transparent font-mono text-sm font-bold text-white uppercase outline-none placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="h-14 shrink-0 rounded-xl bg-sky-400 px-5 text-xs font-extrabold text-[#0F172A] active:bg-sky-300"
            >
              {t.findVehicle}
            </button>
          </form>

          {/* Offline Demo Plates */}
          <div>
            <div className="mb-2 text-[11px] font-extrabold tracking-wider text-slate-400 uppercase">
              {t.demoPlatesLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_DEMO_PLATES.map((item) => (
                <button
                  key={item.plate}
                  type="button"
                  onClick={() => handleLookupPlate(item.plate)}
                  className="flex h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-extrabold text-white active:bg-slate-700"
                >
                  <span className="font-mono text-sky-300">{item.plate}</span>
                  <span className="text-slate-400">({item.label})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Honest Internet Notice Popup when selecting Number Plate Scan */}
      {showInternetNotice && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-2xl border border-amber-400/40 bg-[#0F172A] p-5 text-white shadow-2xl">
            <div className="flex items-center gap-2.5 text-amber-400">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/20">
                <Wifi className="h-5 w-5" />
              </span>
              <h3 className="text-base font-extrabold leading-tight">
                {t.plateInternetTitle}
              </h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed font-semibold text-slate-300">
              {t.plateInternetBody}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(30);
                  setShowInternetNotice(false);
                }}
                className="h-14 w-full rounded-xl bg-sky-400 text-xs font-extrabold text-[#0F172A] active:bg-sky-300"
              >
                {t.plateInternetContinue}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInternetNotice(false);
                  setScanMode('qr');
                }}
                className="h-12 w-full rounded-xl border border-slate-700 bg-slate-800 text-xs font-extrabold text-slate-200 active:bg-slate-700"
              >
                {t.plateInternetUseQr}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
