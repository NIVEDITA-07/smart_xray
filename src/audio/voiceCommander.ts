export type SupportedLang = 'en' | 'hi' | 'ml' | 'ta';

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
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Graceful no-op when speech synthesis is unavailable or blocked
  }
}

export function speakEmergencyPrompt(text: string, lang: SupportedLang): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  const trimmed = text.trim();
  if (!trimmed) return;

  try {
    window.speechSynthesis.cancel();
    const locale = LANG_LOCALE_MAP[lang] ?? 'en-IN';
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
