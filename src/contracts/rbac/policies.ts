import type { RbacPermission } from './permissions';
import type { RbacRole } from './roles';

export const ROLE_PERMISSIONS: Record<RbacRole, readonly RbacPermission[]> = {
  player: [],
  support: ['player:read', 'economy:read'],
  analyst: ['player:read', 'economy:read', 'analytics:read'],
  admin: [
    'player:read',
    'player:write',
    'economy:read',
    'economy:adjust',
    'shop:manage',
    'analytics:read',
    'system:administer',
  ],
  service: ['player:read', 'player:write', 'economy:read', 'economy:adjust'],
};

export function roleHasPermission(role: RbacRole, permission: RbacPermission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
