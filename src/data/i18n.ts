import { Language } from '../types';

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  everyMealWindow: string;
  // Nav & Roles
  roleVolunteer: string;
  roleDonor: string;
  roleRecipient: string;
  roleHub: string;
  // Onboarding
  welcomeTitle: string;
  welcomeSubtitle: string;
  chooseLanguage: string;
  continueBtn: string;
  // Donor 30-sec post (Screen A)
  postSurplusTitle: string;
  tapPhoto: string;
  aiReadHint: string;
  eatByLabel: string;
  keptCoveredLabel: string;
  pickupWindowLabel: string;
  postOneTap: string;
  noTypingHint: string;
  // Volunteer Match (Screen B)
  rescueMatchTitle: string;
  leftToHandOver: string;
  whyYouTitle: string;
  acceptRescue: string;
  notNow: string;
  notNowNote: string;
  // Recipient Community Table (Screen C)
  communityTableTitle: string;
  filterVeg: string;
  filterHalal: string;
  filterSoft: string;
  filterNear: string;
  reserveBtn: string;
  reservedBadge: string;
  yourPickupCode: string;
  noIdNoForms: string;
  // Impact & Missions (Screen D)
  impactTitle: string;
  missionTitle: string;
  mealsLabel: string;
  kgSavedLabel: string;
  volunteersLabel: string;
  yourStreakLabel: string;
  graceNote: string;
  trustLevelLabel: string;
  teamVsLastWeek: string;
  pointsRuleNote: string;
  // Hub Handover (Screen E)
  incomingSuffix: string;
  enterPinLabel: string;
  pinHint: string;
  packedCovered: string;
  matchesListing: string;
  confirmReceived: string;
  reportIssue: string;
  donorSeesInstant: string;
  // Safety & SMS (Screen F)
  smsTitle: string;
  smsGlossLabel: string;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandName: 'Saffron',
    tagline: 'Every meal has a window.',
    everyMealWindow: 'Safe surplus food, matched before the clock closes.',
    roleVolunteer: 'Volunteer',
    roleDonor: 'Donor',
    roleRecipient: 'Recipient',
    roleHub: 'Hub Keeper',
    welcomeTitle: 'Welcome to Saffron',
    welcomeSubtitle:
      'Connecting Moratuwa & Colombo surplus kitchens, student rescuers, and community tables inside one safe Rescue Window.',
    chooseLanguage: 'Choose your language',
    continueBtn: 'Continue',
    postSurplusTitle: 'Post surplus food',
    tapPhoto: 'Tap: photo of the food',
    aiReadHint: 'AI read your photo. Tap any chip to fix:',
    eatByLabel: 'Eat-by',
    keptCoveredLabel: 'Kept covered and hot',
    pickupWindowLabel: 'Pickup window (hand-over by',
    postOneTap: 'Post in 1 tap',
    noTypingHint: 'No typing. Edit only if wrong.',
    rescueMatchTitle: 'Rescue match',
    leftToHandOver: 'left to hand over',
    whyYouTitle: 'Why you?',
    acceptRescue: 'Accept rescue',
    notNow: 'Not now',
    notNowNote: 'Not now carries no penalty.',
    communityTableTitle: 'Community Table',
    filterVeg: 'Veg',
    filterHalal: 'Halal',
    filterSoft: 'Soft food',
    filterNear: 'Near',
    reserveBtn: 'Reserve',
    reservedBadge: 'Reserved',
    yourPickupCode: 'Your pickup code',
    noIdNoForms: 'No ID. No forms. Just the code.',
    impactTitle: 'Moratuwa team',
    missionTitle: 'Zero-Waste Week (mission)',
    mealsLabel: 'meals',
    kgSavedLabel: 'kg saved',
    volunteersLabel: 'volunteers',
    yourStreakLabel: 'Your streak: 5 weeks',
    graceNote: '1 grace day left · pause for exams',
    trustLevelLabel: 'Trust level 3: Trusted',
    teamVsLastWeek: 'Team vs last week: +12%',
    pointsRuleNote: 'Points only for safe, verified handovers',
    incomingSuffix: 'incoming',
    enterPinLabel: "Enter Kasun's 4-digit handover PIN",
    pinHint: 'Ask the volunteer for their 4-digit pickup PIN',
    packedCovered: 'Packed and covered',
    matchesListing: 'Matches the listing',
    confirmReceived: 'Confirm received',
    reportIssue: 'Report issue',
    donorSeesInstant: 'Donor sees the handover instantly.',
    smsTitle: 'Feature phone · SMS (Sinhala / Tamil)',
    smsGlossLabel: 'English gloss:',
  },
  si: {
    brandName: 'Saffron',
    tagline: 'සෑම ආහාර වේලකටම සුරක්ෂිත කාලයක් ඇත.',
    everyMealWindow: 'අතිරික්ත ආහාර අපතේ යාමට පෙර සුරක්ෂිතව බෙදා දෙමු.',
    roleVolunteer: 'ස්වේච්ඡා',
    roleDonor: 'දායක',
    roleRecipient: 'ලබන්නා',
    roleHub: 'මධ්‍යස්ථානය',
    welcomeTitle: 'Saffron වෙත සාදරයෙන් පිළිගනිමු',
    welcomeSubtitle:
      'මොරටුව සහ කොළඹ අතිරික්ත ආහාර, ස්වේච්ඡා තරුණ කණ්ඩායම් සහ ප්‍රජා මධ්‍යස්ථාන එකම සුරක්ෂිත කාල රාමුවකට සම්බන්ධ කරයි.',
    chooseLanguage: 'ඔබේ භාෂාව තෝරන්න',
    continueBtn: 'ඉදිරියට යන්න',
    postSurplusTitle: 'අතිරික්ත ආහාර පළ කරන්න',
    tapPhoto: 'ඔබන්න: ආහාරයේ ඡායාරූපයක්',
    aiReadHint: 'AI හඳුනාගත් තොරතුරු. වෙනස් කිරීමට ඔබන්න:',
    eatByLabel: 'ආහාරයට සුදුසු කාලය',
    keptCoveredLabel: 'වසා උණුසුම්ව තබා ඇත',
    pickupWindowLabel: 'ලබාගන්නා කාලය (භාරදීම',
    postOneTap: 'තනි පියවරකින් පළ කරන්න',
    noTypingHint: 'ටයිප් කිරීම අවශ්‍ය නැත. වැරදි නම් පමණක් වෙනස් කරන්න.',
    rescueMatchTitle: 'ආහාර බේරාගැනීමේ ගැළපුම',
    leftToHandOver: 'භාරදීමට ඉතිරි කාලය',
    whyYouTitle: 'ඔබව තේරුවේ ඇයි?',
    acceptRescue: 'භාරගන්න',
    notNow: 'දැන් නොවේ',
    notNowNote: 'මඟහැරීමෙන් කිසිදු දඬුවමක් නැත.',
    communityTableTitle: 'ප්‍රජා ආහාර මේසය',
    filterVeg: 'නිර්මාංශ',
    filterHalal: 'හලාල්',
    filterSoft: 'මෘදු ආහාර',
    filterNear: 'ළඟම',
    reserveBtn: 'වෙන් කරන්න',
    reservedBadge: 'වෙන් කළා',
    yourPickupCode: 'ඔබේ කේතය',
    noIdNoForms: 'හැඳුනුම්පත් හෝ පෝරම නැත. කේතය පමණි.',
    impactTitle: 'මොරටුව කණ්ඩායම',
    missionTitle: 'නාස්තියෙන් තොර සතිය (මෙහෙයුම)',
    mealsLabel: 'ආහාර වේල්',
    kgSavedLabel: 'kg ඉතිරි කළා',
    volunteersLabel: 'ස්වේච්ඡා',
    yourStreakLabel: 'ඔබේ අඛණ්ඩතාව: සති 5',
    graceNote: 'සහන දින 1ක් ඉතිරියි · විභාග සඳහා විරාම ගත හැක',
    trustLevelLabel: 'විශ්වාස මට්ටම 3: විශ්වාසවන්ත',
    teamVsLastWeek: 'පසුගිය සතියට සාපේක්ෂව: +12%',
    pointsRuleNote: 'ලකුණු ලැබෙන්නේ ආරක්ෂිත භාරදීම් සඳහා පමණි',
    incomingSuffix: 'පැමිණෙමින් පවතී',
    enterPinLabel: 'කසුන්ගේ ඉලක්කම් 4 PIN අංකය ඇතුළත් කරන්න',
    pinHint: 'ස්වේච්ඡා සේවකයාගෙන් ඉලක්කම් 4 PIN අංකය විමසන්න',
    packedCovered: 'ආරක්ෂිතව අසුරා වසා ඇත',
    matchesListing: 'ලැයිස්තුවට ගැළපේ',
    confirmReceived: 'ලැබුණු බව තහවුරු කරන්න',
    reportIssue: 'ගැටලුවක් වාර්තා කරන්න',
    donorSeesInstant: 'දායකයාට ක්ෂණිකව දැනුම් දෙනු ලැබේ.',
    smsTitle: 'සාමාන්‍ය දුරකථන · SMS (සිංහල)',
    smsGlossLabel: 'ඉංග්‍රීසි පැහැදිලි කිරීම:',
  },
  ta: {
    brandName: 'Saffron',
    tagline: 'ஒவ்வொரு உணவிற்கும் ஒரு பாதுகாப்பான நேரம் உண்டு.',
    everyMealWindow: 'உணவு வீணாகும் முன் பாதுகாப்பாகப் பகிரப்படும்.',
    roleVolunteer: 'தன்னார்வலர்',
    roleDonor: 'வழங்குநர்',
    roleRecipient: 'பெறுநர்',
    roleHub: 'மையம்',
    welcomeTitle: 'Saffron-க்கு வரவேற்கிறோம்',
    welcomeSubtitle:
      'மொரட்டுவ மற்றும் கொழும்பு உபரி உணவுகளை தன்னார்வலர்கள் மற்றும் சமூக மையங்களுடன் இணைக்கிறது.',
    chooseLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    continueBtn: 'தொடரவும்',
    postSurplusTitle: 'உபரி உணவைப் பதிவிடவும்',
    tapPhoto: 'தட்டவும்: உணவின் புகைப்படம்',
    aiReadHint: 'AI படித்தது. மாற்றத் தட்டவும்:',
    eatByLabel: 'உண்ண வேண்டிய நேரம்',
    keptCoveredLabel: 'மூடி சூடாக வைக்கப்பட்டுள்ளது',
    pickupWindowLabel: 'எடுக்கும் நேரம் (ஒப்படைப்பு',
    postOneTap: '1 தட்டலில் பதிவிடவும்',
    noTypingHint: 'தட்டச்சு தேவையில்லை. தவறானால் மட்டும் மாற்றவும்.',
    rescueMatchTitle: 'உணவு மீட்புப் பொருத்தம்',
    leftToHandOver: 'ஒப்படைக்க மீதமுள்ள நேரம்',
    whyYouTitle: 'ஏன் நீங்கள்?',
    acceptRescue: 'ஏற்கவும்',
    notNow: 'இப்போது இல்லை',
    notNowNote: 'தவிர்ப்பதால் எந்த அபராதமும் இல்லை.',
    communityTableTitle: 'சமூக உணவு மேசை',
    filterVeg: 'சைவம்',
    filterHalal: 'ஹலால்',
    filterSoft: 'மென் உணவு',
    filterNear: 'அருகில்',
    reserveBtn: 'முன்பதிவு செய்',
    reservedBadge: 'பதிவு செய்யப்பட்டது',
    yourPickupCode: 'உங்கள் குறியீடு',
    noIdNoForms: 'அடையாள அட்டை இல்லை. படிவம் இல்லை. குறியீடு மட்டும்.',
    impactTitle: 'மொரட்டுவ குழு',
    missionTitle: 'பூஜ்ஜிய வீண் வாரம் (இலக்கு)',
    mealsLabel: 'உணவுகள்',
    kgSavedLabel: 'கிலோ சேமிப்பு',
    volunteersLabel: 'தன்னார்வலர்கள்',
    yourStreakLabel: 'தொடர்ச்சி: 5 வாரங்கள்',
    graceNote: '1 சலுகை நாள் உள்ளது · தேர்வுகளுக்கு இடைநிறுத்தலாம்',
    trustLevelLabel: 'நம்பிக்கை நிலை 3: நம்பகமானவர்',
    teamVsLastWeek: 'கடந்த வாரத்துடன் குழு: +12%',
    pointsRuleNote: 'பாதுகாப்பான ஒப்படைப்புகளுக்கு மட்டுமே புள்ளிகள்',
    incomingSuffix: 'வருகிறார்',
    enterPinLabel: 'கசுனின் 4 இலக்க PIN எண்ணை உள்ளிடவும்',
    pinHint: 'தன்னார்வலரிடம் 4 இலக்க PIN எண்ணைக் கேட்கவும்',
    packedCovered: 'மூடி பாதுகாப்பாக கட்டப்பட்டது',
    matchesListing: 'பட்டியலுடன் பொருந்துகிறது',
    confirmReceived: 'பெறப்பட்டதை உறுதிசெய்',
    reportIssue: 'புகார் செய்',
    donorSeesInstant: 'வழங்குநர் உடனடியாகக் காண்பார்.',
    smsTitle: 'சாதாரண தொலைபேசி · SMS (தமிழ்)',
    smsGlossLabel: 'ஆங்கில விளக்கம்:',
  },
};
