import type { SupportedLang } from './voiceCommander';

export interface AppStrings {
  // Header & Telemetry
  offlineBadge: string;
  zeroKbNet: string;
  offlinePwaModels: string;
  catalogFootprint: string;
  readyIn: string;
  cachedPwa: string;
  airplaneMode: string;

  // Home Screen
  searchHomePlaceholder: string;
  scanTitle: string;
  scanSubtitle: string;
  localCngKit: string;
  localCngSubtitle: string;
  on: string;
  off: string;
  browseAllModels: string;
  shutoffSingular: string;
  shutoffPlural: string;
  noMatchHome: string;
  unlistedWreckTitle: string;
  unlistedWreckSubtitle: string;

  // Models Screen
  home: string;
  selectVehicleVariant: string;
  filterModelsPlaceholder: string;
  allBrands: string;
  allTiers: string;
  t1Verified: string;
  t2Platform: string;
  t3Conservative: string;
  showingModels: string;
  noMatchingVehicle: string;
  cantFindFallback: string;

  // Cockpit
  basicCutter: string;
  heavyHydraulic: string;
  peelPeekBanner: string;
  capacitorWait: string;
  waitNone: string;
  airbagStandoff: string;
  handoffTo108: string;
  printSheet: string;

  // Glove Action Bar
  carFlipped: string;
  localCngShort: string;
  fireTitle: string;
  voice: string;

  // Fire Overlay
  oppositeWaterHazard: string;
  exitFireMode: string;
  repeatEmergencyAlert: string;
  evacuateMeters: string;
  upwindSmokeZone: string;
  standardPerimeter: string;
  cngHeadline: string;
  evHeadline: string;
  petrolHeadline: string;
  cngBullets: string[];
  evBullets: string[];
  petrolBullets: string[];

  // QR & Number Plate Scanner
  scanQrTab: string;
  scanPlateTab: string;
  plateInternetTitle: string;
  plateInternetBody: string;
  plateInternetContinue: string;
  plateInternetUseQr: string;
  plateAlignHint: string;
  greenEvDetected: string;
  filterEvModels: string;
  enterPlatePlaceholder: string;
  findVehicle: string;
  demoPlatesLabel: string;
  fourWheelerOnlyTitle: string;
  fourWheelerOnlyBody: string;
  fourWheelerOnlyAck: string;
  scannerTitle: string;
  scannerSubtitle: string;

  // 108 Handoff Modal
  handoffTitle: string;
  goldenHourChecklist: string;
  check1Title: string;
  check2Title: string;
  check3Title: string;
  check4Title: string;
  traumaSummary: string;
  copyFor108: string;
  copied108: string;
  printCard: string;
}

