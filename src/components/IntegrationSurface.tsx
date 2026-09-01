import { useMemo, useState, type ReactNode } from 'react'
import {
  Check, ChevronRight, CircleCheck, Clipboard, Code2, Database, Filter, GitBranch,
  LockKeyhole, Network, Search, ShieldCheck, X, Zap,
} from 'lucide-react'
import { apiContracts, isReadOnlyContract, operationLabel, portalAdapter, runtimeConfig, surfaceLinks, type ApiContract, type ApiOperation } from '../adapters'
import { areas, functionMap, type FunctionArea } from '../data/functionMap'
import { useModalFocus } from '../hooks/useModalFocus'

type Props = { notify?: (message: string) => void }

const operationOptions: Array<ApiOperation | 'all'> = ['all', 'read', 'preview', 'write', 'destructive']

const authLabels = {
  public: 'Público',
  actor: 'Sessão do ator',
  candidate: 'Candidato',
  internal: 'Interno',
  permissioned: 'RBAC / permissão',
} as const

const requestLabels = { none: 'Sem entrada', query: 'Query string', path: 'Parâmetros de rota', json: 'JSON body' } as const

function operationClass(operation: ApiOperation) {
  return `integration-operation integration-operation--${operation}`
}

function IntegrationDetail({ contract, onClose, onReview, reviewed, notify }: { contract: ApiContract; onClose: () => void; onReview: () => void; reviewed: boolean; notify?: (message: string) => void }) {
  const surface = functionMap.find((item) => item.slug === contract.surface)
  const drawerRef = useModalFocus<HTMLElement>(onClose)
  const copyPath = async () => {
    try {
      if (!navigator.clipboard) throw new Error('clipboard unavailable')
      await navigator.clipboard.writeText(contract.path)
      notify?.('Rota copiada para a área de transferência')
    } catch {
      notify?.('Não foi possível copiar; selecione a rota manualmente')
    }
  }
  return <div className="integration-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <aside ref={drawerRef} className="integration-drawer" role="dialog" aria-modal="true" aria-labelledby="integration-detail-title">
      <button type="button" className="integration-drawer-close" onClick={onClose} aria-label="Fechar detalhe do endpoint"><X size={17} /></button>
      <span className="eyebrow">CONTRATO · {contract.method} · {operationLabel(contract.operation).toUpperCase()}</span>
      <h2 id="integration-detail-title">{surface?.title ?? contract.surface}</h2>
      <div className="integration-path-line"><code>{contract.path}</code><button type="button" onClick={copyPath} aria-label="Copiar rota"><Clipboard size={14} /></button></div>
      <p className="integration-detail-copy">A entrada está mapeada para a superfície <strong>{surface?.title ?? contract.surface}</strong>. O portal continua usando fixtures locais enquanto o contrato não for aprovado em staging.</p>
      <div className="integration-fact-grid">
        <span>Método<strong>{contract.method}</strong></span>
        <span>Autenticação<strong>{authLabels[contract.auth]}</strong></span>
        <span>Permissão<strong>{contract.permission ?? 'Não declarada'}</strong></span>
        <span>Entrada<strong>{requestLabels[contract.request]}</strong></span>
        <span>Resposta<strong>{contract.response === 'json' ? 'JSON' : contract.response === 'empty' ? 'Sem conteúdo' : 'Stream'}</strong></span>
        <span>Escrita<strong>{isReadOnlyContract(contract) ? 'Bloqueada nesta fase' : 'Revisão obrigatória'}</strong></span>
      </div>
      <div className={`integration-safety-note integration-safety-note--${contract.operation}`}>
        {isReadOnlyContract(contract) ? <ShieldCheck size={16} /> : <LockKeyhole size={16} />}
        <span><strong>{isReadOnlyContract(contract) ? 'Leitura elegível para staging' : 'Endpoint bloqueado na fase atual'}</strong><small>{contract.notes ?? 'Sem chamada no frontend; definir schema e teste antes da integração.'}</small></span>
      </div>
      <div className="integration-detail-actions"><button type="button" className="button button--ghost" onClick={onClose}>Fechar</button><button type="button" className="button button--primary" onClick={onReview} aria-pressed={reviewed}>{reviewed ? <Check size={14} /> : <Zap size={14} />} {reviewed ? 'Revisão registrada' : 'Marcar para revisão'} {!reviewed && <ChevronRight size={14} />}</button></div>
    </aside>
  </div>
}

