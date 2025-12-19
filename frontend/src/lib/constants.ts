export const ROLES = [
  'manufacturer',
  'wholeseller',
  'retailer',
  'buyer',
  'courier',
] as const;

export type Role = (typeof ROLES)[number];






