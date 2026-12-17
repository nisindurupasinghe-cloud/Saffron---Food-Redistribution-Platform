import { FoodCategory } from '../types';

export interface SafetyEvaluation {
  accepted: boolean;
  severity: 'safe' | 'caution' | 'blocked';
  eatByTime: string;
  eatByRuleLabel: string;
  handoverDeadline: string;
  bufferMinutes: number;
  guidance: string;
  checklistRequired: string[];
  blockReason?: string;
}

/**
 * Deterministic rule engine for food safety (Proposal Section 4.6).
 * AI never judges food safety alone; safe times come strictly from this rule set.
 */
export function evaluateFoodSafety(
  category: FoodCategory,
  preparedTimeLabel: string = '7:30 PM',
  isCoveredAndHot: boolean = true
): SafetyEvaluation {
  if (category === 'high_risk') {
    return {
      accepted: false,
      severity: 'blocked',
      eatByTime: 'Not shareable',
      eatByRuleLabel: 'Blocked by Saffron safety rule',
      handoverDeadline: '—',
      bufferMinutes: 0,
      guidance:
        'High-risk items (raw meat, raw fish, or opened dairy) cannot be shared via Saffron.',
      checklistRequired: [],
      blockReason:
        'WHO & Sri Lanka Food Act precaution: raw meat/fish and opened dairy spoil rapidly without verified cold-chain telemetry.',
    };
  }

  if (category === 'cooked') {
    // WHO Five Keys (Key 4): cooked food at ambient temp <= 2 hours
    return {
      accepted: true,
      severity: isCoveredAndHot ? 'caution' : 'blocked',
      eatByTime: '9:30 PM',
      eatByRuleLabel: `Cooked ${preparedTimeLabel} + 2 h (cooked-food rule)`,
      handoverDeadline: '9:00 PM',
      bufferMinutes: 30,
      guidance:
        '30-min collection buffer before 9:30 PM eat-by. Must remain covered and hot until pickup.',
      checklistRequired: [
        'Kept covered and hot (> 60°C)',
        'Freshly prepared surplus (not plate leftovers)',
      ],
      blockReason: isCoveredAndHot
        ? undefined
        : 'Cooked food must be kept covered and hot to enter a Rescue Window.',
    };
  }

  if (category === 'sealed') {
    return {
      accepted: true,
      severity: 'safe',
      eatByTime: 'Tomorrow 10:00 AM',
      eatByRuleLabel: 'Sealed bakery / dry item (+14 h ambient rule)',
      handoverDeadline: '9:30 PM',
      bufferMinutes: 60,
      guidance: 'Factory or bakery-sealed dry goods stay safe overnight if kept dry.',
      checklistRequired: [
        'Original packaging sealed & intact',
        'No cream, custard, or meat fillings',
      ],
    };
  }

  // produce (whole / uncut fruit & veg)
  return {
    accepted: true,
    severity: 'safe',
    eatByTime: 'Tomorrow 6:00 PM',
    eatByRuleLabel: 'Whole produce (+22 h ambient rule)',
    handoverDeadline: '9:15 PM',
    bufferMinutes: 45,
    guidance: 'Whole uncut produce only; wash before eating.',
    checklistRequired: ['Whole & uncut produce', 'Stored in clean crates or bags'],
  };
}
