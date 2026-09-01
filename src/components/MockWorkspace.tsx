import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle, ArrowRight, Check, Download, Filter, LoaderCircle, MoreHorizontal, Plus, RotateCcw,
  LockKeyhole, Search, SlidersHorizontal, Table2, X, Zap,
} from 'lucide-react'
import type { FunctionEntry } from '../data/functionMap'
import { useModalFocus } from '../hooks/useModalFocus'

type Props = { item: FunctionEntry; notify?: (message: string) => void }
type VisualState = 'idle' | 'loading' | 'success' | 'error' | 'empty' | 'permission'
type SortMode = 'source' | 'identifier' | 'description' | 'status'

const recordsBySlug: Record<string, Array<[string, string, string, string]>> = {
  dashboard: [['BGR-0142', 'João Silva', 'Em serviço', '38h 12m'], ['BGR-0188', 'Ana Costa', 'Disponível', '31h 04m'], ['BGR-0201', 'Lucas Alves', 'Em treinamento', '24h 48m'], ['BGR-0093', 'Marina Reis', 'Ausente', '18h 20m']],
  readiness: [['FORMAÇÃO ALFA', '8 membros', 'Pronta', '18:00'], ['FORMAÇÃO BRAVO', '6 membros', 'Aguardando', '19:30'], ['RESERVA DELTA', '4 membros', 'Reserva', '20:15']],
  patrols: [['PTR-2405', 'Patrulha Alfa', 'Comandante: Silva', 'Em andamento'], ['PTR-2404', 'Patrulha Bravo', 'Comandante: Costa', 'Aguardando relatório'], ['PTR-2403', 'Patrulha Charlie', 'Comandante: Alves', 'Finalizada']],
  shifts: [['SFT-8841', 'João Silva', 'ACTIVE', '02h 18m'], ['SFT-8838', 'Ana Costa', 'CLOSED', '06h 42m'], ['SFT-8820', 'Lucas Alves', 'REVIEW_REQUIRED', '01h 05m']],
  members: [['BGR-0142', 'João Silva', 'Cabo', 'Operacional'], ['BGR-0188', 'Ana Costa', '3º Sargento', 'Operacional'], ['BGR-0201', 'Lucas Alves', 'Soldado', 'Treinamento'], ['BGR-0093', 'Marina Reis', '1º Sargento', 'Ausente']],
  career: [['BGR-0142', 'João Silva', 'Cabo → 3º Sgt', 'Elegível'], ['BGR-0188', 'Ana Costa', '3º Sgt → 2º Sgt', 'Em revisão'], ['BGR-0201', 'Lucas Alves', 'Soldado → Cabo', 'Pendente']],
  qualifications: [['BGR-0142', 'João Silva', 'Patrulha / Instrutor', '4 de 5'], ['BGR-0188', 'Ana Costa', 'Comando de call', '5 de 5'], ['BGR-0201', 'Lucas Alves', 'Básico operacional', '2 de 5']],
  training: [['TRN-091', 'Procedimento de abordagem', '18 / 24 vagas', 'Aberto'], ['TRN-087', 'Comunicação operacional', '12 / 12 vagas', 'Lotado'], ['TRN-082', 'Primeiros socorros', 'Concluído', 'Finalizado']],
  activity: [['SEMANA 35', 'Meta operacional', '82%', 'Em andamento'], ['SEMANA 34', 'Meta operacional', '104%', 'Concluída'], ['SEMANA 33', 'Meta operacional', '91%', 'Concluída']],
  requests: [['SOL-0192', 'Ausência programada', 'João Silva', 'Pendente'], ['SOL-0187', 'Correção de horas', 'Ana Costa', 'Em análise'], ['SOL-0181', 'Entrada na reserva', 'Lucas Alves', 'Aprovada']],
  'inbox-tickets': [['TCK-441', 'Transferência de unidade', 'Alta', 'Aguardando decisão'], ['TCK-438', 'Denúncia privada', 'Crítica', 'Em revisão'], ['TCK-429', 'Dúvida de recrutamento', 'Normal', 'Aberto']],
  discipline: [['DSP-077', 'Advertência formal', 'BGR-0142', 'Ativa'], ['DSP-071', 'Ocorrência registrada', 'BGR-0201', 'Arquivada'], ['DSP-064', 'Suspensão agendada', 'BGR-0093', 'Programada']],
  'recruits-admin': [['CHQ-2026-00142', 'Marina Oliveira', 'Fase 3 / 5', 'Em análise'], ['CHQ-2026-00138', 'Pedro Lima', 'Entrevista', 'Agendada'], ['CHQ-2026-00131', 'Rafaela Souza', 'Resultado', 'Aprovada']],
  'tags-identity': [['TAG-118', 'João Silva', 'CHOQUE / BGR', 'Aguardando confirmação'], ['TAG-114', 'Ana Costa', 'CHOQUE / BGR', 'Concluída'], ['TAG-109', 'Lucas Alves', 'Divergência de ID', 'Revisão necessária']],
  'special-units': [['UN-07', 'Unidade Tática', '12 / 16 vagas', 'Aberta'], ['UN-03', 'Instrutores', '8 membros', 'Ativa'], ['UN-01', 'Comando', '4 membros', 'Restrita']],
  financial: [['PRJ-021', 'Fundo de equipamento', 'R$ 8.420,00', 'Ativo'], ['PRJ-018', 'Apoio a instrução', 'R$ 3.180,00', 'Em captação'], ['LED-774', 'Contribuição recebida', 'R$ 250,00', 'Confirmada']],
  'analytics-reports': [['25 Mai', 'Horas totais', '1.024h', '+8,2%'], ['20 Mai', 'Membros ativos', '142', '+4,1%'], ['15 Mai', 'Pico simultâneo', '84', '+2,1%']],
  'changes-audit': [['21:47:31', 'BATE_POINT_STARTED', 'João Silva', 'Discord'], ['21:47:30', 'MEMBER_ROLE_SYNCED', 'Sistema', 'Outbox'], ['21:47:28', 'FORM_ACCEPTED', 'Marina Oliveira', 'Portal']],
  'system-status': [['CORE', 'Gateway principal', '38ms', 'ONLINE'], ['WEB', 'Frontend público', '112ms', 'ONLINE'], ['QUEUE', 'Fila de eventos', '2 pendentes', 'DEGRADED']],
  settings: [['Canais', '21 destinos', 'Configurado', 'Atualizado agora'], ['Patentes', '8 níveis', 'Configurado', 'Atualizado ontem'], ['RBAC', '5 perfis', 'Revisão pendente', 'Atualizado há 2d']],
  security: [['RBAC', 'Matriz de acesso', '5 perfis', 'Protegida'], ['Sessões', 'Tokens ativos', '12', 'Normal'], ['Lockdown', 'Modo de emergência', 'Desativado', 'Pronto']],
  maintenance: [['Recrutamento', 'Módulo público', 'Ativo', 'Dependências OK'], ['Treinamentos', 'Cursos e turmas', 'Ativo', 'Dependências OK'], ['Reconciliação', 'Sync Discord', 'Somente leitura', 'Aguardando job']],
  'discord-sync': [['JOB-9021', 'Identidade e cargos', '18 divergências', 'Pendente'], ['JOB-9018', 'Patentes', '0 divergências', 'Concluído'], ['JOB-9014', 'Presença de voz', '312 eventos', 'Concluído']],
}

