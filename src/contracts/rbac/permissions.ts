export const RBAC_PERMISSIONS = [
  'player:read',
  'player:write',
  'economy:read',
  'economy:adjust',
  'shop:manage',
  'analytics:read',
  'system:administer',
] as const;

export type RbacPermission = (typeof RBAC_PERMISSIONS)[number];
