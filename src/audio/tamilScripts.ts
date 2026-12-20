import type { ExtricationPlan } from '../types/schema';
import type { SupportedLang } from './voiceCommander';

/**
 * Resolves spoken emergency instructions in EN, HI, ML, or TA (Tamil)
 * without modifying the frozen src/types/schema.ts contract ({ en, hi, ml }).
 */
export function getLocalizedSpokenText(
  plan: ExtricationPlan,
  lang: SupportedLang
): string {
  if (plan.fireProtocol.active) {
    if (lang !== 'ta') {
      return plan.fireProtocol.spokenAlert[lang];
    }
    if (plan.fireProtocol.waterRule === 'DO_NOT_SPRAY_WATER') {
      return 'CNG தீ எச்சரிக்கை. சிலிண்டரில் தண்ணீர் தெளிக்க வேண்டாம். உடனடியாக 100 மீட்டர் வெளியேறவும். 45 டிகிரி காற்று திசையில் மட்டும் அணுகவும்.';
    }
    if (plan.fireProtocol.waterRule === 'USE_LARGE_WATER') {
      return 'EV பேட்டரி தீ எச்சரிக்கை. தொடர்ந்து அதிக அளவு தண்ணீர் ஊற்றவும். பேட்டரி பேக்கை உடைக்க வேண்டாம். 30 மீட்டர் காற்று திசையில் நிற்கவும்.';
    }
    return 'வாகன தீ எச்சரிக்கை. நிலையான நுரை அல்லது தண்ணீர் பயன்படுத்தவும். 20 மீட்டர் பாதுகாப்பு எல்லை வைத்திருக்கவும்.';
  }

  if (lang !== 'ta') {
    return plan.spokenScript[lang];
  }

  const shutoffPart = plan.activeShutoff
    ? `முதலில் ${plan.activeShutoff.label} நிறுத்தவும்.`
    : 'அனைத்து மின் இணைப்புகளும் பாதுகாப்பாக இல்லை எனக் கருதவும்.';

  const cutPart =
    plan.orderedCuts.length > 0
      ? `பீல் அண்ட் பீக் செய்த பிறகு ${plan.orderedCuts.length} பாதுகாப்பான வெட்டுகளை வரிசையாக செய்யவும்.`
      : 'முக்கிய வெட்டு பாதைகள் அடைக்கப்பட்டுள்ளன. பீல் அண்ட் பீக் செய்து கவனமாக அணுகவும்.';

  return `${plan.vehicle.name}. ${shutoffPart} ${cutPart}`;
}

export const UI_LABELS: Record<
  'scanTitle' | 'fireTitle',
  Record<SupportedLang, string>
> = {
  scanTitle: {
    en: 'SCAN RESCUE QR / NUMBER PLATE',
    hi: 'QR / नंबर प्लेट स्कैन',
    ml: 'QR / നമ്പർ പ്ലേറ്റ് സ്കാൻ',
    ta: 'QR / எண் தகடு ஸ்கேன்',
  },
  fireTitle: {
    en: 'FIRE / HISS / SMOKE',
    hi: 'आग / फुफकार / धुआं',
    ml: 'തീ / ശബ്ദം / പുക',
    ta: 'தீ / சீறல் / புகை',
  },
};
