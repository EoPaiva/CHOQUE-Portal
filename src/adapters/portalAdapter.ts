import { functionMap, type FunctionEntry } from '../data/functionMap'

/**
 * The adapter is the only intended seam between the portal UI and data.
 * Production/staging modes are deliberately unavailable until their contracts
 * and permissions are reviewed. The fail-closed factory prevents an accidental
 * deployment from attempting to reach the live bot or database.
 */
export type AdapterMode = 'mock' | 'staging' | 'production'

export type AdapterResult<T> = {
  data: T
  source: 'fixture'
  fetchedAt: string
}

export type AdapterHealth = {
  status: 'ready'
  readOnly: true
  externalCalls: false
}

export interface PortalAdapter {
  readonly mode: AdapterMode
  readonly health: AdapterHealth
  getCapabilities(): Promise<AdapterResult<FunctionEntry[]>>
}

const fixtureTimestamp = '2026-08-31T21:47:00-03:00'

const mockPortalAdapter: PortalAdapter = {
  mode: 'mock',
  health: { status: 'ready', readOnly: true, externalCalls: false },
  async getCapabilities() {
    return { data: functionMap, source: 'fixture', fetchedAt: fixtureTimestamp }
  },
}

export function createPortalAdapter(mode: AdapterMode = 'mock'): PortalAdapter {
  if (mode !== 'mock') {
    throw new Error(`Adapter ${mode} ainda não está habilitado; integração deve ser feita em staging isolado.`)
  }
  return mockPortalAdapter
}

export const portalAdapter = createPortalAdapter('mock')
