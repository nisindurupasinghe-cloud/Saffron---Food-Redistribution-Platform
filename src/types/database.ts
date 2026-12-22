export type DbUserRole = 'donor' | 'volunteer' | 'recipient' | 'hub' | 'admin';
export type DbFoodCategory = 'cooked' | 'sealed' | 'produce' | 'high_risk';
export type DbRescueStage =
  | 'draft'
  | 'posted'
  | 'matched'
  | 'picked_up'
  | 'at_hub'
  | 'completed'
  | 'flagged'
  | 'expired';
export type DbMatchStatus = 'accepted' | 'picked_up' | 'handed_over' | 'released';
export type DbReservationStatus = 'reserved' | 'collected' | 'cancelled' | 'expired';
export type DbReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export interface DbProfile {
  id: string;
  role: DbUserRole;
  phone: string | null;
  email?: string | null;
  name: string;
  area: string;
  language: 'en' | 'si' | 'ta';
  trust_level: 1 | 2 | 3 | 4 | 5;
  clean_handovers: number;
  streak_weeks: number;
  grace_days_left: number;
  bag_capacity: number;
  safety_lesson_completed_at: string | null;
  verified: boolean;
  consent_accepted_at: string | null;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface DbHub {
  id: string;
  name: string;
  area: string;
  address: string;
  keeper_id: string | null;
  open_from: string;
  open_until: string;
  capacity_portions: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbPublicListing {
  id: string;
  donor_id: string;
  hub_id: string;
  hub_name: string;
  hub_area: string;
  hub_open_until: string;
  title: string;
  title_si: string;
  title_ta: string;
  category: DbFoodCategory;
  portions_total: number;
  portions_remaining: number;
  weight_kg: number;
  dietary: string[];
  photo_path: string | null;
  prepared_at: string;
  eat_by_at: string;
  eat_by_rule_text: string;
  handover_deadline: string;
  pickup_window_start: string;
  stage: DbRescueStage;
  exact_pickup_address: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateSafeListingResult {
  listing_id: string;
  pickup_pin: string;
  eat_by_at: string;
  handover_deadline: string;
  eat_by_rule_text: string;
}

export interface AcceptRescueMatchResult {
  match_id: string;
  listing_id: string;
  exact_pickup_address: string;
  eat_by_at: string;
  handover_deadline: string;
}

export interface ReserveCommunityMealResult {
  reservation_id: string;
  claim_pin: string;
  portions: number;
}
