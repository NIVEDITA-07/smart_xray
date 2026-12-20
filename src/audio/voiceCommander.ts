export type SupportedLang = 'en' | 'hi' | 'ml' | 'ta';

interface AndroidTtsBridge {
  speak: (text: string, localeTag: string) => void;
  stop: () => void;
}

declare global {
  interface Window {
    AndroidTTS?: AndroidTtsBridge;
  }
}

const LANG_LOCALE_MAP: Record<SupportedLang, string> = {
  en: 'en-US',
  hi: 'hi-IN',
  ml: 'ml-IN',
  ta: 'ta-IN',
};

const PREFERRED_ENGLISH_VOICES = [
  'google uk english male',
  'google us english',
  'microsoft christopher',
  'microsoft guy',
  'microsoft aria',
  'daniel',
  'samantha',
  'natural',
];

function selectBestVoice(
  locale: string,
  lang: SupportedLang
): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // For English, rank natural / modern command voices first
    if (lang === 'en') {
      const englishVoices = voices.filter((v) =>
        v.lang.toLowerCase().startsWith('en')
      );
      if (englishVoices.length > 0) {
        let best: SpeechSynthesisVoice = englishVoices[0];
        let bestScore = -1;
        for (const v of englishVoices) {
          const name = v.name.toLowerCase();
          const vLang = v.lang.toLowerCase();
          let score = v.localService ? 20 : 10;
          if (vLang === 'en-us' || vLang === 'en-gb') score += 15;
          for (let i = 0; i < PREFERRED_ENGLISH_VOICES.length; i++) {
            if (name.includes(PREFERRED_ENGLISH_VOICES[i])) {
              score += 50 - i * 4;
              break;
            }
          }
          if (score > bestScore) {
            bestScore = score;
            best = v;
          }
        }
        return best;
      }
    }

    const exact = voices.find(
      (v) => v.lang.toLowerCase() === locale.toLowerCase()
    );
    if (exact) return exact;

    const langPrefix = locale.split('-')[0].toLowerCase();
    const prefixMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(langPrefix)
    );
    if (prefixMatch) return prefixMatch;

    return null;
  } catch {
    return null;
  }
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined') return;

  if (window.AndroidTTS) {
    try {
      window.AndroidTTS.stop();
    } catch {
      // Ignore native bridge cleanup error
    }
    return;
  }

  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Graceful no-op when speech synthesis is unavailable or blocked
  }
}

export function speakEmergencyPrompt(text: string, lang: SupportedLang): void {
  if (typeof window === 'undefined') return;
  const trimmed = text.trim();
  if (!trimmed) return;

  const locale = LANG_LOCALE_MAP[lang] ?? 'en-US';

  // 1. Native Android TTS bridge inside Capacitor APK (works 100% offline!)
  if (window.AndroidTTS) {
    try {
      window.AndroidTTS.speak(trimmed, locale);
      return;
    } catch {
      // Fall through to Web Speech API if native bridge fails
    }
  }

  // 2. Web Speech API fallback for Chrome / PWA browsers
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = locale;
    // Crisp, slightly deeper tactical cadence for English; keep HI/ML/TA unchanged
    utterance.rate = lang === 'en' ? 1.03 : 0.96;
    utterance.pitch = lang === 'en' ? 0.93 : 1.0;

    const voice = selectBestVoice(locale, lang);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful fallback if browser restricts speech synthesis
  }
}
