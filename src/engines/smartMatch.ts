import { MatchBreakdown, SurplusListing, VolunteerCandidate } from '../types';

/**
 * Round 2 Smart Match Rule Engine (Proposal Section 4.5 AI1).
 * 1. Hard filter: can finish before deadline, bag fits, trust level allows evening/load.
 * 2. Transparent scoring: proximity (35%), window fit (25%), reliability (20%), bag/dietary fit (10%), fairness boost (10%).
 * 3. Fallback: if fewer than 3 eligible volunteers are in range, falls back to simple nearest-first rule.
 */
export function evaluateSmartMatch(
  listing: SurplusListing,
  candidates: VolunteerCandidate[],
  isEvening: boolean = true
): MatchBreakdown[] {
  const remainingMinutes = Math.max(1, Math.floor(listing.countdownSeconds / 60));

  const evaluated = candidates.map((c) => {
    const totalTripMinutes = c.etaMinutes + Math.round(listing.hubDistanceKm * 4) + 7; // pickup + hub leg + buffer
    const maxPortionsByTrust =
      c.trustLevel === 1 ? 10 : c.trustLevel === 2 ? 20 : c.trustLevel === 3 ? 30 : 60;

    let eligible = true;
    let ineligibleReason: string | undefined;

    if (isEvening && !c.isEveningAllowed) {
      eligible = false;
      ineligibleReason = 'Trust Level 1 (Starter) is daylight-only';
    } else if (listing.portions > maxPortionsByTrust) {
      eligible = false;
      ineligibleReason = `Exceeds Level ${c.trustLevel} limit (${maxPortionsByTrust} portions)`;
    } else if (listing.portions > c.bagMaxPortions) {
      eligible = false;
      ineligibleReason = `Bag capacity (${c.bagMaxPortions}) smaller than ${listing.portions} portions`;
    } else if (totalTripMinutes > remainingMinutes || totalTripMinutes > c.freeMinutesLeft) {
      eligible = false;
      ineligibleReason = 'Cannot finish before Rescue Window or free-window ends';
    }

    // Scoring breakdown (0-100)
    const proximity = Math.max(0, Math.round((1 - Math.min(c.distanceKm, 5) / 5) * 35));
    const windowSlack = Math.max(0, c.freeMinutesLeft - totalTripMinutes);
    const windowFit = Math.min(25, Math.round((windowSlack / 45) * 25));
    const reliability = Math.min(20, Math.round((c.cleanHandovers / 25) * 20));
    const bagAndDietary = c.bagMaxPortions >= listing.portions ? 10 : 0;
    const fairnessBoost = Math.round((c.areaFairnessBoost / 100) * 10);

    const totalScore = eligible
      ? proximity + windowFit + reliability + bagAndDietary + fairnessBoost
      : 0;

    const reasons: string[] = [];
    if (eligible) {
      reasons.push(`${c.etaMinutes} min away (${c.distanceKm.toFixed(1)} km)`);
      reasons.push(`${c.cleanHandovers} safe pickups done`);
      reasons.push(`Your bag fits (${listing.portions}/${c.bagMaxPortions} portions)`);
      reasons.push(`Free until ${c.freeUntil}`);
      if (c.areaFairnessBoost >= 70) {
        reasons.push('Moratuwa fairness boost');
      }
    }

    return {
      candidate: c,
      eligible,
      ineligibleReason,
      totalScore,
      usedFallback: false,
      reasons,
      weights: {
        proximity,
        windowFit,
        reliability,
        bagAndDietary,
        fairnessBoost,
      },
    };
  });

  const eligibleCount = evaluated.filter((e) => e.eligible).length;
  const useFallback = eligibleCount > 0 && eligibleCount < 3;

  return evaluated
    .map((item) => {
      if (useFallback && item.eligible) {
        return {
          ...item,
          usedFallback: true,
          reasons: [
            `Nearest-first fallback (< 3 volunteers in range)`,
            `${item.candidate.etaMinutes} min away (${item.candidate.distanceKm.toFixed(1)} km)`,
            `Free until ${item.candidate.freeUntil}`,
          ],
        };
      }
      return item;
    })
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (useFallback) return a.candidate.distanceKm - b.candidate.distanceKm;
      return b.totalScore - a.totalScore;
    });
}
