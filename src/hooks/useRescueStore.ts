import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccessibilitySettings, DietaryTag, Language, RescueStage, SurplusListing } from '../types';
import { rescueService } from '../services/rescueService';
import { supabaseRescueApi } from '../services/supabaseRescueService';
import { APP_ENV } from '../config/env';
import { formatSupabaseError, getSupabaseClient } from '../lib/supabaseClient';
import { DbPublicListing } from '../types/database';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';
import { QueuedOfflineAction } from '../services/offlineQueue';
import { useOfflineSync } from './useOfflineSync';

const DARK_MODE_STORAGE_KEY = 'saffron_dark_mode';
const LANGUAGE_STORAGE_KEY = 'saffron_language';
const PIN_CACHE_PREFIX = 'saffron_pin_';

function saveSessionPin(kind: 'pickup' | 'claim', listingId: string, pin: string): void {
  try {
    window.sessionStorage.setItem(`${PIN_CACHE_PREFIX}${kind}_${listingId}`, pin);
  } catch {
    // ignore storage errors
  }
}

function loadSessionPin(kind: 'pickup' | 'claim', listingId: string): string | null {
  try {
    return window.sessionStorage.getItem(`${PIN_CACHE_PREFIX}${kind}_${listingId}`);
  } catch {
    return null;
  }
}

function clearSessionPin(kind: 'pickup' | 'claim', listingId: string): void {
  try {
    window.sessionStorage.removeItem(`${PIN_CACHE_PREFIX}${kind}_${listingId}`);
  } catch {
    // ignore storage errors
  }
}

