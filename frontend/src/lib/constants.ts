export const ROLES = [
  'manufacturer',
  'wholesaler',
  'retailer',
  'buyer',
  'courier',
] as const;

export type Role = (typeof ROLES)[number];






