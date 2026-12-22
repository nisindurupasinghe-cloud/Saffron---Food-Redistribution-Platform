import { useEffect, useState } from 'react';
import { getSupabaseClient } from '../lib/supabaseClient';
import { APP_ENV } from '../config/env';
import { supabaseRescueApi } from '../services/supabaseRescueService';

export interface ImpactSummary {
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
  isLive: boolean;
}

const DEMO_IMPACT: ImpactSummary = {
  meals_saved: 1240,
  kg_saved: 410,
  co2e_kg_est: 1025,
  active_volunteers: 38,
  donor_meals_saved: 186,
  donor_kg_saved: 93,
  donor_co2e_kg_est: 230,
  donor_safety_flags: 0,
  volunteer_clean_handovers: 21,
  volunteer_trust_level: 3,
  isLive: false,
};

export function useImpactMetrics(refreshKey?: string | number) {
  const [impact, setImpact] = useState<ImpactSummary>(DEMO_IMPACT);

  useEffect(() => {
    const hasClient = Boolean(APP_ENV.hasSupabaseConfig && getSupabaseClient());
    if (!hasClient) {
      setImpact(DEMO_IMPACT);
      return;
    }

    let cancelled = false;
    supabaseRescueApi
      .getImpactSummary()
      .then((data) => {
        if (!cancelled && data) {
          setImpact({ ...data, isLive: true });
        }
      })
      .catch(() => {
        // Leave previous metrics displayed on transient failure
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return impact;
}