function getInitialDarkMode(): boolean {
  try {
    return window.localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'en' || saved === 'si' || saved === 'ta') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function formatClock(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function mapDbListingToUi(row: DbPublicListing, prev: SurplusListing): SurplusListing {
  const deadlineMs = new Date(row.handover_deadline).getTime();
  const secondsLeft = Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
  const uiStage: RescueStage =
    row.stage === 'expired' ? 'flagged' : (row.stage as RescueStage);

  return {
    ...prev,
    id: row.id,
    hubId: row.hub_id,
    hubName: row.hub_name || prev.hubName,
    hubOpenUntil: row.hub_open_until?.slice(0, 5) || prev.hubOpenUntil,
    title: row.title,
    titleSi: row.title_si || row.title,
    titleTa: row.title_ta || row.title,
    category: row.category,
    portions: row.portions_remaining,
    weightKg: Number(row.weight_kg),
    dietary: row.dietary as DietaryTag[],
    cookedOrPreparedAt: formatClock(row.prepared_at) || prev.cookedOrPreparedAt,
    eatByLabel: formatClock(row.eat_by_at) || prev.eatByLabel,
    eatByRuleText: row.eat_by_rule_text,
    handoverDeadline: formatClock(row.handover_deadline) || prev.handoverDeadline,
    pickupWindowStart: formatClock(row.pickup_window_start) || prev.pickupWindowStart,
    stage: uiStage,
    countdownSeconds: secondsLeft,
    photoUrl: row.photo_path ? supabaseRescueApi.getPublicListingPhotoUrl(row.photo_path) : prev.photoUrl,
    exactPickupAddress: row.exact_pickup_address ?? prev.exactPickupAddress,
    eatByAtIso: row.eat_by_at,
    handoverDeadlineIso: row.handover_deadline,
  };
}

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  language: 'en',
  darkMode: false,
  lowDataMode: false,
  largeText: false,
  highContrast: false,
  offlineQueuePending: false,
  voiceAssistActive: false,
};

export interface PublishListingInput {
  patch: Partial<SurplusListing>;
  photoFile?: File | null;
  photoPreviewUrl?: string | null;
}

export function useRescueStore(applyDarkTheme: boolean) {
  const { profile } = useAuth();
  const isLiveSupabase = Boolean(APP_ENV.hasSupabaseConfig && getSupabaseClient());

  const [listing, setListing] = useState<SurplusListing>(() => rescueService.getInitialListing());
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => ({
    ...DEFAULT_ACCESSIBILITY,
    darkMode: getInitialDarkMode(),
    language: getInitialLanguage(),
  }));
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const candidates = useMemo(() => rescueService.getVolunteerCandidates(), []);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  const flushQueuedAction = useCallback(
    async (action: QueuedOfflineAction) => {
      if (!isLiveSupabase) return;
      if (action.type === 'reserve_meal' && typeof action.payload.listingId === 'string') {
        await supabaseRescueApi.reserveCommunityMeal({
          listingId: action.payload.listingId,
          portions: Number(action.payload.portions ?? 1),
        });
      } else if (
        action.type === 'send_thank_you' &&
        typeof action.payload.reservationId === 'string'
      ) {
        await supabaseRescueApi.sendAnonymousThankYou(action.payload.reservationId);
      } else if (
        action.type === 'report_issue' &&
        typeof action.payload.listingId === 'string'
      ) {
        await supabaseRescueApi.reportSafetyIssue(
          action.payload.listingId,
          String(action.payload.reason ?? 'Safety issue reported offline')
        );
      } else if (
        action.type === 'release_rescue' &&
        typeof action.payload.matchId === 'string'
      ) {
        await supabaseRescueApi.releaseRescueMatch(action.payload.matchId);
      }
    },
    [isLiveSupabase]
  );

  const { isOnline, queuedCount, queueAction, syncNow } = useOfflineSync(
    flushQueuedAction,
    (count) => showToast(`Synced ${count} queued offline action${count === 1 ? '' : 's'}.`)
  );

  // Load latest open listing & subscribe to Supabase Realtime when configured
  const refreshLiveListing = useCallback(async () => {
    if (!isLiveSupabase) return;
    try {
      const openRows = await supabaseRescueApi.listOpenPublicListings();
      if (openRows.length === 0) return;

      const row = openRows[0];
      let nextMatchId: string | undefined;
      let nextProofUrl: string | undefined;
      let nextResId: string | undefined;
      let nextReserved = false;
      let nextThankYou = false;

      if (profile) {
        if (profile.role === 'volunteer' || profile.role === 'admin') {
          try {
            const activeMatch = await supabaseRescueApi.getMyActiveMatch(row.id, profile.id);
            if (activeMatch) {
              nextMatchId = activeMatch.id;
              if (activeMatch.proof_photo_path) {
                const signed = await supabaseRescueApi.getSignedProofPhotoUrl(
                  activeMatch.proof_photo_path
                );
                if (signed) nextProofUrl = signed;
              }
            }
          } catch {
            // Keep UI responsive if match lookup fails transiently
          }
        }
        try {
          const activeRes = await supabaseRescueApi.getMyActiveReservation(row.id, profile.id);
          if (activeRes) {
            nextResId = activeRes.id;
            nextReserved = true;
            nextThankYou = activeRes.thank_you_sent;
          }
        } catch {
          // Keep UI responsive if reservation lookup fails transiently
        }
      }

      const cachedPickupPin = loadSessionPin('pickup', row.id);
      const cachedClaimPin = loadSessionPin('claim', row.id);
      if (row.stage === 'at_hub' || row.stage === 'completed') {
        clearSessionPin('pickup', row.id);
      }

      setListing((prev) => {
        const mapped = mapDbListingToUi(row, prev);
        return {
          ...mapped,
          matchId: nextMatchId ?? (prev.id === row.id ? prev.matchId : undefined),
          proofPhotoUrl: nextProofUrl ?? (prev.id === row.id ? prev.proofPhotoUrl : undefined),
          reservationId: nextResId ?? (prev.id === row.id ? prev.reservationId : undefined),
          reservedByRecipient:
            nextReserved || (prev.id === row.id ? prev.reservedByRecipient : false),
          thankYouSent: nextThankYou || (prev.id === row.id ? prev.thankYouSent : false),
          pickupCode:
            cachedPickupPin ?? (prev.id === row.id ? prev.pickupCode : mapped.pickupCode),
          recipientCode:
            cachedClaimPin ?? (prev.id === row.id ? prev.recipientCode : mapped.recipientCode),
        };
      });
    } catch {
      // Keep current listing visible if transient network error occurs
    }
  }, [isLiveSupabase, profile]);

  useEffect(() => {
    if (!isLiveSupabase) return;
    refreshLiveListing();
    return supabaseRescueApi.subscribeToListings(() => {
      refreshLiveListing();
    });
  }, [isLiveSupabase, refreshLiveListing]);

  // Sync dark mode class on <html> and persist preferences
  useEffect(() => {
    const isDark = applyDarkTheme && accessibility.darkMode && !accessibility.highContrast;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(DARK_MODE_STORAGE_KEY, String(accessibility.darkMode));
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, accessibility.language);
    } catch {
      // ignore storage errors
    }
  }, [applyDarkTheme, accessibility.darkMode, accessibility.highContrast, accessibility.language]);

  // Live Rescue Window countdown tick
  useEffect(() => {
    const activeStages = ['posted', 'matched', 'picked_up'];
    if (!activeStages.includes(listing.stage)) return;

    const timer = window.setInterval(() => {
      setListing((prev) => ({
        ...prev,
        countdownSeconds: Math.max(0, prev.countdownSeconds - 1),
      }));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [listing.stage]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const toggleAccessibility = (key: keyof AccessibilitySettings) => {
    setAccessibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const changeLanguage = (language: Language) => {
    setAccessibility((prev) => ({ ...prev, language }));
  };

  const matchResults = useMemo(
    () => rescueService.rankVolunteers(listing, candidates, true),
    [listing, candidates]
  );

  const kasunMatch =
    matchResults.find((m) => m.candidate.id === 'vol-kasun') || matchResults[0];

  const handleError = (err: unknown, fallback: string) => {
    const msg = formatSupabaseError(err, fallback);
    showToast(`Error: ${msg}`);
    throw err;
  };

  const actions = {
    publishListing: async ({ patch, photoFile, photoPreviewUrl }: PublishListingInput) => {
      setBusy(true);
      try {
        if (isLiveSupabase && profile) {
          const hubs = await supabaseRescueApi.listVerifiedHubs();
          if (hubs.length === 0) {
            throw new Error('No verified hubs available yet. Seed a hub in Supabase first.');
          }
          const targetHub = hubs[0];

          let photoPath: string | undefined;
          if (photoFile) {
            photoPath = await supabaseRescueApi.uploadListingPhoto(profile.id, photoFile);
          }

          let res;
          try {
            res = await supabaseRescueApi.createSafeListing({
              hubId: targetHub.id,
              title: patch.title ?? listing.title,
              titleSi: patch.titleSi ?? '',
              titleTa: patch.titleTa ?? '',
              category: patch.category ?? 'cooked',
              portions: patch.portions ?? listing.portions,
              weightKg: patch.weightKg ?? listing.weightKg,
              dietary: patch.dietary ?? listing.dietary,
              preparedAtIso: new Date().toISOString(),
              donorChecklistOk: patch.donorChecklistOk ?? true,
              exactPickupAddress: `${profile.name || "Donor Kitchen"}, ${profile.area}`,
              lat: 6.7951,
              lng: 79.8886,
              photoPath,
            });
          } catch (rpcErr) {
            if (photoPath) {
              const client = getSupabaseClient();
              client?.storage.from('listing-photos').remove([photoPath]).catch(() => {});
            }
            throw rpcErr;
          }
          saveSessionPin('pickup', res.listing_id, res.pickup_pin);
          setListing((prev) => ({
            ...prev,
            ...patch,
            id: res.listing_id,
            hubId: targetHub.id,
            hubName: targetHub.name,
            pickupCode: res.pickup_pin,
            eatByLabel: formatClock(res.eat_by_at),
            handoverDeadline: formatClock(res.handover_deadline),
            eatByRuleText: res.eat_by_rule_text,
            eatByAtIso: res.eat_by_at,
            handoverDeadlineIso: res.handover_deadline,
            photoUrl: photoPath
              ? supabaseRescueApi.getPublicListingPhotoUrl(photoPath)
              : photoPreviewUrl ?? prev.photoUrl,
            stage: 'posted',
            countdownSeconds: Math.max(
              60,
              Math.floor((new Date(res.handover_deadline).getTime() - Date.now()) / 1000)
            ),
          }));
          showToast(`Rescue Window live! Handover PIN: ${res.pickup_pin}`);
          notificationService.notify('Saffron · Rescue Window Open', `${patch.title ?? listing.title} posted — handover PIN ${res.pickup_pin}.`);
          return;
        }

        // Demo mode fallback with real local photo preview
        setListing((prev) => ({
          ...rescueService.publishListing(prev, patch),
          photoUrl: photoPreviewUrl ?? prev.photoUrl,
        }));
        showToast('Rescue Window started! Matching nearby volunteers.');
        notificationService.notify('Saffron · Rescue Window Open', `${patch.title ?? listing.title} is ready for matching.`);
      } catch (err) {
        handleError(err, 'Could not publish listing.');
      } finally {
        setBusy(false);
      }
    },

    acceptRescue: async () => {
      setBusy(true);
      try {
        if (isLiveSupabase && profile && !listing.id.startsWith('RES-')) {
          const res = await supabaseRescueApi.acceptRescueMatch({
            listingId: listing.id,
            score: kasunMatch.totalScore,
            reasons: kasunMatch.reasons,
            usedFallback: kasunMatch.usedFallback,
          });
          setListing((prev) => ({
            ...prev,
            matchId: res.match_id,
            exactPickupAddress: res.exact_pickup_address,
            stage: 'matched',
          }));
          showToast('Rescue accepted! Exact pickup address unlocked.');
          return;
        }

        setListing((prev) => rescueService.acceptRescue(prev));
        showToast("Rescue accepted! Chamari's Bakery sees your 4-min ETA.");
      } catch (err) {
        handleError(err, 'Could not accept rescue.');
      } finally {
        setBusy(false);
      }
    },

    releaseRescue: async () => {
      setBusy(true);
      try {
        if (!isOnline || accessibility.offlineQueuePending) {
          await queueAction('release_rescue', { matchId: listing.matchId });
          setListing((prev) => ({ ...rescueService.releaseRescue(prev), matchId: undefined }));
          showToast('Saved offline — release will sync automatically.');
          return;
        }
        if (isLiveSupabase && listing.matchId) {
          await supabaseRescueApi.releaseRescueMatch(listing.matchId);
        }
        setListing((prev) => ({ ...rescueService.releaseRescue(prev), matchId: undefined }));
        showToast('Released safely. Streak protected & next volunteer notified.');
      } catch (err) {
        handleError(err, 'Could not release rescue.');
      } finally {
        setBusy(false);
      }
    },

    completePickup: async (proofPhotoFile?: File | null, proofPreviewUrl?: string | null) => {
      setBusy(true);
      try {
        if (isLiveSupabase && profile && listing.matchId) {
          let proofPath: string | undefined;
          if (proofPhotoFile) {
            proofPath = await supabaseRescueApi.uploadProofPhoto(profile.id, proofPhotoFile);
          }
          await supabaseRescueApi.markPickedUp(listing.matchId, proofPath);
        }

        setListing((prev) => ({
          ...rescueService.completePickup(prev),
          proofPhotoUrl: proofPreviewUrl ?? prev.proofPhotoUrl,
        }));
        showToast('Pickup proof logged! Sevana Hall sees you incoming.');
      } catch (err) {
        handleError(err, 'Could not record pickup.');
      } finally {
        setBusy(false);
      }
    },

    confirmHubHandover: async (pin: string, packed: boolean, matches: boolean) => {
      setBusy(true);
      try {
        if (isLiveSupabase && !listing.id.startsWith('RES-')) {
          await supabaseRescueApi.verifyHubHandover({
            listingId: listing.id,
            pin,
            packed,
            matches,
          });
          clearSessionPin('pickup', listing.id);
        }
        setListing((prev) => rescueService.confirmHubHandover(prev));
        showToast('Handover verified! Donor & Volunteer updated instantly.');
        notificationService.notify('Saffron · Handover Verified', `${listing.hubName} confirmed receiving ${listing.portions} portions.`);
      } catch (err) {
        handleError(err, 'Could not verify handover PIN.');
      } finally {
        setBusy(false);
      }
    },

    completeCollection: async (pin: string) => {
      setBusy(true);
      try {
        if (isLiveSupabase && listing.reservationId) {
          await supabaseRescueApi.verifyGuestClaimPin(listing.reservationId, pin);
          clearSessionPin('claim', listing.id);
        }
        setListing((prev) => rescueService.completeCollection(prev));
        showToast('Collection verified! Meal rescued safely.');
      } catch (err) {
        handleError(err, 'Could not verify guest PIN.');
      } finally {
        setBusy(false);
      }
    },

    reserveMeal: async (portions: number = 1) => {
      setBusy(true);
      try {
        if (!isOnline || accessibility.offlineQueuePending) {
          await queueAction('reserve_meal', { listingId: listing.id, portions });
          setListing((prev) => rescueService.reserveMeal(prev));
          showToast('Offline — reservation queued and will sync when back online.');
          return;
        }
        if (isLiveSupabase && !listing.id.startsWith('RES-')) {
          const res = await supabaseRescueApi.reserveCommunityMeal({
            listingId: listing.id,
            portions,
          });
          saveSessionPin('claim', listing.id, res.claim_pin);
          setListing((prev) => ({
            ...prev,
            reservedByRecipient: true,
            reservationId: res.reservation_id,
            recipientCode: res.claim_pin,
            portions: Math.max(0, prev.portions - portions),
          }));
          showToast(`Meal reserved! Private PIN ${res.claim_pin} ready.`);
          return;
        }

        setListing((prev) => rescueService.reserveMeal(prev));
        showToast(`Meal reserved! Private PIN ${listing.recipientCode} ready.`);
      } catch (err) {
        handleError(err, 'Could not reserve meal.');
      } finally {
        setBusy(false);
      }
    },

    sendThankYou: async () => {
      setBusy(true);
      try {
        if (!isOnline || accessibility.offlineQueuePending) {
          await queueAction('send_thank_you', { reservationId: listing.reservationId });
          setListing((prev) => rescueService.sendThankYou(prev));
          showToast('Offline — thank-you queued for sync.');
          return;
        }
        if (isLiveSupabase && listing.reservationId) {
          await supabaseRescueApi.sendAnonymousThankYou(listing.reservationId);
        }
        setListing((prev) => rescueService.sendThankYou(prev));
        showToast('Anonymous thank-you delivered to kitchen.');
      } catch (err) {
        handleError(err, 'Could not send thank-you.');
      } finally {
        setBusy(false);
      }
    },

    reportIssue: async (reason: string) => {
      setBusy(true);
      try {
        if (!isOnline || accessibility.offlineQueuePending) {
          await queueAction('report_issue', { listingId: listing.id, reason });
          setListing((prev) => rescueService.reportIssue(prev, reason));
          showToast('Offline — safety report queued and listing paused locally.');
          return;
        }
        if (isLiveSupabase && !listing.id.startsWith('RES-')) {
          await supabaseRescueApi.reportSafetyIssue(listing.id, reason);
        }
        setListing((prev) => rescueService.reportIssue(prev, reason));
        showToast('Issue reported. Listing paused safely for review.');
        notificationService.notify('Saffron · Safety Alert', reason);
      } catch (err) {
        handleError(err, 'Could not submit safety report.');
      } finally {
        setBusy(false);
      }
    },

    resetDemo: () => {
      setListing(rescueService.getInitialListing());
      setAccessibility((prev) => ({
        ...DEFAULT_ACCESSIBILITY,
        darkMode: prev.darkMode,
        language: prev.language,
      }));
      showToast('Moratuwa Rescue Window scenario reset.');
    },
  };

  return {
    listing,
    accessibility,
    toast,
    busy,
    isOnline,
    queuedCount,
    isLiveSupabase,
    kasunMatch,
    toggleAccessibility,
    changeLanguage,
    showToast,
    syncNow,
    actions,
  };
}
