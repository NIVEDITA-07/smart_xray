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
  en: 'en-IN',
  hi: 'hi-IN',
  ml: 'ml-IN',
  ta: 'ta-IN',
};

function selectBestVoice(locale: string): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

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

  const locale = LANG_LOCALE_MAP[lang] ?? 'en-IN';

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
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    const voice = selectBestVoice(locale);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Graceful fallback if browser restricts speech synthesis
  }
}
