import type { AccountInfo } from '@azure/msal-browser'
import type { Role } from './roles'

const VALID_ROLES: Role[] = ['Admin', 'Operador', 'Bodega', 'Despachador', 'Cliente', 'Auditor']

// Modo local de desarrollo: evita el login contra Azure AD.
export const DEV_AUTH = import.meta.env.VITE_DEV_AUTH === 'true'

// Datos simulados para probar el front sin BFF ni microservicios.
export const DEV_MOCK_API = DEV_AUTH && import.meta.env.VITE_DEV_MOCK_API === 'true'

function parseRoles(value: string | undefined): Role[] {
  const roles = (value ?? 'Admin')
    .split(',')
    .map((r) => r.trim())
    .filter((r): r is Role => VALID_ROLES.includes(r as Role))
  return roles.length ? roles : ['Admin']
}

export const devRoles: Role[] = parseRoles(import.meta.env.VITE_DEV_ROLES)

export const devAccount = {
  homeAccountId: 'dev-local',
  environment: 'local',
  tenantId: 'local',
  username: 'dev@rutaexpress.local',
  localAccountId: 'dev-local',
  name: 'Usuario local (dev)',
  idTokenClaims: { roles: devRoles },
} as unknown as AccountInfo
