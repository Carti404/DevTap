export const RBAC_ROLES = ['player', 'support', 'analyst', 'admin', 'service'] as const;

export type RbacRole = (typeof RBAC_ROLES)[number];
