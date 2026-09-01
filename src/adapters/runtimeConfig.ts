import type { AdapterMode } from './portalAdapter'

export type RuntimeEnv = {
  VITE_PORTAL_DATA_MODE?: string
  VITE_STAGING_API_URL?: string
  VITE_ENABLE_STAGING_READ?: string
}

export type RuntimeConfig = {
  requestedMode: string
  mode: AdapterMode
  stagingApiUrl: string | null
  stagingHost: string | null
  stagingReadEnabled: boolean
  safe: boolean
  reason: string
}

const knownProductionHosts = new Set([
  'choquebgr.online',
  'www.choquebgr.online',
])

const stagingHostMarkers = /(^|[.-])(staging|preview|sandbox|dev|test)([.-]|$)/i
const isDevelopmentBuild = Boolean(import.meta.env.DEV)

function parseStagingUrl(value: string | undefined) {
  if (!value?.trim()) return { url: null, host: null, reason: 'URL de staging não configurada.' }
  try {
    const parsed = new URL(value.trim())
    const hostname = parsed.hostname.toLowerCase()
    const local = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]'
    if (parsed.username || parsed.password) return { url: null, host: null, reason: 'URL de staging não pode conter credenciais embutidas.' }
    if (local && !isDevelopmentBuild) return { url: null, host: null, reason: 'Hosts locais só podem ser usados em build de desenvolvimento.' }
    if (parsed.protocol !== 'https:' && !local) return { url: null, host: null, reason: 'Staging exige HTTPS (localhost é permitido apenas para desenvolvimento).' }
    if (isKnownProductionHost(hostname)) return { url: null, host: null, reason: 'Host de produção conhecido bloqueado por segurança.' }
    if (!local && !stagingHostMarkers.test(hostname)) return { url: null, host: null, reason: 'Host sem marcador explícito de staging/preview bloqueado.' }
    return { url: parsed.origin, host: hostname, reason: 'URL de staging validada.' }
  } catch {
    return { url: null, host: null, reason: 'URL de staging inválida.' }
  }
}

/**
 * Resolve configuração sem permitir que uma variável de ambiente habilite
 * produção por acidente. O padrão e qualquer configuração inválida continuam
 * em mock local, sem rede.
 */
export function resolveRuntimeConfig(env: RuntimeEnv = import.meta.env as RuntimeEnv): RuntimeConfig {
  const requestedMode = (env.VITE_PORTAL_DATA_MODE ?? 'mock').trim().toLowerCase()
  const staging = parseStagingUrl(env.VITE_STAGING_API_URL)
  const flagEnabled = env.VITE_ENABLE_STAGING_READ?.trim().toLowerCase() === 'true'

  if (requestedMode === 'mock') {
    return { requestedMode, mode: 'mock', stagingApiUrl: null, stagingHost: null, stagingReadEnabled: false, safe: true, reason: 'Mocks locais ativos; nenhuma chamada externa.' }
  }

  if (requestedMode === 'production') {
    return { requestedMode, mode: 'mock', stagingApiUrl: null, stagingHost: null, stagingReadEnabled: false, safe: true, reason: 'Modo de produção bloqueado nesta cópia isolada.' }
  }

  if (requestedMode !== 'staging') {
    return { requestedMode, mode: 'mock', stagingApiUrl: null, stagingHost: null, stagingReadEnabled: false, safe: true, reason: 'Modo desconhecido; fallback seguro para mocks locais.' }
  }

  if (!flagEnabled) {
    return { requestedMode, mode: 'mock', stagingApiUrl: null, stagingHost: null, stagingReadEnabled: false, safe: true, reason: 'Leitura de staging exige VITE_ENABLE_STAGING_READ=true.' }
  }

  if (!staging.url) {
    return { requestedMode, mode: 'mock', stagingApiUrl: null, stagingHost: null, stagingReadEnabled: false, safe: true, reason: staging.reason }
  }

  return { requestedMode, mode: 'staging', stagingApiUrl: staging.url, stagingHost: staging.host, stagingReadEnabled: true, safe: true, reason: 'Leitura de staging habilitada; escritas continuam bloqueadas.' }
}

export const runtimeConfig = resolveRuntimeConfig()

export function isKnownProductionHost(hostname: string) {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, '')
  return knownProductionHosts.has(normalized) || normalized.endsWith('.choquebgr.online')
}
