export const ROUTES = Object.freeze({
  HOME: '/',
  LOGIN: '/login',
  CALENDAR: '/calendar',
  PLAN_NEW: '/plans/new',
  OFFERS: '/offers',
  SHOP_ACTIVITIES: '/shop-activities',
  BUDGET: '/budget',
  TEMPLATES: '/templates',
  SETTINGS: '/settings',
  MARKETING: '/marketing',
  NOT_FOUND: '*',
});

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
