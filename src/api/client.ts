import { InteractionRequiredAuthError } from '@azure/msal-browser'
import { DEV_AUTH, DEV_MOCK_API } from '../auth/devAuth'
import { apiScopes, msalInstance } from '../auth/msalConfig'
import { mockApi } from './mockApi'

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

async function accessToken(): Promise<string> {
  if (DEV_AUTH) return 'dev-local-token'
  const account = msalInstance.getActiveAccount() ?? msalInstance.getAllAccounts()[0]
  if (!account) throw new Error('No hay sesión activa')
  try {
    const result = await msalInstance.acquireTokenSilent({ scopes: apiScopes, account })
    return result.accessToken
  } catch (e) {
    if (e instanceof InteractionRequiredAuthError) {
      await msalInstance.acquireTokenRedirect({ scopes: apiScopes, account })
    }
    throw e
  }
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (DEV_MOCK_API) return mockApi<T>(path, init)
  const token = await accessToken()
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
      Authorization: `Bearer ${token}`,
    },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
}
