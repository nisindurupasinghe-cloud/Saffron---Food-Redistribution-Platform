import { getSupabaseClient } from '../lib/supabaseClient';
import {
  AcceptRescueMatchResult,
  CreateSafeListingResult,
  DbFoodCategory,
  DbHub,
  DbPublicListing,
  ReserveCommunityMealResult,
} from '../types/database';

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env.local and add your Supabase keys.'
    );
  }
  return client;
}

/**
 * Real Supabase API adapter matching the Phase 2 & Phase 4 SQL schema & atomic RPC functions.
 */
export const supabaseRescueApi = {
  async listVerifiedHubs(): Promise<DbHub[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('hubs')
      .select('*')
      .eq('verified', true)
      .order('name', { ascending: true });
    if (error) throw error;
    return (data ?? []) as DbHub[];
  },

  async listOpenPublicListings(): Promise<DbPublicListing[]> {
    const client = requireClient();
    const { data, error } = await client
      .from('public_listings_view')
      .select('*')
      .in('stage', ['posted', 'matched', 'picked_up', 'at_hub'])
      .order('handover_deadline', { ascending: true });

    if (error) throw error;
    return (data ?? []) as DbPublicListing[];
  },

  subscribeToListings(onChange: () => void): () => void {
    const client = getSupabaseClient();
    if (!client) return () => {};

    const channel = client
      .channel('saffron-listings-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          onChange();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => {
          onChange();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        () => {
          onChange();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  },

  async getMyActiveMatch(
    listingId: string,
    volunteerId: string
  ): Promise<{ id: string; status: string; proof_photo_path: string | null } | null> {
    const client = requireClient();
    const { data, error } = await client
      .from('matches')
      .select('id, status, proof_photo_path')
      .eq('listing_id', listingId)
      .eq('volunteer_id', volunteerId)
      .in('status', ['accepted', 'picked_up', 'handed_over'])
      .maybeSingle();
    if (error) throw error;
    return data as { id: string; status: string; proof_photo_path: string | null } | null;
  },

  async getMyActiveReservation(
    listingId: string,
    recipientId: string
  ): Promise<{ id: string; status: string; portions: number; thank_you_sent: boolean } | null> {
    const client = requireClient();
    const { data, error } = await client
      .from('reservations')
      .select('id, status, portions, thank_you_sent')
      .eq('listing_id', listingId)
      .eq('recipient_id', recipientId)
      .in('status', ['reserved', 'collected'])
      .order('reserved_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data as {
      id: string;
      status: string;
      portions: number;
      thank_you_sent: boolean;
    } | null;
  },

  async markPickedUp(matchId: string, proofPhotoPath?: string) {
    const client = requireClient();
    const { data, error } = await client.rpc('volunteer_mark_picked_up', {
      p_match_id: matchId,
      p_proof_photo_path: proofPhotoPath ?? null,
    });
    if (error) throw error;
    return data;
  },

  async sendAnonymousThankYou(reservationId: string) {
    const client = requireClient();
    const { data, error } = await client.rpc('send_anonymous_thank_you', {
      p_reservation_id: reservationId,
    });
    if (error) throw error;
    return data;
  },

  getPublicListingPhotoUrl(path: string): string {
    const client = getSupabaseClient();
    if (!client) return path;
    const { data } = client.storage.from('listing-photos').getPublicUrl(path);
    return data.publicUrl;
  },

  async getSignedProofPhotoUrl(path: string): Promise<string | null> {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client.storage
      .from('pickup-proofs')
      .createSignedUrl(path, 3600);
    if (error) return null;
    return data.signedUrl;
  },

  async getImpactSummary() {
    const client = requireClient();
    const { data, error } = await client.rpc('get_impact_summary');
    if (error) throw error;
    return data as {
      meals_saved: number;
      kg_saved: number;
      co2e_kg_est: number;
      active_volunteers: number;
      donor_meals_saved: number;
      donor_kg_saved: number;
      donor_co2e_kg_est: number;
      donor_safety_flags: number;
      volunteer_clean_handovers: number;
      volunteer_trust_level: number;
    };
  },

  async createSafeListing(params: {
    hubId: string;
    title: string;
    category: DbFoodCategory;
    portions: number;
    weightKg: number;
    dietary: string[];
    preparedAtIso: string;
    donorChecklistOk: boolean;
    exactPickupAddress: string;
    lat: number;
    lng: number;
    photoPath?: string;
    titleSi?: string;
    titleTa?: string;
  }): Promise<CreateSafeListingResult> {
    const client = requireClient();
    const { data, error } = await client.rpc('create_safe_listing', {
      p_hub_id: params.hubId,
      p_title: params.title,
      p_category: params.category,
      p_portions: params.portions,
      p_weight_kg: params.weightKg,
      p_dietary: params.dietary,
      p_prepared_at: params.preparedAtIso,
      p_donor_checklist_ok: params.donorChecklistOk,
      p_exact_pickup_address: params.exactPickupAddress,
      p_lat: params.lat,
      p_lng: params.lng,
      p_photo_path: params.photoPath ?? null,
      p_title_si: params.titleSi ?? '',
      p_title_ta: params.titleTa ?? '',
    });

    if (error) throw error;
    return data as CreateSafeListingResult;
  },

  async acceptRescueMatch(params: {
    listingId: string;
    score: number;
    reasons: string[];
    usedFallback: boolean;
  }): Promise<AcceptRescueMatchResult> {
    const client = requireClient();
    const { data, error } = await client.rpc('accept_rescue_match', {
      p_listing_id: params.listingId,
      p_score: params.score,
      p_reasons: params.reasons,
      p_used_fallback: params.usedFallback,
    });

    if (error) throw error;
    return data as AcceptRescueMatchResult;
  },

  async releaseRescueMatch(matchId: string) {
    const client = requireClient();
    const { data, error } = await client.rpc('release_rescue_match', {
      p_match_id: matchId,
    });
    if (error) throw error;
    return data;
  },

  async verifyHubHandover(params: {
    listingId: string;
    pin: string;
    packed: boolean;
    matches: boolean;
  }) {
    const client = requireClient();
    const { data, error } = await client.rpc('verify_hub_handover', {
      p_listing_id: params.listingId,
      p_pin: params.pin,
      p_packed: params.packed,
      p_matches: params.matches,
    });
    if (error) throw error;
    return data;
  },

  async reserveCommunityMeal(params: {
    listingId: string;
    portions: number;
    contactHash?: string;
  }): Promise<ReserveCommunityMealResult> {
    const client = requireClient();
    const { data, error } = await client.rpc('reserve_community_meal', {
      p_listing_id: params.listingId,
      p_portions: params.portions,
      p_contact_hash: params.contactHash ?? null,
    });
    if (error) throw error;
    return data as ReserveCommunityMealResult;
  },

  async verifyGuestClaimPin(reservationId: string, pin: string) {
    const client = requireClient();
    const { data, error } = await client.rpc('verify_guest_claim_pin', {
      p_reservation_id: reservationId,
      p_pin: pin,
    });
    if (error) throw error;
    return data;
  },

  async reportSafetyIssue(listingId: string, reason: string) {
    const client = requireClient();
    const { data, error } = await client.rpc('report_safety_issue', {
      p_listing_id: listingId,
      p_reason: reason,
    });
    if (error) throw error;
    return data;
  },

  async uploadListingPhoto(userId: string, file: File): Promise<string> {
    const client = requireClient();
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await client.storage.from('listing-photos').upload(path, file, {
      upsert: false,
      contentType: file.type,
    });
    if (error) throw error;
    return path;
  },

  async uploadProofPhoto(userId: string, file: File): Promise<string> {
    const client = requireClient();
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await client.storage.from('pickup-proofs').upload(path, file, {
      upsert: false,
      contentType: file.type,
    });
    if (error) throw error;
    return path;
  },
};
