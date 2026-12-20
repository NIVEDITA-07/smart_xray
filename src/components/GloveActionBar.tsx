import { AlertTriangle, Flame, RefreshCw, Volume2 } from 'lucide-react';
import type { Orientation } from '../types/schema';
import type { SupportedLang } from '../audio/voiceCommander';
import { TRANSLATIONS } from '../audio/i18n';

interface GloveActionBarProps {
  orientation: Orientation;
  localCngRetrofitToggle: boolean;
  fireOrLeakActive: boolean;
  isSpeaking: boolean;
  lang: SupportedLang;
  onCycleOrientation: () => void;
  onToggleLocalCng: () => void;
  onToggleFire: () => void;
  onRepeatVoice: () => void;
}

export function GloveActionBar({
  orientation,
  localCngRetrofitToggle,
  fireOrLeakActive,
  isSpeaking,
  lang,
  onCycleOrientation,
  onToggleLocalCng,
  onToggleFire,
  onRepeatVoice,
}: GloveActionBarProps) {
  const isFlipped = orientation !== 'upright';
  const t = TRANSLATIONS[lang];

  return (
    <nav
      aria-label="Glove Action Bar"
      className="no-print sticky bottom-0 z-30 border-t border-[#E2E8F0] bg-white px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCycleOrientation}
          aria-pressed={isFlipped}
          className="flex h-16 items-center justify-center gap-2 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors active:bg-slate-100 sm:text-sm"
          style={{
            borderColor: isFlipped ? '#0F172A' : '#E2E8F0',
            backgroundColor: isFlipped ? '#F1F5F9' : '#FFFFFF',
          }}
        >
          <RefreshCw className="h-5 w-5 shrink-0" />
          <span className="truncate">{t.carFlipped}</span>
        </button>

        <button
          type="button"
          onClick={onToggleLocalCng}
          aria-pressed={localCngRetrofitToggle}
          className="flex h-16 items-center justify-center gap-2 rounded-xl border-2 px-2 text-xs font-extrabold transition-colors active:bg-amber-50 sm:text-sm"
          style={{
            borderColor: localCngRetrofitToggle ? '#F59E0B' : '#E2E8F0',
            backgroundColor: localCngRetrofitToggle ? '#FEF3C7' : '#FFFFFF',
          }}
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-[#B45309]" />
          <span className="truncate">{t.localCngShort}</span>
        </button>

        <button
          type="button"
          onClick={onToggleFire}
          aria-pressed={fireOrLeakActive}
          className="flex min-h-[64px] items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-2 py-1 text-center text-[11px] font-extrabold leading-tight text-white shadow-sm active:bg-red-800 sm:text-[13px]"
        >
          <Flame className="h-5 w-5 shrink-0" />
          <span>{t.fireTitle}</span>
        </button>

        <button
          type="button"
          onClick={onRepeatVoice}
          className="flex h-16 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-2 text-xs font-extrabold text-white shadow-sm active:bg-slate-700 sm:text-sm"
        >
          <span className={isSpeaking ? 'sx-pulse' : ''}>
            <Volume2 className="h-5 w-5 shrink-0" />
          </span>
          <span>{t.voice}</span>
        </button>
      </div>
    </nav>
  );
}