export function IntegrationSurface({ notify }: Props) {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState<FunctionArea | 'Todas'>('Todas')
  const [operation, setOperation] = useState<ApiOperation | 'all'>('all')
  const [selected, setSelected] = useState<ApiContract | null>(null)
  const [showOnlyReads, setShowOnlyReads] = useState(false)
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(() => new Set())

  const readCount = apiContracts.filter(isReadOnlyContract).length
  const previewCount = apiContracts.filter((contract) => contract.operation === 'preview').length
  const writeCount = apiContracts.filter((contract) => contract.operation === 'write' || contract.operation === 'destructive').length
  const directSurfaces = new Set(apiContracts.map((contract) => contract.surface))
  const sharedSurfaces = surfaceLinks.filter((link) => link.status === 'shared' && !directSurfaces.has(link.surface))
  const pendingSurfaces = surfaceLinks.filter((link) => link.status === 'pending' && !directSurfaces.has(link.surface))
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return apiContracts.filter((contract) => {
      const surface = functionMap.find((item) => item.slug === contract.surface)
      const matchesQuery = !normalized || `${contract.method} ${contract.path} ${contract.permission ?? ''} ${surface?.title ?? ''}`.toLowerCase().includes(normalized)
      const matchesArea = area === 'Todas' || contract.area === area
      const matchesOperation = operation === 'all' || contract.operation === operation
      const matchesReads = !showOnlyReads || isReadOnlyContract(contract)
      return matchesQuery && matchesArea && matchesOperation && matchesReads
    })
  }, [area, operation, query, showOnlyReads])

  return <section className="integration-surface" aria-labelledby="integration-title">
    <header className="integration-header">
      <div><span className="eyebrow">SISTEMA · CONTRATO DE INTEGRAÇÃO</span><h1 id="integration-title">Ponte segura para o site principal</h1><p>Inventário navegável do Command Center real, preparado para uma migração gradual sem tocar no bot ou no site oficial.</p></div>
      <div className="integration-status-card"><div className="integration-status-icon"><Network size={21} /></div><span className="eyebrow">ADAPTER ATIVO</span><strong>{portalAdapter.mode.toUpperCase()} LOCAL</strong><small>{runtimeStatusCopy()}</small><span className="integration-status-lock"><LockKeyhole size={12} /> sem chamadas externas</span></div>
    </header>

    <section className="integration-guardrail"><div className="integration-guardrail-icon"><ShieldCheck size={19} /></div><div><strong>Guardrail de migração habilitado</strong><p>{runtimeStatusCopy(true)}</p></div><span className="integration-guardrail-badge"><CircleCheck size={13} /> FAIL-CLOSED</span></section>

    <div className="integration-metrics"><Metric icon={<Code2 size={15} />} label="Endpoints mapeados" value={String(apiContracts.length)} detail="rotas do backend" /><Metric icon={<ShieldCheck size={15} />} label="Leituras elegíveis" value={String(readCount)} detail="GET · staging" tone="good" /><Metric icon={<Zap size={15} />} label="Pré-visualizações" value={String(previewCount)} detail="POST · bloqueadas" tone="warn" /><Metric icon={<LockKeyhole size={15} />} label="Escritas protegidas" value={String(writeCount)} detail="revisão humana" tone="danger" /></div>

    <section className="integration-coverage"><div className="integration-section-heading"><div><span className="eyebrow">COBERTURA FUNCIONAL</span><h2>Contrato por superfície</h2></div><span>{directSurfaces.size} diretas · {sharedSurfaces.length} compostas · {pendingSurfaces.length} aguardando ponte</span></div><div className="integration-coverage-legend"><span><i className="coverage-dot coverage-dot--direct" /> rota direta</span><span><i className="coverage-dot coverage-dot--shared" /> rota compartilhada</span><span><i className="coverage-dot coverage-dot--pending" /> ponte pendente</span></div><div className="integration-coverage-grid">{areas.map((candidate) => { const areaContracts = apiContracts.filter((contract) => contract.area === candidate); const areaSurfaceNames = new Set(areaContracts.map((contract) => contract.surface)); surfaceLinks.filter((link) => link.status === 'shared' && functionMap.find((item) => item.slug === link.surface)?.area === candidate).forEach((link) => areaSurfaceNames.add(link.surface)); const areaPending = surfaceLinks.filter((link) => link.status === 'pending' && functionMap.find((item) => item.slug === link.surface)?.area === candidate).length; return <div key={candidate} className="integration-coverage-item"><div><strong>{candidate}</strong><span>{areaContracts.length} endpoints · {areaSurfaceNames.size} superfícies{areaPending ? ` · ${areaPending} pendente(s)` : ''}</span></div><div className="integration-progress"><i style={{ width: `${Math.min(100, areaContracts.length / Math.max(...areas.map((entry) => apiContracts.filter((contract) => contract.area === entry).length)) * 100)}%` }} /></div></div> })}</div></section>

    <section className="integration-explorer"><div className="integration-section-heading"><div><span className="eyebrow">EXPLORADOR DE ROTAS</span><h2>O que será integrado, quando aprovado</h2></div><span aria-live="polite">{filtered.length} resultado(s) · {reviewedIds.size} revisado(s)</span></div><div className="integration-filters"><label className="integration-search"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar rota, permissão ou módulo" aria-label="Buscar rota, permissão ou módulo" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca"><X size={13} /></button>}</label><label className="integration-select"><Filter size={13} /><select value={area} onChange={(event) => setArea(event.target.value as FunctionArea | 'Todas')} aria-label="Filtrar por domínio"><option value="Todas">Todos os domínios</option>{areas.map((candidate) => <option value={candidate} key={candidate}>{candidate}</option>)}</select></label><label className="integration-select"><GitBranch size={13} /><select value={operation} onChange={(event) => setOperation(event.target.value as ApiOperation | 'all')} aria-label="Filtrar por operação"><option value="all">Todas as operações</option>{operationOptions.slice(1).map((candidate) => <option value={candidate} key={candidate}>{operationLabel(candidate as ApiOperation)}</option>)}</select></label><button type="button" className={`integration-read-toggle ${showOnlyReads ? 'active' : ''}`} aria-pressed={showOnlyReads} onClick={() => setShowOnlyReads((value) => !value)}><ShieldCheck size={13} /> Somente leituras</button></div><div className="integration-table-wrap"><table><caption className="sr-only">Endpoints mapeados do Command Center</caption><thead><tr><th>Método</th><th>Rota</th><th>Superfície</th><th>Permissão</th><th>Operação</th><th aria-label="Abrir detalhe" /></tr></thead><tbody>{filtered.map((contract) => { const surface = functionMap.find((item) => item.slug === contract.surface); const reviewed = reviewedIds.has(contract.id); return <tr key={contract.id} tabIndex={0} role="button" aria-label={`Abrir contrato ${contract.path}`} onClick={() => setSelected(contract)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(contract) } }}><td><code className="integration-method">{contract.method}</code></td><td><code className="integration-route">{contract.path}</code></td><td><strong>{surface?.title ?? contract.surface}</strong><small>{contract.area}</small></td><td><code className="integration-permission">{contract.permission ?? '—'}</code></td><td><span className={operationClass(contract.operation)}>{operationLabel(contract.operation)}</span>{reviewed && <span className="integration-reviewed"><Check size={11} /> Revisado</span>}</td><td><button type="button" className="integration-row-action" aria-label={`Abrir contrato ${contract.path}`} onClick={(event) => { event.stopPropagation(); setSelected(contract) }}><ChevronRight size={14} /></button></td></tr> })}{filtered.length === 0 && <tr><td colSpan={6}><div className="integration-empty"><Database size={21} /><strong>Nenhum endpoint neste recorte</strong><span>Altere os filtros para ampliar a busca.</span><button type="button" className="button button--ghost" onClick={() => { setQuery(''); setArea('Todas'); setOperation('all'); setShowOnlyReads(false) }}>Limpar filtros</button></div></td></tr>}</tbody></table></div><footer className="integration-table-footer"><span>Dados do contrato são estáticos e não representam uma conexão ativa.</span><span><span className="status-dot" /> revisão local</span></footer></section>

    {selected && <IntegrationDetail contract={selected} reviewed={reviewedIds.has(selected.id)} onClose={() => setSelected(null)} onReview={() => { setReviewedIds((current) => new Set(current).add(selected.id)); notify?.('Contrato marcado para revisão humana') }} notify={notify} />}
  </section>
}

function Metric({ icon, label, value, detail, tone }: { icon: ReactNode; label: string; value: string; detail: string; tone?: 'good' | 'warn' | 'danger' }) {
  return <div className={`integration-metric ${tone ? `integration-metric--${tone}` : ''}`}><span>{icon}</span><small>{label}</small><strong>{value}</strong><em>{detail}</em></div>
}

function runtimeStatusCopy(detail = false) {
  if (!detail) return runtimeConfig.mode === 'mock' ? 'MOCK · fixtures locais' : `STAGING · ${runtimeConfig.stagingHost ?? 'host validado'}`
  return runtimeConfig.mode === 'mock' ? `${runtimeConfig.reason} O modo de staging só poderá ser habilitado com URL explicitamente validada e leitura GET.` : runtimeConfig.reason
}

export default IntegrationSurface