const tabsBySlug: Record<string, string[]> = {
  dashboard: ['Visão geral', 'Atividade', 'Alertas'], patrols: ['Mapa', 'Fila', 'Histórico'], shifts: ['Sessões ativas', 'Histórico', 'Revisão'], members: ['Diretório', 'Status', 'Histórico'], career: ['Elegibilidade', 'Decisões', 'Hierarquia'], training: ['Catálogo', 'Turmas', 'Instrutores'], requests: ['Pendentes', 'Minhas solicitações', 'Histórico'], 'inbox-tickets': ['Fila', 'Minhas atribuições', 'Histórico'], discipline: ['Resumo', 'Ocorrências', 'Medidas'], 'recruits-admin': ['Candidaturas', 'Entrevistas', 'Análise'], 'tags-identity': ['Fila de tags', 'Identidade', 'Histórico'], 'analytics-reports': ['Relatórios', 'Gráficos', 'Exportações'], 'changes-audit': ['Linha do tempo', 'Outbox', 'Origem'], settings: ['Geral', 'Discord', 'Patrulha', 'Patentes', 'Permissões'], security: ['Acesso', 'Sessões', 'Lockdown'], maintenance: ['Módulos', 'Manutenção', 'Dependências'], 'system-status': ['Mapa', 'Componentes', 'Eventos'], 'discord-sync': ['Jobs', 'Divergências', 'Histórico'], financial: ['Projetos', 'Ledger', 'Transparência'], readiness: ['Disponibilidade', 'Formações', 'Reservas'], qualifications: ['Matriz', 'Membros', 'Regras'], activity: ['Semana atual', 'Histórico', 'Regras'], 'special-units': ['Unidades', 'Candidaturas', 'Membros'], 'live-personnel': ['Agora', 'Histórico', 'Presença'], access: ['Perfis', 'Permissões', 'Sessão'], recruitment: ['Candidaturas', 'Campanhas', 'Perguntas'], application: ['Resumo', 'Timeline'], evaluation: ['Questão atual', 'Revisão'], landing: ['Apresentação'],}

