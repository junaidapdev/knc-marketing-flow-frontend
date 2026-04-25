import { ROUTES } from './routes';

export interface NavItem {
  label: string;
  path: string;
}

export const PRIMARY_NAV: readonly NavItem[] = Object.freeze([
  { label: 'Today', path: ROUTES.HOME },
  { label: 'Calendar', path: ROUTES.CALENDAR },
  { label: 'New Plan', path: ROUTES.PLAN_NEW },
  { label: 'Offers', path: ROUTES.OFFERS },
  { label: 'Shop Activities', path: ROUTES.SHOP_ACTIVITIES },
  { label: 'Budget', path: ROUTES.BUDGET },
  { label: 'Templates', path: ROUTES.TEMPLATES },
  { label: 'Marketing', path: ROUTES.MARKETING },
  { label: 'Settings', path: ROUTES.SETTINGS },
]);

export const BREADCRUMB_LABELS: Readonly<Record<string, string>> = Object.freeze({
  [ROUTES.HOME]: 'Today',
  [ROUTES.CALENDAR]: 'Calendar',
  [ROUTES.PLAN_NEW]: 'New Plan',
  [ROUTES.OFFERS]: 'Offers',
  [ROUTES.SHOP_ACTIVITIES]: 'Shop Activities',
  [ROUTES.BUDGET]: 'Budget',
  [ROUTES.TEMPLATES]: 'Templates',
  [ROUTES.MARKETING]: 'Marketing',
  [ROUTES.SETTINGS]: 'Settings',
});
