import { INITIAL_LISTING, MOCK_VOLUNTEERS } from '../data/mockData';
import { evaluateSmartMatch } from '../engines/smartMatch';
import { MatchBreakdown, SurplusListing, VolunteerCandidate } from '../types';

/**
 * Service abstraction for Saffron rescue operations.
 * Phase 1 uses the local demo implementation.
 * Phase 2 will add a Supabase implementation conforming to this same interface.
 */
export interface RescueService {
  getInitialListing(): SurplusListing;
  getVolunteerCandidates(): VolunteerCandidate[];
  rankVolunteers(
    listing: SurplusListing,
    candidates: VolunteerCandidate[],
    isEvening: boolean
  ): MatchBreakdown[];
  publishListing(current: SurplusListing, patch: Partial<SurplusListing>): SurplusListing;
  acceptRescue(current: SurplusListing): SurplusListing;
  releaseRescue(current: SurplusListing): SurplusListing;
  completePickup(current: SurplusListing): SurplusListing;
  confirmHubHandover(current: SurplusListing): SurplusListing;
  completeCollection(current: SurplusListing): SurplusListing;
  reserveMeal(current: SurplusListing): SurplusListing;
  sendThankYou(current: SurplusListing): SurplusListing;
  reportIssue(current: SurplusListing, reason: string): SurplusListing;
}

export const demoRescueService: RescueService = {
  getInitialListing: () => ({ ...INITIAL_LISTING }),
  getVolunteerCandidates: () => MOCK_VOLUNTEERS.map((v) => ({ ...v })),
  rankVolunteers: (listing, candidates, isEvening) =>
    evaluateSmartMatch(listing, candidates, isEvening),
  publishListing: (current, patch) => ({
    ...current,
    ...patch,
    stage: 'posted',
  }),
  acceptRescue: (current) => ({ ...current, stage: 'matched' }),
  releaseRescue: (current) => ({ ...current, stage: 'posted' }),
  completePickup: (current) => ({
    ...current,
    stage: 'picked_up',
    proofPhotoTaken: true,
  }),
  confirmHubHandover: (current) => ({ ...current, stage: 'at_hub' }),
  completeCollection: (current) => ({ ...current, stage: 'completed' }),
  reserveMeal: (current) => ({ ...current, reservedByRecipient: true }),
  sendThankYou: (current) => ({ ...current, thankYouSent: true }),
  reportIssue: (current, reason) => ({
    ...current,
    stage: 'flagged',
    flaggedReason: reason,
  }),
};

export const rescueService: RescueService = demoRescueService;