const defaultRecords: Array<[string, string, string, string]> = [['MOCK-001', 'Registro demonstrativo', 'Estado inicial', 'Disponível'], ['MOCK-002', 'Segundo registro', 'Aguardando ação', 'Pendente'], ['MOCK-003', 'Registro arquivado', 'Histórico', 'Concluído']]

export function MockWorkspace({ item, notify }: Props) {
  const [tab, setTab] = useState(0)
  const [visualState, setVisualState] = useState<VisualState>('idle')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [sortMode, setSortMode] = useState<SortMode>('source')
  const [filterOpen, setFilterOpen] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [lastUpdated, setLastUpdated] = useState('agora')
  const [modal, setModal] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const actionTimer = useRef<number | null>(null)
  const tabs = tabsBySlug[item.slug] ?? ['Resumo', 'Detalhes', 'Histórico']
  const sourceRows = recordsBySlug[item.slug] ?? defaultRecords
  const statusOptions = useMemo(() => ['Todos', ...Array.from(new Set(sourceRows.map((row) => row[row.length - 1])))], [sourceRows])
  const tabCopy = ['Todos os registros deste módulo', 'Recorte operacional para acompanhamento', 'Histórico e sinais que exigem atenção'][tab] ?? 'Recorte selecionado'
  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = sourceRows.filter((row) => {
      const matchesQuery = !normalizedQuery || row.join(' ').toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'Todos' || row[row.length - 1] === statusFilter
      return matchesQuery && matchesStatus
    })
    return [...filtered].sort((first, second) => {
      if (sortMode === 'identifier') return first[0].localeCompare(second[0], 'pt-BR')
      if (sortMode === 'description') return first[1].localeCompare(second[1], 'pt-BR')
      if (sortMode === 'status') return first[first.length - 1].localeCompare(second[second.length - 1], 'pt-BR')
      return 0
    })
  }, [sourceRows, query, statusFilter, sortMode])
  const pageSize = 3
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize)
  const columns = columnsFor(item.slug)
  useEffect(() => () => { if (actionTimer.current) window.clearTimeout(actionTimer.current) }, [])
  useEffect(() => { setPage(1) }, [query, statusFilter, sortMode, tab])
  useEffect(() => { if (page > pageCount) setPage(pageCount) }, [page, pageCount])
  const action = (label: string, nextState: VisualState = 'success') => { if (actionTimer.current) window.clearTimeout(actionTimer.current); setVisualState('loading'); actionTimer.current = window.setTimeout(() => { setVisualState(nextState); setLastUpdated('agora'); notify?.(`${label}: simulação concluída`) }, 350) }
  const exportRows = () => {
    const csv = [columns, ...rows].map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(';')).join('\n')
    const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `choque-${item.slug}-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
    notify?.(`${rows.length} registro(s) exportado(s) no mock`)
  }
  const destructiveAction = (label: string) => /revogar|remover|desativar|rejeitar|bloque|lockdown|cancelar|negar|sair/i.test(label)
  const mainAction = item.actions[0] ?? 'Executar ação'
  return <div className="mock-workspace">
    <div className="workspace-tabs" role="tablist" aria-label={`Recortes de ${item.title}`}>{tabs.map((label, index) => <button type="button" key={label} role="tab" aria-selected={tab === index} className={tab === index ? 'active' : ''} onClick={() => { setTab(index); setVisualState('idle') }}>{label}</button>)}</div>
    <div className="workspace-tab-context" role="status"><span className="status-dot status-dot--small" />{tabCopy}<strong>{tabs[tab]}</strong></div>
    <div className="workspace-toolbar"><div className="toolbar-left"><label className="table-search"><Search size={14} /><input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nesta superfície" aria-label="Buscar nesta superfície" />{query && <button type="button" onClick={() => { setQuery(''); searchRef.current?.focus() }} aria-label="Limpar busca"><X size={13} /></button>}</label><button type="button" className={`compact-button ${filterOpen ? 'selected' : ''}`} aria-expanded={filterOpen} onClick={() => { setFilterOpen((value) => !value); setAdjustOpen(false) }}><Filter size={14} /> Filtros{statusFilter !== 'Todos' && <span className="toolbar-count">1</span>}</button><button type="button" className={`compact-button ${adjustOpen ? 'selected' : ''}`} aria-expanded={adjustOpen} onClick={() => { setAdjustOpen((value) => !value); setFilterOpen(false) }}><SlidersHorizontal size={14} /> Ajustar</button></div><div className="toolbar-right"><button type="button" className="compact-button" onClick={() => action('Dados atualizados')}><RotateCcw size={14} /> {visualState === 'loading' ? 'Atualizando' : 'Atualizar'}</button><button type="button" className="compact-button" onClick={exportRows} disabled={rows.length === 0}><Download size={14} /> Exportar</button><button type="button" className="button button--primary compact-primary" onClick={() => setModal(mainAction)}><Plus size={14} /> {mainAction}</button></div></div>
    {(filterOpen || adjustOpen) && <div className="workspace-option-panels">{filterOpen && <section className="workspace-option-panel" aria-label="Filtros da superfície"><div><span className="eyebrow">FILTRO RÁPIDO</span><strong>Estado do registro</strong></div><div className="workspace-option-list">{statusOptions.map((option) => <button type="button" key={option} className={statusFilter === option ? 'selected' : ''} aria-pressed={statusFilter === option} onClick={() => setStatusFilter(option)}>{option}<span>{option === 'Todos' ? sourceRows.length : sourceRows.filter((row) => row[row.length - 1] === option).length}</span></button>)}</div><button type="button" className="workspace-option-clear" disabled={statusFilter === 'Todos'} onClick={() => setStatusFilter('Todos')}>Limpar filtro</button></section>}{adjustOpen && <section className="workspace-option-panel" aria-label="Ordenação da superfície"><div><span className="eyebrow">ORDENAÇÃO</span><strong>Como exibir os registros</strong></div><label className="workspace-sort-select">Ordenar por<select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}><option value="source">Ordem original</option><option value="identifier">Identificador (A–Z)</option><option value="description">Descrição (A–Z)</option><option value="status">Estado (A–Z)</option></select></label></section>}</div>}
    <div className="workspace-action-strip" aria-label="Ações simuladas da capacidade">{item.actions.map((label, index) => <button type="button" key={label} className={index === 0 ? 'workspace-action workspace-action--primary' : 'workspace-action'} onClick={() => setModal(label)}><span>{String(index + 1).padStart(2, '0')}</span>{label}<ArrowRight size={13} /></button>)}</div>
    <div className="workspace-kpis"><Kpi label="Registros" value={visualState === 'empty' ? '0' : `${rows.length}`} trend={`${lastUpdated} · recorte atual`} /><Kpi label="Última sincronização" value={visualState === 'loading' ? '...' : lastUpdated} trend="fixture local" /><Kpi label="Integridade" value={visualState === 'error' ? 'Atenção' : '100%'} trend={visualState === 'error' ? 'revisar' : 'sem divergências'} tone={visualState === 'error' ? 'warn' : 'good'} /><Kpi label="Permissão" value={visualState === 'permission' ? 'Negada' : 'Concedida'} trend="perfil demo" tone={visualState === 'permission' ? 'warn' : 'good'} /></div>
    <div className="workspace-body"><section className="data-surface"><div className="surface-heading"><div><span className="eyebrow">{tabs[tab].toUpperCase()}</span><h3>{item.title}</h3></div><div className="surface-state" aria-live="polite"><span className={`state-dot state-dot--${visualState}`} /> {visualStateLabel(visualState)}</div></div>{visualState === 'loading' && <div className="state-panel"><LoaderCircle className="spin" size={25} /><strong>Atualizando superfície</strong><span>Simulação de carregamento em andamento</span></div>}{visualState === 'empty' && <div className="state-panel"><Table2 size={25} /><strong>Nenhum registro encontrado</strong><span>Altere a busca ou limpe os filtros para continuar.</span><button type="button" className="compact-button" onClick={() => { setQuery(''); setStatusFilter('Todos'); setVisualState('idle'); searchRef.current?.focus() }}>Limpar filtros</button></div>}{visualState === 'error' && <div className="state-panel state-panel--error"><AlertTriangle size={25} /><strong>Não foi possível atualizar</strong><span>Este erro é intencional e serve para validar a recuperação do fluxo.</span><button type="button" className="compact-button" onClick={() => action('Nova tentativa')}>Tentar novamente</button></div>}{visualState === 'permission' && <div className="state-panel state-panel--permission"><LockIcon /><strong>Acesso restrito neste perfil</strong><span>Troque o perfil demonstrativo para visualizar esta capacidade.</span><button type="button" className="compact-button" onClick={() => { setVisualState('idle'); notify?.('Perfil Comando selecionado no mock') }}>Trocar perfil</button></div>}{visualState !== 'loading' && visualState !== 'empty' && visualState !== 'error' && visualState !== 'permission' && <><div className="table-scroll-hint"><ArrowRight size={13} /> Deslize horizontalmente para ver todas as colunas</div><div className="table-wrap"><table><caption className="sr-only">Registros de {item.title}</caption><thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}<th scope="col" aria-label="Ações" /></tr></thead><tbody>{pageRows.map((row) => <tr key={row[0]} className={selected === row[0] ? 'row-selected' : ''} aria-selected={selected === row[0]}>{row.map((cell, index) => <td key={`${row[0]}-${index}`}>{index === 0 ? <button type="button" className="cell-link" onClick={() => { setSelected(row[0]); setModal(`Detalhes de ${row[0]}`) }}>{cell}</button> : index === row.length - 1 ? <span className={`status-badge status-badge--${statusTone(cell)}`}>{cell}</span> : cell}</td>)}<td><button type="button" className="row-action" onClick={() => { setSelected(row[0]); setModal(`Detalhes de ${row[0]}`) }} aria-label={`Abrir detalhes de ${row[0]}`}><MoreHorizontal size={16} /></button></td></tr>)}{rows.length === 0 && <tr><td colSpan={columns.length + 1}><span className="inline-empty">Nenhum resultado para “{query || statusFilter}”.</span></td></tr>}</tbody></table></div><div className="table-footer"><span>Mostrando {rows.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, rows.length)} de {rows.length} registros</span><div><button type="button" className="pager-button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Página anterior">‹</button><span>{page} / {pageCount}</span><button type="button" className="pager-button" disabled={page === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} aria-label="Próxima página">›</button></div></div></>}</section><aside className="activity-surface"><div className="surface-heading"><div><span className="eyebrow">TELEMETRIA LOCAL</span><h3>Atividade recente</h3></div><Zap size={15} className="green-icon" /></div><div className="activity-chart"><span style={{ height: '42%' }} /><span style={{ height: '64%' }} /><span style={{ height: '51%' }} /><span style={{ height: '78%' }} /><span style={{ height: '58%' }} /><span style={{ height: '90%' }} /><span style={{ height: '70%' }} /><span style={{ height: '82%' }} /></div><div className="activity-list"><ActivityItem time="agora" text={`${mainAction} disponível`} tone="good" /><ActivityItem time="há 2 min" text="Fixture local atualizado" /><ActivityItem time="há 5 min" text="Estado de interface validado" /></div><div className="side-actions"><button type="button" className="compact-button" onClick={() => setVisualState('empty')}>Testar vazio</button><button type="button" className="compact-button" onClick={() => setVisualState('error')}>Testar erro</button><button type="button" className="compact-button" onClick={() => setVisualState('permission')}>Testar acesso</button></div></aside></div>
    {modal && <MockDialog title={modal} destructive={destructiveAction(modal)} onClose={() => setModal(null)} onConfirm={() => { setModal(null); action(modal, 'success') }} />}
  </div>
}

function Kpi({ label, value, trend, tone }: { label: string; value: string; trend: string; tone?: 'good' | 'warn' }) { return <div className="workspace-kpi"><span>{label}</span><strong className={tone}>{value}</strong><small>{trend}</small></div> }
function ActivityItem({ time, text, tone }: { time: string; text: string; tone?: 'good' }) { return <div className="activity-item"><span className={tone === 'good' ? 'state-dot state-dot--success' : 'state-dot'} /><div><strong>{text}</strong><small>{time}</small></div></div> }
function LockIcon() { return <LockKeyhole className="lock-mark" size={24} aria-hidden="true" /> }
function MockDialog({ title, destructive, onClose, onConfirm }: { title: string; destructive: boolean; onClose: () => void; onConfirm: () => void }) {
  const dialogRef = useModalFocus<HTMLDivElement>(onClose)
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div ref={dialogRef} className="mock-dialog" role="dialog" aria-modal="true" aria-labelledby="mock-dialog-title" aria-describedby="mock-dialog-description"><button type="button" className="dialog-close" onClick={onClose} aria-label="Fechar diálogo"><X size={16} /></button><span className="dialog-kicker">CONFIRMAÇÃO MOCK</span><h2 id="mock-dialog-title">{title}</h2><p id="mock-dialog-description">{destructive ? 'Esta ação altera um estado sensível no cenário de teste. Nenhuma alteração real será persistida.' : 'Esta ação será executada apenas no ambiente simulado e pode ser repetida com segurança.'}</p><label className="dialog-field">Observação opcional<input placeholder="Ex.: revisão manual concluída" /></label><div className="dialog-actions"><button type="button" className="button button--ghost" onClick={onClose}>Cancelar</button><button type="button" className={`button ${destructive ? 'button--danger' : 'button--primary'}`} onClick={onConfirm}><Check size={14} /> Confirmar simulação</button></div></div></div>
}
function visualStateLabel(state: VisualState) { return { idle: 'Pronto', loading: 'Carregando', success: 'Concluído', error: 'Com erro', empty: 'Sem dados', permission: 'Restrito' }[state] }
function statusTone(value: string) { const normalized = value.toLowerCase(); if (/online|ativo|conclu|aprov|dispon|pronta|normal|proteg|configurado|aberta|confirmada|elegível/.test(normalized)) return 'good'; if (/erro|crít|negad|diverg|degrad|revisão|pendente|aguard|ausente|programada|restrita|lotado/.test(normalized)) return 'warn'; return 'muted' }
function columnsFor(slug: string) { return slug === 'analytics-reports' ? ['Período', 'Indicador', 'Valor', 'Variação'] : slug === 'changes-audit' ? ['Hora', 'Evento', 'Ator', 'Origem'] : ['Identificador', 'Descrição', 'Contexto', 'Estado'] }
