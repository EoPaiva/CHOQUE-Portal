import { isReadOnlyContract, type ApiContract } from './apiContract'
import { isKnownProductionHost, runtimeConfig, type RuntimeConfig } from './runtimeConfig'

export class StagingAdapterError extends Error {
  readonly status: number | null
  readonly correlationId: string | null

  constructor(message: string, status: number | null = null, correlationId: string | null = null) {
    super(message)
    this.name = 'StagingAdapterError'
    this.status = status
    this.correlationId = correlationId
  }
}

type FetchOptions = {
  pathParams?: Record<string, string | number>
  query?: Record<string, string | number | boolean | undefined>
  fetchImpl?: typeof fetch
  signal?: AbortSignal
}

function assertSafeStagingConfig(config: RuntimeConfig) {
  if (config.mode !== 'staging' || !config.stagingReadEnabled || !config.stagingApiUrl) {
    throw new StagingAdapterError('Leitura de staging desabilitada; o portal permanece em mock local.')
  }
  let parsed: URL
  try {
    parsed = new URL(config.stagingApiUrl)
  } catch {
    throw new StagingAdapterError('Origem de staging inválida.')
  }
  const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1' || parsed.hostname === '[::1]'
  if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new StagingAdapterError('Origem de staging deve ser um origin sem credenciais ou caminho.')
  }
  if ((!local && parsed.protocol !== 'https:') || (local && !import.meta.env.DEV)) {
    throw new StagingAdapterError('Origem de staging não atende à política de transporte seguro.')
  }
  if (isKnownProductionHost(parsed.hostname)) {
    throw new StagingAdapterError('Host de produção bloqueado por segurança.')
  }
  if (!local && !/(^|[.-])(staging|preview|sandbox|dev|test)([.-]|$)/i.test(parsed.hostname)) {
    throw new StagingAdapterError('Host sem marcador explícito de staging bloqueado.')
  }
  if (config.stagingHost !== parsed.hostname.toLowerCase()) {
    throw new StagingAdapterError('Host de staging não corresponde à configuração resolvida.')
  }
  return parsed.origin
}

function materializePath(path: string, params: Record<string, string | number>) {
  const materialized = path.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const value = params[key]
    if (value === undefined || value === null || value === '') throw new StagingAdapterError(`Parâmetro de rota ausente: ${key}`)
    return encodeURIComponent(String(value))
  })
  if (/[{}]/.test(materialized)) throw new StagingAdapterError('Parâmetro de rota não resolvido.')
  return materialized
}

function buildUrl(config: RuntimeConfig, contract: ApiContract, options: FetchOptions) {
  const origin = assertSafeStagingConfig(config)
  const path = materializePath(contract.path, options.pathParams ?? {})
  const url = new URL(path, `${origin}/`)
  if (url.origin !== origin) throw new StagingAdapterError('Endpoint fora da origem de staging bloqueado.')
  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value))
  })
  return url
}

/**
 * Cliente de leitura preparado para uma futura réplica de staging.
 * Nenhum componente o chama enquanto o modo padrão for `mock`.
 */
export async function fetchStagingJson<T>(contract: ApiContract, options: FetchOptions = {}, config: RuntimeConfig = runtimeConfig): Promise<T> {
  assertSafeStagingConfig(config)
  if (!isReadOnlyContract(contract)) throw new StagingAdapterError('Somente contratos GET de leitura podem ser consultados nesta fase.')

  const url = buildUrl(config, contract, options)
  const request = options.fetchImpl ?? fetch
  const response = await request(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'omit',
    redirect: 'error',
    signal: options.signal,
  })
  if (response.url) {
    const responseOrigin = new URL(response.url).origin
    if (responseOrigin !== url.origin) throw new StagingAdapterError('Resposta fora da origem de staging bloqueada.')
  }
  const correlationId = response.headers.get('x-correlation-id')
  if (!response.ok) {
    let detail = `Staging respondeu HTTP ${response.status}.`
    try {
      const payload = await response.json() as { detail?: string; message?: string }
      detail = payload.detail ?? payload.message ?? detail
    } catch {
      // Mantém a mensagem segura quando o servidor não devolve JSON.
    }
    throw new StagingAdapterError(detail, response.status, correlationId)
  }
  if (response.status === 204) return undefined as T
  try {
    return await response.json() as T
  } catch {
    throw new StagingAdapterError('Resposta de staging não é JSON válido.', response.status, correlationId)
  }
}

export function createReadOnlyStagingAdapter(config: RuntimeConfig = runtimeConfig) {
  if (config.mode === 'staging' || config.stagingReadEnabled) assertSafeStagingConfig(config)
  return {
    mode: config.mode,
    readOnly: true as const,
    async get<T>(contract: ApiContract, options?: FetchOptions) {
      return fetchStagingJson<T>(contract, options, config)
    },
  }
}
