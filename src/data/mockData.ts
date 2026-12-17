import { DietaryTag, FoodCategory, SurplusListing, VolunteerCandidate } from '../types';

export interface ScriptedPhotoPreset {
  id: string;
  label: string;
  title: string;
  titleSi: string;
  titleTa: string;
  category: FoodCategory;
  portions: number;
  weightKg: number;
  dietary: DietaryTag[];
  preparedAt: string;
  emoji: string;
  aiConfidence: string;
}

export const PHOTO_PRESETS: ScriptedPhotoPreset[] = [
  {
    id: 'rice_curry',
    label: 'Rice & curry pot',
    title: 'Rice & curry (cooked)',
    titleSi: 'බත් සහ එළවළු ව්‍යංජන (පිසූ)',
    titleTa: 'சோறு & மரக்கறி (சமைத்தது)',
    category: 'cooked',
    portions: 12,
    weightKg: 6,
    dietary: ['Veg', 'Halal', 'Soft food'],
    preparedAt: '7:30 PM',
    emoji: '🍛',
    aiConfidence: '96% match · rice, dhal, tempered veg',
  },
  {
    id: 'bread_buns',
    label: 'Bakery buns tray',
    title: 'Bread & buns (sealed)',
    titleSi: 'පාන් සහ බනිස් (මුද්‍රා තැබූ)',
    titleTa: 'பாண் & பன் (மூடப்பட்டது)',
    category: 'sealed',
    portions: 18,
    weightKg: 4.5,
    dietary: ['Veg', 'Halal'],
    preparedAt: '5:00 PM',
    emoji: '🥖',
    aiConfidence: '94% match · sealed bakery bags',
  },
  {
    id: 'veg_kottu',
    label: 'Vegetable kottu',
    title: 'Veg kottu (cooked)',
    titleSi: 'එළවළු කොත්තු (පිසූ)',
    titleTa: 'மரக்கறி கொத்து (சமைத்தது)',
    category: 'cooked',
    portions: 10,
    weightKg: 5,
    dietary: ['Veg', 'Halal'],
    preparedAt: '7:45 PM',
    emoji: '🥘',
    aiConfidence: '92% match · hot cooked tray',
  },
  {
    id: 'raw_fish',
    label: 'Raw seafood (test block)',
    title: 'Raw prawns & fish',
    titleSi: 'අමු ඉස්සන් සහ මාළු',
    titleTa: 'பச்சை இறால் & மீன்',
    category: 'high_risk',
    portions: 8,
    weightKg: 4,
    dietary: ['Dairy-free'],
    preparedAt: '6:00 PM',
    emoji: '🦐',
    aiConfidence: 'Safety rule check: high-risk raw seafood',
  },
];

export const INITIAL_LISTING: SurplusListing = {
  id: 'RES-2026-081',
  donorName: "Chamari's Bakery",
  donorArea: 'Moratuwa',
  title: 'Hot rice & curry (veg)',
  titleSi: 'උණුසුම් බත් සහ එළවළු ව්‍යංජන (කොටස් 6 / 12)',
  titleTa: 'சூடான சோறு & மரக்கறி',
  category: 'cooked',
  portions: 12,
  weightKg: 6,
  dietary: ['Veg', 'Halal', 'Soft food'],
  cookedOrPreparedAt: '7:30 PM',
  eatByLabel: '9:30 PM',
  eatByRuleText: 'Cooked 7:30 PM + 2 h (cooked-food rule)',
  pickupWindowStart: '8:15 PM',
  handoverDeadline: '9:00 PM',
  hubName: 'Sevana Hall',
  hubOpenUntil: '9:15 PM',
  hubDistanceKm: 0.9,
  donorDistanceKm: 1.2,
  pickupCode: '3805',
  recipientCode: '4721',
  stage: 'posted',
  countdownSeconds: 47 * 60 + 12, // 47:12 as shown in Wireframe B
  proofPhotoTaken: false,
  donorChecklistOk: true,
  hubChecklistPacked: true,
  hubChecklistMatches: true,
  reservedByRecipient: false,
  thankYouSent: false,
};

export interface SecondaryTableItem {
  id: string;
  title: string;
  titleSi: string;
  titleTa: string;
  portions: number;
  hubName: string;
  distanceKm: number;
  windowLabel: string;
  eatByLabel: string;
  dietary: DietaryTag[];
  reserved: boolean;
}

export const SECONDARY_TABLE_ITEMS: SecondaryTableItem[] = [
  {
    id: 'TBL-02',
    title: 'Bread & buns (sealed)',
    titleSi: 'පාන් සහ බනිස් (මුද්‍රා තැබූ)',
    titleTa: 'பாண் & பன் (மூடப்பட்டது)',
    portions: 10,
    hubName: 'Lake Rd Hall',
    distanceKm: 1.4,
    windowLabel: 'until 9:00 PM',
    eatByLabel: 'eat by tomorrow',
    dietary: ['Veg', 'Halal'],
    reserved: false,
  },
];

export const MOCK_VOLUNTEERS: VolunteerCandidate[] = [
  {
    id: 'vol-kasun',
    name: 'Kasun Fernando (You)',
    trustLevel: 3,
    cleanHandovers: 21,
    distanceKm: 1.2,
    etaMinutes: 4,
    bagMaxPortions: 18,
    freeUntil: '9:30 PM',
    freeMinutesLeft: 75,
    areaFairnessBoost: 80,
    isEveningAllowed: true,
  },
  {
    id: 'vol-dilshan',
    name: 'Dilshan Perera',
    trustLevel: 2,
    cleanHandovers: 9,
    distanceKm: 2.1,
    etaMinutes: 8,
    bagMaxPortions: 15,
    freeUntil: '9:15 PM',
    freeMinutesLeft: 60,
    areaFairnessBoost: 65,
    isEveningAllowed: true,
  },
  {
    id: 'vol-amaya',
    name: 'Amaya Silva',
    trustLevel: 4,
    cleanHandovers: 34,
    distanceKm: 2.8,
    etaMinutes: 11,
    bagMaxPortions: 40,
    freeUntil: '9:45 PM',
    freeMinutesLeft: 90,
    areaFairnessBoost: 55,
    isEveningAllowed: true,
  },
  {
    id: 'vol-nuhas',
    name: 'Nuhas Mohamed',
    trustLevel: 1,
    cleanHandovers: 2,
    distanceKm: 0.7,
    etaMinutes: 3,
    bagMaxPortions: 10,
    freeUntil: '9:30 PM',
    freeMinutesLeft: 75,
    areaFairnessBoost: 90,
    isEveningAllowed: false, // Starter level: daylight only
  },
];

export const TRUST_LADDER = [
  {
    level: 1,
    name: 'Starter',
    requirement: 'Verified phone + 5-min food-safety lesson',
    unlocks: 'Single pickups up to 10 portions; hub drop-offs only; daylight matching',
  },
  {
    level: 2,
    name: 'Reliable',
    requirement: '5 clean handovers',
    unlocks: 'Evening pickups; chained pickups (two stops)',
  },
  {
    level: 3,
    name: 'Trusted',
    requirement: '15 clean handovers with 3+ different donors',
    unlocks: 'Loads up to 30 portions; direct routes to trusted hubs',
  },
  {
    level: 4,
    name: 'Hub Helper',
    requirement: '30 clean handovers, 5 confirmed by hub keepers',
    unlocks: 'Hub routes up to ~60 portions',
  },
  {
    level: 5,
    name: 'Community Lead',
    requirement: '60 clean handovers + 2 new volunteers mentored',
    unlocks: 'Can captain a team and propose a neighbourhood mission',
  },
];