export const TRANSLATIONS: Record<SupportedLang, AppStrings> = {
  en: {
    offlineBadge: 'OFFLINE',
    zeroKbNet: '0 KB NET',
    offlinePwaModels: 'INDIAN MODELS',
    catalogFootprint: '71 KB CATALOG • 0 KB NET',
    readyIn: 'READY IN',
    cachedPwa: 'CACHED PWA',
    airplaneMode: 'AIRPLANE MODE',

    searchHomePlaceholder: 'Search brand, model, variant (e.g. Punch iCNG)...',
    scanTitle: 'SCAN RESCUE QR / NUMBER PLATE',
    scanSubtitle: '1-second offline QR or camera plate scan',
    localCngKit: 'LOCAL CNG KIT',
    localCngSubtitle: 'Aftermarket retrofit no-cut lock',
    on: 'ON',
    off: 'OFF',
    browseAllModels: 'Browse All Models',
    shutoffSingular: 'SHUTOFF',
    shutoffPlural: 'SHUTOFFS',
    noMatchHome: 'NO MATCH — TAP BROWSE ALL OR UNLISTED WRECK',
    unlistedWreckTitle: 'UNLISTED WRECK / UNKNOWN FUEL',
    unlistedWreckSubtitle: 'Conservative Lock',

    home: 'Home',
    selectVehicleVariant: 'Select Vehicle & Variant',
    filterModelsPlaceholder: 'Filter by brand, model, variant...',
    allBrands: 'All Brands',
    allTiers: 'ALL TIERS',
    t1Verified: 'T1 VERIFIED',
    t2Platform: 'T2 PLATFORM',
    t3Conservative: 'T3 CONSERVATIVE',
    showingModels: 'Indian models',
    noMatchingVehicle: 'NO MATCHING VEHICLE',
    cantFindFallback: "Can't find vehicle? Open Unlisted Wreck Fallback",

    basicCutter: 'Basic Cutter',
    heavyHydraulic: 'Heavy Hydraulic',
    peelPeekBanner: 'PEEL & PEEK BEFORE EVERY CUT • OFFICER IN CHARGE DECIDES',
    capacitorWait: 'CAPACITOR WAIT',
    waitNone: 'NONE',
    airbagStandoff: '5-10-20 AIRBAG STANDOFF',
    handoffTo108: 'HANDOFF TO 108',
    printSheet: 'PRINT SHEET',

    carFlipped: 'CAR FLIPPED',
    localCngShort: 'LOCAL CNG',
    fireTitle: 'FIRE / HISS / SMOKE',
    voice: 'VOICE',

    oppositeWaterHazard: 'OPPOSITE-WATER HAZARD',
    exitFireMode: 'EXIT FIRE MODE',
    repeatEmergencyAlert: 'REPEAT EMERGENCY VOICE ALERT',
    evacuateMeters: 'EVACUATE',
    upwindSmokeZone: 'UPWIND SMOKE ZONE',
    standardPerimeter: 'STANDARD PERIMETER',
    cngHeadline: 'DO NOT SPRAY WATER — CNG FIRE / GAS LEAK',
    evHeadline: 'USE CONTINUOUS LARGE-VOLUME WATER — EV THERMAL RUNAWAY',
    petrolHeadline: 'PETROL / BORON FIRE — USE STANDARD FOAM & 20M PERIMETER',
    cngBullets: [
      'Evacuate all personnel & bystanders 100 meters immediately.',
      'PRD 104°C blast warning: spraying water cools relief valve and risks cylinder rupture.',
      'Expect a 15–30 ft high-velocity jet flame along the rear/underbody vent axis.',
      'Approach ONLY at 45° upwind — never from rear/vent axis; let controlled gas burn off.',
    ],
    evBullets: [
      'Establish 30m upwind exclusion zone for toxic smoke & HF gas.',
      'Apply continuous large-volume water flood to cool the HV battery pack.',
      'Do NOT breach, puncture, or pry open the HV battery enclosure.',
      'Monitor continuously for delayed lithium-ion re-ignition.',
    ],
    petrolBullets: [
      'Apply AFFF foam or dry chemical; avoid spreading liquid fuel with water jets.',
      'Maintain 20m upwind perimeter and watch for undeployed airbag inflators.',
      'Disconnect 12V battery only after flames are knocked down.',
    ],

    scanQrTab: 'SCAN QR STICKER',
    scanPlateTab: 'SCAN NUMBER PLATE',
    plateInternetTitle: 'Internet Needed for Live Plate Lookup',
    plateInternetBody:
      'Indian number plates do not store car model or fuel offline — full plate lookup needs MoRTH Vahan API (internet). Offline right now: camera detects Green EV plates & matches 24 demo plates.',
    plateInternetContinue: 'CONTINUE PLATE SCAN',
    plateInternetUseQr: 'USE OFFLINE QR',
    plateAlignHint: 'Align Indian Number Plate inside box (Green = EV auto-detect)',
    greenEvDetected: 'GREEN EV PLATE DETECTED!',
    filterEvModels: 'OPEN EV MODELS',
    enterPlatePlaceholder: 'Enter plate (e.g. KL-07-EV-2026)',
    findVehicle: 'FIND',
    demoPlatesLabel: 'QUICK DEMO PLATES (OFFLINE)',
    fourWheelerOnlyTitle: '4-Wheeler Vehicles Only',
    fourWheelerOnlyBody:
      'Smart X-Ray is built strictly for 4-wheeler+ enclosed cabins (cars, SUVs, vans, buses). 2-wheelers & 3-wheelers do not use hydraulic extrication — stabilize victim & call 108 directly.',
    fourWheelerOnlyAck: 'GOT IT — SCAN 4-WHEELER',
    scannerTitle: 'Scan Vehicle',
    scannerSubtitle: 'Point at Rescue QR or 4-wheeler plate',

    handoffTitle: 'HANDOFF TO 108 AMBULANCE',
    goldenHourChecklist: 'Golden-Hour Extrication Checklist',
    check1Title: '1. Vehicle Stabilized (Chocks / Cribbing)',
    check2Title: '2. Power / Fuel Shutoff Verified',
    check3Title: '3. Peel & Peek Trim Check Completed',
    check4Title: '4. Victim Extricated & C-Spine Ready',
    traumaSummary: '108 Paramedic Trauma Summary',
    copyFor108: 'COPY FOR 108',
    copied108: 'COPIED 108',
    printCard: 'PRINT CARD',
  },

  hi: {
    offlineBadge: 'ऑफ़लाइन',
    zeroKbNet: '0 KB नेट',
    offlinePwaModels: 'भारतीय वाहन',
    catalogFootprint: '71 KB डेटा • 0 KB इंटरनेट',
    readyIn: 'तैयार:',
    cachedPwa: 'ऑफ़लाइन तैयार',
    airplaneMode: 'एयरप्लेन मोड',

    searchHomePlaceholder: 'ब्रांड, मॉडल खोजें (जैसे Punch iCNG)...',
    scanTitle: 'QR / नंबर प्लेट स्कैन',
    scanSubtitle: '1 सेकंड में ऑफ़लाइन QR या प्लेट स्कैन',
    localCngKit: 'लोकल CNG किट',
    localCngSubtitle: 'आफ्टरमार्केट रेट्रोफिट नो-कट लॉक',
    on: 'चालू',
    off: 'बंद',
    browseAllModels: 'सभी मॉडल देखें',
    shutoffSingular: 'शटऑफ',
    shutoffPlural: 'शटऑफ',
    noMatchHome: 'कोई मिलान नहीं — सभी मॉडल या अज्ञात वाहन चुनें',
    unlistedWreckTitle: 'अज्ञात वाहन / अनलिस्टेड कार',
    unlistedWreckSubtitle: 'सुरक्षित कंजर्वेटिव लॉक',

    home: 'होम',
    selectVehicleVariant: 'वाहन और वेरिएंट चुनें',
    filterModelsPlaceholder: 'ब्रांड या मॉडल लिखें...',
    allBrands: 'सभी ब्रांड',
    allTiers: 'सभी स्तर',
    t1Verified: 'T1 सत्यापित',
    t2Platform: 'T2 प्लेटफॉर्म',
    t3Conservative: 'T3 सुरक्षित लॉक',
    showingModels: 'भारतीय मॉडल',
    noMatchingVehicle: 'कोई वाहन नहीं मिला',
    cantFindFallback: 'वाहन नहीं मिला? अज्ञात वाहन सुरक्षा मोड खोलें',

    basicCutter: 'बेसिक कटर',
    heavyHydraulic: 'हैवी हाइड्रोलिक',
    peelPeekBanner: 'हर कट से पहले ट्रिम हटाकर जांचें • अधिकारी का निर्णय अंतिम',
    capacitorWait: 'कैपेसिटर प्रतीक्षा',
    waitNone: 'नहीं',
    airbagStandoff: '5-10-20 एयरबैग दूरी',
    handoffTo108: '108 को हैंडऑफ',
    printSheet: 'शीट प्रिंट करें',

    carFlipped: 'कार पलटी है',
    localCngShort: 'लोकल CNG',
    fireTitle: 'आग / फुफकार / धुआं',
    voice: 'आवाज़',

    oppositeWaterHazard: 'विपरीत-पानी खतरा नियम',
    exitFireMode: 'फायर मोड बंद करें',
    repeatEmergencyAlert: 'आपातकालीन आवाज़ फिर सुनें',
    evacuateMeters: 'दूर हटें',
    upwindSmokeZone: 'हवा की दिशा धुआं क्षेत्र',
    standardPerimeter: 'सुरक्षा घेरा',
    cngHeadline: 'पानी बिल्कुल न डालें — CNG आग / गैस रिसाव',
    evHeadline: 'लगातार भारी पानी डालें — EV बैटरी थर्मल रनअवे',
    petrolHeadline: 'पेट्रोल आग — फोम का उपयोग करें और 20M दूर रहें',
    cngBullets: [
      'सभी कर्मियों और लोगों को तुरंत 100 मीटर दूर हटाएं।',
      'PRD 104°C विस्फोट चेतावनी: पानी डालने से वाल्व ठंडा होकर सिलेंडर फट सकता है।',
      'पीछे या नीचे से 15–30 फुट की तेज गैस लपट निकल सकती है।',
      'केवल 45° हवा की दिशा से पास आएं — पीछे से कभी न जाएं।',
    ],
    evBullets: [
      'जहरीले धुएं और HF गैस से बचने के लिए हवा की तरफ 30 मीटर दूर रहें।',
      'HV बैटरी पैक को ठंडा करने के लिए लगातार भारी मात्रा में पानी डालें।',
      'बैटरी पैक को कभी न तोड़ें या पंचर न करें।',
      'आग बुझने के बाद भी दोबारा आग लगने की निगरानी रखें।',
    ],
    petrolBullets: [
      'AFFF फोम या ड्राई केमिकल का उपयोग करें; पानी की सीधी धार न मारें।',
      '20 मीटर की सुरक्षित दूरी रखें और एयरबैग इन्फ्लेटर से सावधान रहें।',
      'आग बुझने के बाद ही 12V बैटरी हटाएं।',
    ],

    scanQrTab: 'QR स्टिकर स्कैन',
    scanPlateTab: 'नंबर प्लेट स्कैन',
    plateInternetTitle: 'लाइव नंबर प्लेट के लिए इंटरनेट जरूरी है',
    plateInternetBody:
      'भारतीय नंबर प्लेट में कार का मॉडल या ईंधन ऑफ़लाइन नहीं होता — पूरी जानकारी के लिए MoRTH वाहन API (इंटरनेट) चाहिए। अभी ऑफ़लाइन: कैमरा हरी EV प्लेट पहचानता है और 24 डेमो प्लेट मिलाता है।',
    plateInternetContinue: 'प्लेट स्कैन जारी रखें',
    plateInternetUseQr: 'ऑफ़लाइन QR चुनें',
    plateAlignHint: 'बॉक्स के अंदर नंबर प्लेट रखें (हरी प्लेट = EV पहचान)',
    greenEvDetected: 'हरी EV नंबर प्लेट मिली!',
    filterEvModels: 'EV मॉडल खोलें',
    enterPlatePlaceholder: 'नंबर प्लेट लिखें (जैसे KL-07-EV-2026)',
    findVehicle: 'खोजें',
    demoPlatesLabel: 'डेमो नंबर प्लेट (ऑफ़लाइन)',
    fourWheelerOnlyTitle: 'केवल 4-व्हीलर वाहनों के लिए',
    fourWheelerOnlyBody:
      'Smart X-Ray केवल 4-व्हीलर और बड़े वाहनों (कार, SUV, वैन, बस) के लिए है। 2-व्हीलर या 3-व्हीलर में हाइड्रोलिक कटिंग की जरूरत नहीं — घायल को स्थिर करें और 108 बुलाएं।',
    fourWheelerOnlyAck: 'समझ गया — 4-व्हीलर स्कैन करें',
    scannerTitle: 'वाहन स्कैन करें',
    scannerSubtitle: 'QR या 4-व्हीलर नंबर प्लेट दिखाएं',

    handoffTitle: '108 एम्बुलेंस हैंडऑफ',
    goldenHourChecklist: 'गोल्डन-आवर बचाव चेकलिस्ट',
    check1Title: '1. वाहन स्थिर किया गया (चॉक्स / क्रिबिंग)',
    check2Title: '2. पावर / ईंधन शटऑफ सत्यापित',
    check3Title: '3. पील एंड पीक ट्रिम जांच पूरी',
    check4Title: '4. घायल को सुरक्षित निकाला गया',
    traumaSummary: '108 पैरामेडिक सारांश',
    copyFor108: '108 के लिए कॉपी',
    copied108: 'कॉपी हो गया',
    printCard: 'कार्ड प्रिंट करें',
  },

  ml: {
    offlineBadge: 'ഓഫ്‌ലൈൻ',
    zeroKbNet: '0 KB നെറ്റ്',
    offlinePwaModels: 'ഇന്ത്യൻ വാഹനങ്ങൾ',
    catalogFootprint: '71 KB ഡാറ്റ • 0 KB നെറ്റ്',
    readyIn: 'തയ്യാർ:',
    cachedPwa: 'ഓഫ്‌ലൈൻ തയ്യാർ',
    airplaneMode: 'എയർപ്ലെയിൻ മോഡ്',

    searchHomePlaceholder: 'ബ്രാൻഡ്, മോഡൽ തിരയുക (ഉദാ: Punch iCNG)...',
    scanTitle: 'QR / നമ്പർ പ്ലേറ്റ് സ്കാൻ',
    scanSubtitle: '1 സെക്കൻഡിൽ ഓഫ്‌ലൈൻ QR അല്ലെങ്കിൽ പ്ലേറ്റ് സ്കാൻ',
    localCngKit: 'ലോക്കൽ CNG കിറ്റ്',
    localCngSubtitle: 'ആഫ്റ്റർമാർക്കറ്റ് നോ-കട്ട് സുരക്ഷാ ലോക്ക്',
    on: 'ഓൺ',
    off: 'ഓഫ്',
    browseAllModels: 'എല്ലാ മോഡലുകളും കാണുക',
    shutoffSingular: 'ഷട്ട്ഓഫ്',
    shutoffPlural: 'ഷട്ട്ഓഫുകൾ',
    noMatchHome: 'പൊരുത്തമില്ല — എല്ലാ മോഡലുകളും കാണുക',
    unlistedWreckTitle: 'പട്ടികയിലില്ലാത്ത വാഹനം',
    unlistedWreckSubtitle: 'സുരക്ഷിത കൺസർവേറ്റീവ് ലോക്ക്',

    home: 'ഹോം',
    selectVehicleVariant: 'വാഹനവും വേരിയന്റും തിരഞ്ഞെടുക്കുക',
    filterModelsPlaceholder: 'ബ്രാൻഡ് അല്ലെങ്കിൽ മോഡൽ തിരയുക...',
    allBrands: 'എല്ലാ ബ്രാൻഡുകളും',
    allTiers: 'എല്ലാ ടിയറുകളും',
    t1Verified: 'T1 സ്ഥിരീകരിച്ചത്',
    t2Platform: 'T2 പ്ലാറ്റ്‌ഫോം',
    t3Conservative: 'T3 സുരക്ഷാ ലോക്ക്',
    showingModels: 'ഇന്ത്യൻ മോഡലുകൾ',
    noMatchingVehicle: 'വാഹനം കണ്ടെത്തിയില്ല',
    cantFindFallback: 'വാഹനം കാണുന്നില്ലേ? സുരക്ഷിത ഫോൾബാക്ക് തുറക്കുക',

    basicCutter: 'ബേസിക് കട്ടർ',
    heavyHydraulic: 'ഹെവി ഹൈഡ്രോളിക്',
    peelPeekBanner: 'ഓരോ കട്ടിനും മുമ്പ് ട്രിം നീക്കി പരിശോധിക്കുക • ഓഫീസർ തീരുമാനിക്കും',
    capacitorWait: 'കപ്പാസിറ്റർ കാത്തിരിപ്പ്',
    waitNone: 'ഇല്ല',
    airbagStandoff: '5-10-20 എയർബാഗ് അകലം',
    handoffTo108: '108-ലേക്ക് കൈമാറുക',
    printSheet: 'ഷീറ്റ് പ്രിന്റ് ചെയ്യുക',

    carFlipped: 'കാർ മറിഞ്ഞു',
    localCngShort: 'ലോക്കൽ CNG',
    fireTitle: 'തീ / ശബ്ദം / പുക',
    voice: 'ശബ്ദം',

    oppositeWaterHazard: 'വിപരീത-വെള്ളം അപകട നിയമം',
    exitFireMode: 'ഫയർ മോഡ് നിർത്തുക',
    repeatEmergencyAlert: 'അടിയന്തര ശബ്ദ സന്ദേശം വീണ്ടും കേൾക്കുക',
    evacuateMeters: 'മാറി നിൽക്കുക',
    upwindSmokeZone: 'കാറ്റിന് എതിർദിശ പുക മേഖല',
    standardPerimeter: 'സുരക്ഷാ മേഖല',
    cngHeadline: 'വെള്ളം ഒഴിക്കരുത് — CNG തീ / വാതക ചോർച്ച',
    evHeadline: 'തുടർച്ചയായി ധാരാളം വെള്ളം ഒഴിക്കുക — EV ബാറ്ററി തീ',
    petrolHeadline: 'പെട്രോൾ തീ — ഫോം ഉപയോഗിക്കുക & 20M അകലം പാലിക്കുക',
    cngBullets: [
      'എല്ലാ ജീവനക്കാരും പൊതുജനങ്ങളും ഉടൻ 100 മീറ്റർ അകലേക്ക് മാറുക.',
      'PRD 104°C സ്ഫോടന മുന്നറിയിപ്പ്: വെള്ളം ഒഴിച്ചാൽ സിലിണ്ടർ പൊട്ടിത്തെറിക്കാൻ സാധ്യതയുണ്ട്.',
      'പിന്നിൽ നിന്നോ അടിയിൽ നിന്നോ 15–30 അടി തീജ്വാല വരാം.',
      '45° കാറ്റിന് എതിർദിശയിലൂടെ മാത്രം സമീപിക്കുക — പിന്നിൽ നിന്ന് വരരുത്.',
    ],
    evBullets: [
      'വിഷപ്പുകയും HF വാതകവും ഒഴിവാക്കാൻ 30 മീറ്റർ അകലം പാലിക്കുക.',
      'HV ബാറ്ററി തണുപ്പിക്കാൻ തുടർച്ചയായി ധാരാളം വെള്ളം ഒഴിക്കുക.',
      'HV ബാറ്ററി പാക്ക് പൊളിക്കുകയോ തുളയ്ക്കുകയോ ചെയ്യരുത്.',
      'തീ അണഞ്ഞ ശേഷവും വീണ്ടും കത്തുന്നത് നിരീക്ഷിക്കുക.',
    ],
    petrolBullets: [
      'AFFF ഫോം അല്ലെങ്കിൽ ഡ്രൈ കെമിക്കൽ ഉപയോഗിക്കുക.',
      '20 മീറ്റർ സുരക്ഷിത അകലം പാലിക്കുക; എയർബാഗ് ഇൻഫ്ലേറ്റർ ശ്രദ്ധിക്കുക.',
      'തീ നിയന്ത്രണത്തിലായ ശേഷം മാത്രം 12V ബാറ്ററി വിച്ഛേദിക്കുക.',
    ],

    scanQrTab: 'QR സ്റ്റിക്കർ സ്കാൻ',
    scanPlateTab: 'നമ്പർ പ്ലേറ്റ് സ്കാൻ',
    plateInternetTitle: 'ലൈവ് പ്ലേറ്റ് തിരച്ചിലിന് ഇന്റർനെറ്റ് വേണം',
    plateInternetBody:
      'ഇന്ത്യൻ നമ്പർ പ്ലേറ്റിൽ വാഹന മോഡലോ ഇന്ധനമോ ഓഫ്‌ലൈനായി ലഭിക്കില്ല — പൂർണ്ണ വിവരത്തിന് MoRTH വാഹൻ API (ഇന്റർനെറ്റ്) വേണം. ഇപ്പോൾ ഓഫ്‌ലൈനിൽ: ക്യാമറ പച്ച EV പ്ലേറ്റ് തിരിച്ചറിയുകയും 24 ഡെമോ പ്ലേറ്റുകൾ കണ്ടെത്തുകയും ചെയ്യും.',
    plateInternetContinue: 'പ്ലേറ്റ് സ്കാൻ തുടരുക',
    plateInternetUseQr: 'ഓഫ്‌ലൈൻ QR ഉപയോഗിക്കുക',
    plateAlignHint: 'ബോക്സിനുള്ളിൽ നമ്പർ പ്ലേറ്റ് പിടിക്കുക (പച്ച = EV)',
    greenEvDetected: 'പച്ച EV പ്ലേറ്റ് കണ്ടെത്തി!',
    filterEvModels: 'EV മോഡലുകൾ കാണുക',
    enterPlatePlaceholder: 'പ്ലേറ്റ് നൽകുക (ഉദാ: KL-07-EV-2026)',
    findVehicle: 'തിരയുക',
    demoPlatesLabel: 'ഡെമോ നമ്പർ പ്ലേറ്റുകൾ (ഓഫ്‌ലൈൻ)',
    fourWheelerOnlyTitle: '4-വീലർ വാഹനങ്ങൾക്ക് മാത്രം',
    fourWheelerOnlyBody:
      'Smart X-Ray 4-വീലർ, വലിയ വാഹനങ്ങൾക്കായി (കാർ, SUV, വാൻ, ബസ്) മാത്രമുള്ളതാണ്. 2-വീലർ/3-വീലർ വാഹനങ്ങൾക്ക് ഹൈഡ്രോളിക് കട്ടിംഗ് ആവശ്യമില്ല — 108 ആംബുലൻസ് വിളിക്കുക.',
    fourWheelerOnlyAck: 'മനസ്സിലായി — 4-വീലർ സ്കാൻ ചെയ്യുക',
    scannerTitle: 'വാഹനം സ്കാൻ ചെയ്യുക',
    scannerSubtitle: 'QR അല്ലെങ്കിൽ 4-വീലർ പ്ലേറ്റ് കാണിക്കുക',

    handoffTitle: '108 ആംബുലൻസ് കൈമാറ്റം',
    goldenHourChecklist: 'ഗോൾഡൻ-അവർ രക്ഷാ ചെക്ക്‌ലിസ്റ്റ്',
    check1Title: '1. വാഹനം സ്ഥിരപ്പെടുത്തി (ചോക്കുകൾ)',
    check2Title: '2. പവർ / ഇന്ധന ഷട്ട്ഓഫ് പൂർത്തിയാക്കി',
    check3Title: '3. പീൽ & പീക്ക് ട്രിം പരിശോധന പൂർത്തിയാക്കി',
    check4Title: '4. പരിക്കേറ്റയാളെ സുരക്ഷിതമായി പുറത്തെടുത്തു',
    traumaSummary: '108 പാരാമെഡിക് സംഗ്രഹം',
    copyFor108: '108-നായി കോപ്പി ചെയ്യുക',
    copied108: 'കോപ്പി ചെയ്തു',
    printCard: 'കാർഡ് പ്രിന്റ് ചെയ്യുക',
  },

  ta: {
    offlineBadge: 'ஆஃப்லைன்',
    zeroKbNet: '0 KB நெட்',
    offlinePwaModels: 'இந்திய வாகனங்கள்',
    catalogFootprint: '71 KB தரவு • 0 KB நெட்',
    readyIn: 'தயார்:',
    cachedPwa: 'ஆஃப்லைன் தயார்',
    airplaneMode: 'ஏர்பிளேன் மோட்',

    searchHomePlaceholder: 'பிராண்ட், மாடல் தேடு (எ.கா. Punch iCNG)...',
    scanTitle: 'QR / எண் தகடு ஸ்கேன்',
    scanSubtitle: '1 வினாடியில் ஆஃப்லைன் QR அல்லது எண் தகடு ஸ்கேன்',
    localCngKit: 'உள்ளூர் CNG கிட்',
    localCngSubtitle: 'ஆஃப்டர்மார்க்கெட் நோ-கட் பாதுகாப்பு பூட்டு',
    on: 'ஆன்',
    off: 'ஆஃப்',
    browseAllModels: 'அனைத்து மாடல்களும்',
    shutoffSingular: 'ஷட்ஆஃப்',
    shutoffPlural: 'ஷட்ஆஃப்கள்',
    noMatchHome: 'பொருத்தமில்லை — அனைத்து மாடல்களும் பார்க்கவும்',
    unlistedWreckTitle: 'பட்டியலில் இல்லாத வாகனம்',
    unlistedWreckSubtitle: 'பாதுகாப்பு பூட்டு முறை',

    home: 'முகப்பு',
    selectVehicleVariant: 'வாகனம் & வகையைத் தேர்ந்தெடுக்கவும்',
    filterModelsPlaceholder: 'பிராண்ட் அல்லது மாடல் தேடு...',
    allBrands: 'அனைத்து பிராண்ட்',
    allTiers: 'அனைத்து நிலை',
    t1Verified: 'T1 உறுதிசெய்யப்பட்டது',
    t2Platform: 'T2 பிளாட்ஃபார்ம்',
    t3Conservative: 'T3 பாதுகாப்பு பூட்டு',
    showingModels: 'இந்திய மாடல்கள்',
    noMatchingVehicle: 'வாகனம் கிடைக்கவில்லை',
    cantFindFallback: 'வாகனம் இல்லையா? பாதுகாப்பு ஃபால்பேக் திறக்கவும்',

    basicCutter: 'அடிப்படை கட்டர்',
    heavyHydraulic: 'ஹெவி ஹைட்ராலிக்',
    peelPeekBanner: 'ஒவ்வொரு வெட்டுக்கும் முன் டிரிம் நீக்கி பார்க்கவும் • அதிகாரி முடிவு இறுதி',
    capacitorWait: 'கெபாசிட்டர் காத்திருப்பு',
    waitNone: 'இல்லை',
    airbagStandoff: '5-10-20 ஏர்பேக் இடைவெளி',
    handoffTo108: '108-க்கு ஒப்படைப்பு',
    printSheet: 'அச்சு தாள்',

    carFlipped: 'கார் கவிழ்ந்தது',
    localCngShort: 'உள்ளூர் CNG',
    fireTitle: 'தீ / சீறல் / புகை',
    voice: 'குரல்',

    oppositeWaterHazard: 'எதிர்-தண்ணீர் ஆபத்து விதி',
    exitFireMode: 'தீ எச்சரிக்கை மூடு',
    repeatEmergencyAlert: 'அவசர குரல் எச்சரிக்கையை மீண்டும் கேள்',
    evacuateMeters: 'வெளியேறவும்',
    upwindSmokeZone: 'காற்று திசை புகை பகுதி',
    standardPerimeter: 'பாதுகாப்பு எல்லை',
    cngHeadline: 'தண்ணீர் தெளிக்க வேண்டாம் — CNG தீ / வாயு கசிவு',
    evHeadline: 'தொடர்ந்து அதிக தண்ணீர் ஊற்றவும் — EV பேட்டரி தீ',
    petrolHeadline: 'பெட்ரோல் தீ — ஃபோம் பயன்படுத்தவும் & 20M தள்ளி நிற்கவும்',
    cngBullets: [
      'அனைவரும் உடனடியாக 100 மீட்டர் தூரம் வெளியேறவும்.',
      'PRD 104°C வெடிப்பு எச்சரிக்கை: தண்ணீர் தெளித்தால் சிலிண்டர் வெடிக்கலாம்.',
      'பின்புறம் அல்லது அடிப்பகுதியில் 15–30 அடி தீப்பிழம்பு வரும்.',
      '45° காற்று திசையில் மட்டும் அணுகவும் — பின்புறம் செல்ல வேண்டாம்.',
    ],
    evBullets: [
      'நச்சுப் புகை மற்றும் HF வாயுவிலிருந்து 30 மீட்டர் தள்ளி நிற்கவும்.',
      'HV பேட்டரியை குளிர்விக்க தொடர்ந்து அதிக அளவு தண்ணீர் ஊற்றவும்.',
      'HV பேட்டரி பேக்கை உடைக்கவோ துளையிடவோ வேண்டாம்.',
      'தீ அணைந்த பிறகும் மீண்டும் தீப்பற்றாமல் கண்காணிக்கவும்.',
    ],
    petrolBullets: [
      'AFFF ஃபோம் அல்லது உலர் ரசாயனம் பயன்படுத்தவும்.',
      '20 மீட்டர் பாதுகாப்பு தூரம் வைத்து ஏர்பேக் இன்ஃப்ளேட்டரை கவனிக்கவும்.',
      'தீ கட்டுப்பட்ட பிறகே 12V பேட்டரியை துண்டிக்கவும்.',
    ],

    scanQrTab: 'QR ஸ்டிக்கர் ஸ்கேன்',
    scanPlateTab: 'எண் தகடு ஸ்கேன்',
    plateInternetTitle: 'நேரடி எண் தகடு தேடலுக்கு இணையம் தேவை',
    plateInternetBody:
      'இந்திய எண் தகடில் கார் மாடல் அல்லது எரிபொருள் ஆஃப்லைனில் இருக்காது — முழு விவரத்திற்கு MoRTH வாஹன் API (இணையம்) தேவை. தற்போது ஆஃப்லைனில்: கேமரா பச்சை EV தகட்டை கண்டறிந்து 24 டெமோ தகடுகளைப் பொருத்தும்.',
    plateInternetContinue: 'எண் தகடு ஸ்கேன் தொடர்',
    plateInternetUseQr: 'ஆஃப்லைன் QR பயன்படுத்து',
    plateAlignHint: 'பெட்டிக்குள் எண் தகட்டை வைக்கவும் (பச்சை = EV)',
    greenEvDetected: 'பச்சை EV எண் தகடு கண்டறியப்பட்டது!',
    filterEvModels: 'EV மாடல்களை திற',
    enterPlatePlaceholder: 'எண் தகடு உள்ளிடுக (எ.கா. KL-07-EV-2026)',
    findVehicle: 'தேடு',
    demoPlatesLabel: 'டெமோ எண் தகடுகள் (ஆஃப்லைன்)',
    fourWheelerOnlyTitle: '4-சக்கர வாகனங்களுக்கு மட்டும்',
    fourWheelerOnlyBody:
      'Smart X-Ray 4-சக்கர மற்றும் பெரிய வாகனங்களுக்கு (கார், SUV, வேன், பேருந்து) மட்டுமே. 2-சக்கர / 3-சக்கர வாகனங்களுக்கு ஹைட்ராலிக் கட்டிங் தேவையில்லை — 108 அழைக்கவும்.',
    fourWheelerOnlyAck: 'புரிந்தது — 4-சக்கர வாகனம் ஸ்கேன்',
    scannerTitle: 'வாகனம் ஸ்கேன்',
    scannerSubtitle: 'QR அல்லது 4-சக்கர எண் தகட்டை காட்டுக',

    handoffTitle: '108 ஆம்புலன்ஸ் ஒப்படைப்பு',
    goldenHourChecklist: 'கோல்டன்-அவர் மீட்பு பட்டியல்',
    check1Title: '1. வாகனம் நிலைநிறுத்தப்பட்டது',
    check2Title: '2. மின் / எரிபொருள் நிறுத்தம் உறுதி',
    check3Title: '3. பீல் & பீக் சோதனை முடிந்தது',
    check4Title: '4. காயமடைந்தவர் பாதுகாப்பாக மீட்கப்பட்டார்',
    traumaSummary: '108 மருத்துவ சுருக்கம்',
    copyFor108: '108-க்கு நகலெடு',
    copied108: 'நகலெடுக்கப்பட்டது',
    printCard: 'அட்டை அச்சிடு',
  },
};
