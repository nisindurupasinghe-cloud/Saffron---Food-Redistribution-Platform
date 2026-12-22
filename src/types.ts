export type Language = 'en' | 'si' | 'ta';

export type Role = 'volunteer' | 'donor' | 'recipient' | 'hub';

export type FoodCategory = 'cooked' | 'sealed' | 'produce' | 'high_risk';

export type DietaryTag = 'Veg' | 'Halal' | 'Soft food' | 'Dairy-free';

export type RescueStage =
  | 'draft'
  | 'posted'        // Waiting for volunteer match
  | 'matched'       // Volunteer accepted, heading to donor
  | 'picked_up'     // Volunteer picked up with proof photo, heading to hub
  | 'at_hub'        // Hub keeper verified handover, open for recipients
  | 'completed'     // Recipients collected
  | 'flagged';      // Safety issue reported -> listing paused

export type ScreenId =
  // Onboarding & Access (S1-S3)
  | 'welcome'
  | 'otp_join'
  | 'safety_lesson'
  // Flow 1: Donor 30-second Post (S4-S6)
  | 'donor_home'
  | 'donor_post'
  | 'donor_tracker'
  // Flow 2: Volunteer Smart Match & Accept (S7-S9)
  | 'volunteer_home'
  | 'volunteer_match'
  | 'volunteer_route'
  // Flow 3: Recipient Community Table & SMS (S10-S12)
  | 'recipient_table'
  | 'recipient_code'
  | 'recipient_sms'
  // Flow 4: Collect & Hand Over (S13-S15)
  | 'volunteer_pickup'
  | 'hub_incoming'
  | 'hub_complete'
  // Flow 5: Impact, Missions & Smart Match Inspector (S16-S18)
  | 'volunteer_impact'
  | 'donor_impact'
  | 'match_inspector';

export interface AccessibilitySettings {
  language: Language;
  darkMode: boolean;
  lowDataMode: boolean;
  largeText: boolean;
  highContrast: boolean;
  offlineQueuePending: boolean;
  voiceAssistActive: boolean;
}

export interface SurplusListing {
  id: string;
  donorName: string;
  donorArea: string;
  title: string;
  titleSi: string;
  titleTa: string;
  category: FoodCategory;
  portions: number;
  weightKg: number;
  dietary: DietaryTag[];
  cookedOrPreparedAt: string; // e.g. "7:30 PM"
  eatByLabel: string;         // e.g. "9:30 PM"
  eatByRuleText: string;      // e.g. "Cooked 7:30 PM + 2 h (cooked-food rule)"
  pickupWindowStart: string;  // e.g. "8:15 PM"
  handoverDeadline: string;   // e.g. "9:00 PM"
  hubName: string;
  hubOpenUntil: string;       // e.g. "9:15 PM"
  hubDistanceKm: number;
  donorDistanceKm: number;
  pickupCode: string;         // e.g. "3805"
  recipientCode: string;      // e.g. "4721"
  stage: RescueStage;
  countdownSeconds: number;
  proofPhotoTaken: boolean;
  donorChecklistOk: boolean;
  hubChecklistPacked: boolean;
  hubChecklistMatches: boolean;
  reservedByRecipient: boolean;
  thankYouSent: boolean;
  flaggedReason?: string;
  // Phase 4 live media & backend identifiers
  photoUrl?: string;
  proofPhotoUrl?: string;
  hubId?: string;
  matchId?: string;
  reservationId?: string;
  exactPickupAddress?: string;
  eatByAtIso?: string;
  handoverDeadlineIso?: string;
}

export interface VolunteerCandidate {
  id: string;
  name: string;
  trustLevel: 1 | 2 | 3 | 4 | 5;
  cleanHandovers: number;
  distanceKm: number;
  etaMinutes: number;
  bagMaxPortions: number;
  freeUntil: string;
  freeMinutesLeft: number;
  areaFairnessBoost: number; // 0..100
  isEveningAllowed: boolean;
}

export interface MatchBreakdown {
  candidate: VolunteerCandidate;
  eligible: boolean;
  ineligibleReason?: string;
  totalScore: number;
  usedFallback: boolean;
  reasons: string[];
  weights: {
    proximity: number;
    windowFit: number;
    reliability: number;
    bagAndDietary: number;
    fairnessBoost: number;
  };
}
