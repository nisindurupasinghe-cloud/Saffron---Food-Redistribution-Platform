import { Role, ScreenId } from '../types';

export const ROUTES = {
  splash: '/',
  home: '/home',
  auth: '/auth',
  onboarding: '/onboarding',
  donor: '/donor',
  donorLive: '/donor/live',
  donorImpact: '/donor/impact',
  volunteer: '/volunteer',
  volunteerPickup: '/volunteer/pickup',
  volunteerImpact: '/volunteer/impact',
  volunteerMatchRules: '/volunteer/match-rules',
  recipient: '/recipient',
  recipientCode: '/recipient/code',
  recipientSms: '/recipient/sms',
  hub: '/hub',
  hubVerify: '/hub/verify',
  admin: '/admin',
} as const;

export const ROLE_HOME_ROUTE: Record<Role, string> = {
  donor: ROUTES.donor,
  volunteer: ROUTES.volunteer,
  recipient: ROUTES.recipient,
  hub: ROUTES.hub,
};

export const SCREEN_TO_ROUTE: Record<ScreenId, string> = {
  welcome: ROUTES.home,
  otp_join: ROUTES.auth,
  safety_lesson: ROUTES.volunteer,
  donor_home: ROUTES.donor,
  donor_post: ROUTES.donor,
  donor_tracker: ROUTES.donorLive,
  donor_impact: ROUTES.donorImpact,
  volunteer_home: ROUTES.volunteer,
  volunteer_match: ROUTES.volunteer,
  volunteer_route: ROUTES.volunteerPickup,
  volunteer_pickup: ROUTES.volunteerPickup,
  volunteer_impact: ROUTES.volunteerImpact,
  match_inspector: ROUTES.volunteerMatchRules,
  recipient_table: ROUTES.recipient,
  recipient_code: ROUTES.recipientCode,
  recipient_sms: ROUTES.recipientSms,
  hub_incoming: ROUTES.hub,
  hub_complete: ROUTES.hubVerify,
};

export function routeToScreenAndRole(pathname: string): { role: Role; screen: ScreenId } | null {
  switch (pathname) {
    case ROUTES.donor:
      return { role: 'donor', screen: 'donor_post' };
    case ROUTES.donorLive:
      return { role: 'donor', screen: 'donor_tracker' };
    case ROUTES.donorImpact:
      return { role: 'donor', screen: 'donor_impact' };
    case ROUTES.volunteer:
      return { role: 'volunteer', screen: 'volunteer_match' };
    case ROUTES.volunteerPickup:
      return { role: 'volunteer', screen: 'volunteer_pickup' };
    case ROUTES.volunteerImpact:
      return { role: 'volunteer', screen: 'volunteer_impact' };
    case ROUTES.volunteerMatchRules:
      return { role: 'volunteer', screen: 'match_inspector' };
    case ROUTES.recipient:
      return { role: 'recipient', screen: 'recipient_table' };
    case ROUTES.recipientCode:
      return { role: 'recipient', screen: 'recipient_code' };
    case ROUTES.recipientSms:
      return { role: 'recipient', screen: 'recipient_sms' };
    case ROUTES.hub:
      return { role: 'hub', screen: 'hub_incoming' };
    case ROUTES.hubVerify:
      return { role: 'hub', screen: 'hub_complete' };
    default:
      return null;
  }
}
