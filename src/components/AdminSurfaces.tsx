import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Cpu,
  Database,
  Download,
  GitBranch,
  Info,
  Layers3,
  Maximize2,
  Minus,
  Network,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react'
import { useModalFocus } from '../hooks/useModalFocus'

/**
 * Admin surfaces deliberately accept a notification callback instead of
 * importing the application shell. This keeps the pages portable and makes
 * the mock-to-real adapter boundary explicit for a later integration.
 */
export type AdminSurfaceProps = {
  notify?: (message: string) => void
}

type PeriodKey = '7d' | '30d' | '90d'
type AnalyticsTab = 'Visão geral' | 'Atividade' | 'Efetivo' | 'Setores' | 'Patentes' | 'Sessões' | 'Administrativo'

type AnalyticsMetric = {
  id: string
  label: string
  value: string
  comparison: string
  direction: 'up' | 'down'
  detail: string
  icon: typeof Activity
}

type ChartPoint = {
  label: string
  value: number
}

type AnalyticsFixture = {
  metrics: AnalyticsMetric[]
  points: ChartPoint[]
  distribution: Array<{ id: string; label: string; value: number; color: string; detail: string }>
  activity: Array<{ time: string; event: string; actor: string; tone: 'good' | 'warn' | 'muted' }>
}

const ANALYTICS_TABS: AnalyticsTab[] = ['Visão geral', 'Atividade', 'Efetivo', 'Setores', 'Patentes', 'Sessões', 'Administrativo']

const periodLabels: Record<PeriodKey, string> = {
  '7d': '7 DIAS',
  '30d': '30 DIAS',
  '90d': '90 DIAS',
}

const analyticsFixtures: Record<PeriodKey, AnalyticsFixture> = {
  '7d': {
    metrics: [
      { id: 'hours', label: 'HORAS TOTAIS', value: '1.638h', comparison: '+5,4% vs período anterior', direction: 'up', detail: 'Tempo de serviço registrado nos últimos sete dias.', icon: Clock3 },
      { id: 'members', label: 'MILITARES ATIVOS', value: '136', comparison: '+2,8% vs período anterior', direction: 'up', detail: 'Membros com presença ativa no recorte selecionado.', icon: Users },
      { id: 'average', label: 'MÉDIA DIÁRIA', value: '234h 00m', comparison: '+3,1% vs período anterior', direction: 'up', detail: 'Média de horas contabilizadas por dia.', icon: BarChart3 },
      { id: 'peak', label: 'PICO SIMULTÂNEO', value: '76', comparison: '-1,3% vs período anterior', direction: 'down', detail: 'Maior número de membros em atividade ao mesmo tempo.', icon: Activity },
    ],
    points: [
      { label: '19 Mai', value: 212 }, { label: '20 Mai', value: 248 }, { label: '21 Mai', value: 198 },
      { label: '22 Mai', value: 274 }, { label: '23 Mai', value: 250 }, { label: '24 Mai', value: 301 }, { label: '25 Mai', value: 276 },
    ],
    distribution: [
      { id: 'praças', label: 'Praças', value: 51, color: '#6fae52', detail: 'Soldados, cabos e membros em formação.' },
      { id: 'terceiro', label: '3º Sargento', value: 31, color: '#9bb85b', detail: 'Graduados responsáveis por equipes operacionais.' },
      { id: 'segundo', label: '2º Sargento', value: 22, color: '#627f78', detail: 'Supervisão de turnos e instrução.' },
      { id: 'primeiro', label: '1º Sargento', value: 18, color: '#557180', detail: 'Coordenação de setores.' },
      { id: 'oficiais', label: 'Oficiais', value: 14, color: '#8b5e5e', detail: 'Quadro de comando demonstrativo.' },
    ],
    activity: [
      { time: '21:47', event: 'BATE_POINT_STARTED', actor: 'João Silva', tone: 'good' },
      { time: '21:42', event: 'MEMBER_ROLE_SYNCED', actor: 'Sistema', tone: 'good' },
      { time: '21:28', event: 'COURSE_COMPLETED', actor: 'Ana Costa', tone: 'muted' },
      { time: '20:58', event: 'SHIFT_REVIEW_REQUIRED', actor: 'Lucas Alves', tone: 'warn' },
    ],
  },
  '30d': {
    metrics: [
      { id: 'hours', label: 'HORAS TOTAIS', value: '6.842h', comparison: '+8,2% vs período anterior', direction: 'up', detail: 'Tempo de serviço consolidado no período de 30 dias.', icon: Clock3 },
      { id: 'members', label: 'MILITARES ATIVOS', value: '142', comparison: '+4,1% vs período anterior', direction: 'up', detail: 'Membros com ao menos uma atividade no período.', icon: Users },
      { id: 'average', label: 'MÉDIA DIÁRIA', value: '228h 04m', comparison: '+11,3% vs período anterior', direction: 'up', detail: 'Média diária de horas válidas, já deduplicadas.', icon: BarChart3 },
      { id: 'peak', label: 'PICO SIMULTÂNEO', value: '84', comparison: '+2,1% vs período anterior', direction: 'up', detail: 'Maior pico simultâneo registrado no intervalo.', icon: Activity },
    ],
    points: [
      { label: '25 Abr', value: 185 }, { label: '30 Abr', value: 228 }, { label: '05 Mai', value: 265 },
      { label: '10 Mai', value: 244 }, { label: '15 Mai', value: 318 }, { label: '20 Mai', value: 292 }, { label: '25 Mai', value: 360 },
    ],
    distribution: [
      { id: 'praças', label: 'Praças', value: 56, color: '#6fae52', detail: 'Soldados, cabos e membros em formação.' },
      { id: 'terceiro', label: '3º Sargento', value: 32, color: '#9bb85b', detail: 'Graduados responsáveis por equipes operacionais.' },
      { id: 'segundo', label: '2º Sargento', value: 24, color: '#627f78', detail: 'Supervisão de turnos e instrução.' },
      { id: 'primeiro', label: '1º Sargento', value: 18, color: '#557180', detail: 'Coordenação de setores.' },
      { id: 'oficiais', label: 'Oficiais', value: 12, color: '#8b5e5e', detail: 'Quadro de comando demonstrativo.' },
    ],
    activity: [
      { time: '21:47:31', event: 'BATE_POINT_STARTED', actor: 'João Silva', tone: 'good' },
      { time: '21:47:30', event: 'MEMBER_ROLE_SYNCED', actor: 'Sistema', tone: 'good' },
      { time: '21:47:28', event: 'FORM_ACCEPTED', actor: 'Marina Oliveira', tone: 'muted' },
      { time: '21:47:25', event: 'SHIFT_REVIEW_REQUIRED', actor: 'Lucas Alves', tone: 'warn' },
    ],
  },
  '90d': {
    metrics: [
      { id: 'hours', label: 'HORAS TOTAIS', value: '20.454h', comparison: '+14,6% vs período anterior', direction: 'up', detail: 'Tempo de serviço consolidado no trimestre demonstrativo.', icon: Clock3 },
      { id: 'members', label: 'MILITARES ATIVOS', value: '156', comparison: '+9,8% vs período anterior', direction: 'up', detail: 'Membros ativos em algum momento do trimestre.', icon: Users },
      { id: 'average', label: 'MÉDIA DIÁRIA', value: '227h 16m', comparison: '+6,5% vs período anterior', direction: 'up', detail: 'Média diária do trimestre, com dias sem evento incluídos.', icon: BarChart3 },
      { id: 'peak', label: 'PICO SIMULTÂNEO', value: '97', comparison: '+15,4% vs período anterior', direction: 'up', detail: 'Maior pico simultâneo em 90 dias.', icon: Activity },
    ],
    points: [
      { label: '27 Fev', value: 130 }, { label: '13 Mar', value: 205 }, { label: '28 Mar', value: 244 },
      { label: '12 Abr', value: 280 }, { label: '27 Abr', value: 265 }, { label: '12 Mai', value: 342 }, { label: '25 Mai', value: 401 },
    ],
    distribution: [
      { id: 'praças', label: 'Praças', value: 62, color: '#6fae52', detail: 'Soldados, cabos e membros em formação.' },
      { id: 'terceiro', label: '3º Sargento', value: 36, color: '#9bb85b', detail: 'Graduados responsáveis por equipes operacionais.' },
      { id: 'segundo', label: '2º Sargento', value: 26, color: '#627f78', detail: 'Supervisão de turnos e instrução.' },
      { id: 'primeiro', label: '1º Sargento', value: 20, color: '#557180', detail: 'Coordenação de setores.' },
      { id: 'oficiais', label: 'Oficiais', value: 12, color: '#8b5e5e', detail: 'Quadro de comando demonstrativo.' },
    ],
    activity: [
      { time: '25 Mai', event: 'BATE_POINT_STARTED', actor: 'João Silva', tone: 'good' },
      { time: '24 Mai', event: 'MEMBER_ROLE_SYNCED', actor: 'Sistema', tone: 'good' },
      { time: '23 Mai', event: 'COURSE_COMPLETED', actor: 'Ana Costa', tone: 'muted' },
      { time: '22 Mai', event: 'SHIFT_REVIEW_REQUIRED', actor: 'Lucas Alves', tone: 'warn' },
    ],
  },
}

const tabDescriptions: Record<AnalyticsTab, string> = {
  'Visão geral': 'Resumo operacional consolidado',
  Atividade: 'Ritmo de eventos e horas registradas',
  Efetivo: 'Presença e composição do efetivo',
  Setores: 'Distribuição por unidade e setor',
  Patentes: 'Hierarquia e evolução de patentes',
  Sessões: 'Sessões de voz e presença',
  Administrativo: 'Solicitações e rotinas administrativas',
}

function announce(notify: AdminSurfaceProps['notify'], message: string) {
  notify?.(message)
}

function formatPercent(value: number, total: number) {
  return `${((value / total) * 100).toFixed(1).replace('.', ',')}%`
}

function getChartGeometry(points: ChartPoint[], width = 760, height = 270) {
  const max = Math.max(...points.map((point) => point.value), 1)
  const min = Math.min(...points.map((point) => point.value), 0)
  const range = Math.max(max - min, 1)
  const left = 38
  const right = 20
  const top = 18
  const bottom = 34
  const chartWidth = width - left - right
  const chartHeight = height - top - bottom
  const coordinates = points.map((point, index) => ({
    ...point,
    x: left + (index / Math.max(points.length - 1, 1)) * chartWidth,
    y: top + (1 - (point.value - min) / range) * chartHeight,
  }))
  const linePath = coordinates.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ')
  const lastCoordinate = coordinates[coordinates.length - 1]
  const areaPath = `${linePath} L ${lastCoordinate?.x.toFixed(2) ?? right} ${height - bottom} L ${left} ${height - bottom} Z`
  return { coordinates, linePath, areaPath, max, min, height, bottom, left }
}

function AdminDialog({ title, kicker, children, onClose }: { title: string; kicker: string; children: ReactNode; onClose: () => void }) {
  const dialogRef = useModalFocus<HTMLElement>(onClose)

  return <div className="admin-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose() }}>
    <section ref={dialogRef} className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
      <button type="button" className="admin-dialog-close" onClick={onClose} aria-label="Fechar painel de detalhes"><X size={16} /></button>
      <span className="eyebrow admin-dialog-kicker">{kicker}</span>
      <h2 id="admin-dialog-title">{title}</h2>
      {children}
    </section>
  </div>
}

function Trend({ metric }: { metric: AnalyticsMetric }) {
  return <span className={`analytics-trend analytics-trend--${metric.direction}`}><ArrowUpRight size={12} />{metric.comparison}</span>
}

function AnalyticsChart({ points, onSelect, selectedIndex, onHover }: { points: ChartPoint[]; onSelect: (point: ChartPoint, index: number) => void; selectedIndex: number | null; onHover: (index: number | null) => void }) {
  const geometry = getChartGeometry(points)
  const gridRows = [0, 1, 2, 3, 4]
  return <div className="analytics-chart-wrap">
    <svg className="analytics-area-chart" viewBox="0 0 760 270" role="img" aria-label="Gráfico de horas totais por data">
      <defs>
        <linearGradient id="analytics-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#79c957" stopOpacity=".28" />
          <stop offset="100%" stopColor="#79c957" stopOpacity="0" />
        </linearGradient>
      </defs>
      {gridRows.map((row) => {
        const y = 18 + (row / 4) * (geometry.height - geometry.bottom - 18)
        return <g key={row}><line className="chart-grid-line" x1={geometry.left} x2="740" y1={y} y2={y} /><text className="chart-axis-label" x="0" y={y + 4}>{Math.round(geometry.max - (row / 4) * (geometry.max - geometry.min))}</text></g>
      })}
      <path className="analytics-area-fill" d={geometry.areaPath} />
      <path className="analytics-line" d={geometry.linePath} />
      {geometry.coordinates.map((point, index) => <g key={point.label} className={`chart-point ${selectedIndex === index ? 'chart-point--selected' : ''}`} role="button" tabIndex={0} aria-label={`${point.label}: ${point.value} horas`} onMouseEnter={() => onHover(index)} onMouseLeave={() => onHover(null)} onClick={() => onSelect(point, index)} onKeyDown={(event: KeyboardEvent<SVGGElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(point, index) } }}>
        <circle className="chart-point-hit" cx={point.x} cy={point.y} r="15" />
        <circle className="chart-point-dot" cx={point.x} cy={point.y} r={selectedIndex === index ? 5 : 3.5} />
        <text className="chart-x-label" x={point.x} y="258" textAnchor="middle">{point.label}</text>
      </g>)}
    </svg>
  </div>
}

function DonutChart({ distribution, total, selected, onSelect }: { distribution: AnalyticsFixture['distribution']; total: number; selected: string | null; onSelect: (item: AnalyticsFixture['distribution'][number]) => void }) {
  const radius = 70
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return <div className="donut-chart-wrap">
    <svg className="analytics-donut" viewBox="0 0 200 200" role="img" aria-label="Distribuição simulada por patente">
      <circle className="donut-track" cx="100" cy="100" r={radius} />
      {distribution.map((item) => {
        const length = (item.value / total) * circumference
        const segment = <circle key={item.id} className={`donut-segment ${selected === item.id ? 'donut-segment--selected' : ''}`} cx="100" cy="100" r={radius} fill="none" stroke={item.color} strokeWidth={selected === item.id ? 17 : 14} strokeDasharray={`${Math.max(length - 2, 0)} ${circumference}`} strokeDashoffset={-offset} transform="rotate(-90 100 100)" role="button" tabIndex={0} aria-label={`${item.label}: ${item.value}`} onClick={() => onSelect(item)} onKeyDown={(event: KeyboardEvent<SVGCircleElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(item) } }} />
        offset += length
        return segment
      })}
      <text className="donut-total" x="100" y="95" textAnchor="middle">{total}</text>
      <text className="donut-caption" x="100" y="114" textAnchor="middle">TOTAL</text>
    </svg>
    <div className="donut-legend">{distribution.map((item) => <button key={item.id} className={`donut-legend-row ${selected === item.id ? 'selected' : ''}`} onClick={() => onSelect(item)}><span className="donut-legend-swatch" style={{ backgroundColor: item.color }} /><span className="donut-legend-copy"><strong>{item.label}</strong><small>{item.value} <em>({formatPercent(item.value, total)})</em></small></span><ChevronRight size={13} /></button>)}</div>
  </div>
}

export function AdminOverview({ notify, variant = 'overview' }: AdminSurfaceProps & { variant?: 'overview' | 'analytics' }) {
  const isAnalytics = variant === 'analytics'
  const [period, setPeriod] = useState<PeriodKey>('30d')
  const [compare, setCompare] = useState(false)
  const [activeTab, setActiveTab] = useState<AnalyticsTab>(isAnalytics ? 'Atividade' : 'Visão geral')
  const [selectedMetric, setSelectedMetric] = useState<AnalyticsMetric | null>(null)
  const [selectedRank, setSelectedRank] = useState<AnalyticsFixture['distribution'][number] | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<ChartPoint | null>(null)
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null)
  const [selectedEvent, setSelectedEvent] = useState<AnalyticsFixture['activity'][number] | null>(null)
  const [chartExpanded, setChartExpanded] = useState(false)
  const [distributionRefreshing, setDistributionRefreshing] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const fixture = analyticsFixtures[period]
  const totalRanks = fixture.distribution.reduce((sum, item) => sum + item.value, 0)
  const activeDescription = tabDescriptions[activeTab]

  const metrics = useMemo(() => {
    if (activeTab === 'Visão geral') return fixture.metrics
    const scaleByTab: Record<AnalyticsTab, number> = {
      'Visão geral': 1,
      Atividade: 1.04,
      Efetivo: 0.98,
      Setores: 0.94,
      Patentes: 0.91,
      Sessões: 1.07,
      Administrativo: 0.88,
    }
    const scale = scaleByTab[activeTab]
    return fixture.metrics.map((metric, index) => {
      if (index === 0 && activeTab === 'Atividade') return { ...metric, value: `${Math.round(Number(metric.value.replace(/\D/g, '')) * scale)}h` }
      if (index === 1 && activeTab === 'Efetivo') return { ...metric, value: `${Math.round(Number(metric.value) * scale)}` }
      return { ...metric, comparison: `${metric.comparison.split(' vs')[0]} · ${activeTab.toLowerCase()}` }
    })
  }, [activeTab, fixture])

  const handleRefresh = () => {
    setRefreshing(true)
    announce(notify, 'Analytics: atualizando fixtures locais')
    window.setTimeout(() => {
      setRefreshing(false)
      announce(notify, 'Analytics: dados atualizados no mock')
    }, 420)
  }

  const handleExport = () => {
    const header = 'indicador,valor,comparacao\n'
    const csv = header + metrics.map((metric) => `${metric.label},${metric.value},${metric.comparison}`).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `choque-analytics-${period}.csv`
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    announce(notify, 'Exportação CSV preparada com dados simulados')
  }

  const handleMetricSelect = (metric: AnalyticsMetric) => {
    setSelectedMetric(metric)
    setSelectedRank(null)
    setSelectedPoint(null)
    setSelectedEvent(null)
    setChartExpanded(false)
    setHelpOpen(false)
    announce(notify, `${metric.label}: drill-down aberto`)
  }

  const handleRankSelect = (rank: AnalyticsFixture['distribution'][number]) => {
    setSelectedRank(rank)
    setSelectedMetric(null)
    setSelectedPoint(null)
    setSelectedEvent(null)
    setChartExpanded(false)
    setHelpOpen(false)
    announce(notify, `${rank.label}: distribuição detalhada aberta`)
  }

  const refreshDistribution = () => {
    setDistributionRefreshing(true)
    announce(notify, 'Distribuição: atualizando fixtures locais')
    window.setTimeout(() => {
      setDistributionRefreshing(false)
      announce(notify, 'Distribuição: dados atualizados no mock')
    }, 360)
  }

  const closeDetails = () => {
    setSelectedMetric(null)
    setSelectedRank(null)
    setSelectedPoint(null)
  }

  useEffect(() => {
    setSelectedEvent(null)
    setChartExpanded(false)
    setHelpOpen(false)
  }, [period, activeTab])

  const visibleTabs = isAnalytics ? ANALYTICS_TABS.filter((tab) => tab !== 'Visão geral') : ANALYTICS_TABS
  return <section className={`admin-surface admin-overview ${isAnalytics ? 'admin-overview--analytics' : 'admin-overview--overview'}`} data-variant={variant} aria-labelledby="analytics-title">
    <header className="admin-page-header">
      <div className="admin-heading-block"><span className="eyebrow">{isAnalytics ? 'INTELIGÊNCIA · RELATÓRIOS' : 'ADMINISTRAÇÃO · TELEMETRIA'}</span><h1 id="analytics-title">{isAnalytics ? 'Analytics e relatórios' : 'Visão geral'}</h1><p>{isAnalytics ? `${activeDescription} com recortes exportáveis e rastreáveis.` : activeDescription} <span className="admin-mock-label">FIXTURES LOCAIS</span></p></div>
      <div className="admin-header-controls">
        <label className="admin-period-select"><span className="sr-only">Período de análise</span><select value={period} onChange={(event) => { const next = event.target.value as PeriodKey; setPeriod(next); closeDetails(); announce(notify, `Período alterado para ${periodLabels[next]}`) }}>{Object.entries(periodLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select><ChevronDown size={14} /></label>
        <button className={`admin-control-button ${compare ? 'selected' : ''}`} aria-pressed={compare} onClick={() => { setCompare((value) => !value); announce(notify, compare ? 'Comparação desativada' : 'Comparação com período anterior ativada') }}><GitBranch size={14} /> COMPARAR</button>
        <button className="admin-control-button" onClick={handleRefresh} disabled={refreshing}><RefreshCw className={refreshing ? 'spin' : ''} size={14} /> {refreshing ? 'ATUALIZANDO' : 'ATUALIZAR'}</button>
        <button className="admin-control-button" onClick={handleExport}><Download size={14} /> EXPORTAR</button>
      </div>
    </header>
    <nav className="admin-tabs" role="tablist" aria-label={isAnalytics ? 'Recortes de relatórios' : 'Dimensões de analytics'}>{visibleTabs.map((tab) => <button key={tab} role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'active' : ''} onClick={() => { setActiveTab(tab); closeDetails(); announce(notify, `${tab}: dimensão selecionada`) }}>{tab}</button>)}</nav>
    <div className="analytics-context-line"><span><span className="status-dot" /> Dados demonstrativos · {periodLabels[period]}</span>{compare && <span className="analytics-compare-note"><GitBranch size={12} /> período anterior incluído</span>}<button type="button" className="analytics-help" onClick={() => setHelpOpen(true)} aria-label="Sobre os dados simulados"><CircleHelp size={14} /></button></div>
    <div className="analytics-stat-grid">{metrics.map((metric) => { const Icon = metric.icon; return <button key={metric.id} className="analytics-stat-card" onClick={() => handleMetricSelect(metric)} aria-label={`Abrir detalhes de ${metric.label}`}><div className="analytics-stat-top"><span className="analytics-stat-icon"><Icon size={16} /></span><ArrowUpRight className="analytics-drill-icon" size={14} /></div><span className="analytics-stat-label">{metric.label}</span><strong>{metric.value}</strong><Trend metric={metric} /></button> })}</div>
    <div className="analytics-main-grid">
      <article className="analytics-panel analytics-chart-panel"><div className="analytics-panel-heading"><div><span className="eyebrow">SÉRIE TEMPORAL</span><h2>Horas totais</h2></div><div className="analytics-panel-actions"><span className="chart-legend"><i /> período atual</span>{compare && <span className="chart-legend chart-legend--muted"><i /> anterior</span>}<button className="admin-icon-control" onClick={() => setChartExpanded(true)} aria-label="Ampliar gráfico"><Maximize2 size={14} /></button></div></div><div className="analytics-chart-meta"><span>{fixture.points[0].label} — {fixture.points[fixture.points.length - 1]?.label}</span><strong>{fixture.metrics[0].value}</strong></div><AnalyticsChart points={fixture.points} selectedIndex={selectedPointIndex} onHover={(index) => setSelectedPointIndex(index)} onSelect={(point, index) => { setSelectedPoint(point); setSelectedPointIndex(index); setSelectedMetric(null); setSelectedRank(null); announce(notify, `${point.label}: ${point.value} horas no mock`) }} />{selectedPoint && <div className="chart-inline-detail"><span className="status-dot" /><strong>{selectedPoint.label}</strong><span>{selectedPoint.value} horas registradas</span><button onClick={() => { setSelectedPoint(null); setSelectedPointIndex(null) }} aria-label="Fechar detalhe do ponto"><X size={13} /></button></div>}</article>
      <article className="analytics-panel analytics-donut-panel"><div className="analytics-panel-heading"><div><span className="eyebrow">COMPOSIÇÃO</span><h2>Distribuição por patente</h2></div><button className="admin-icon-control" onClick={refreshDistribution} disabled={distributionRefreshing} aria-label="Atualizar distribuição"><RotateCcw className={distributionRefreshing ? 'spin' : ''} size={14} /></button></div><DonutChart distribution={fixture.distribution} total={totalRanks} selected={selectedRank?.id ?? null} onSelect={handleRankSelect} /></article>
    </div>
    <div className="analytics-lower-grid">
      <article className="analytics-panel analytics-activity-panel"><div className="analytics-panel-heading"><div><span className="eyebrow">EVENT STREAM</span><h2>Atividade recente</h2></div><span className="admin-live-indicator"><i /> AO VIVO</span></div><div className="analytics-event-list">{fixture.activity.map((event) => <button type="button" key={`${event.time}-${event.event}`} className="analytics-event-row" onClick={() => { setSelectedEvent(event); closeDetails(); announce(notify, `${event.event}: detalhe aberto`) }}><span className={`event-tone event-tone--${event.tone}`} /><time>{event.time}</time><code>{event.event}</code><span>{event.actor}</span><ChevronRight size={13} /></button>)}</div></article>
      <article className="analytics-panel analytics-insight-panel"><div className="analytics-panel-heading"><div><span className="eyebrow">LEITURA OPERACIONAL</span><h2>Próximos recortes</h2></div><SlidersHorizontal size={15} className="analytics-muted-icon" /></div><div className="analytics-insight-list"><button type="button" onClick={() => { setActiveTab('Efetivo'); announce(notify, 'Recorte de efetivo aberto') }}><Users size={16} /><span><strong>Efetivo por presença</strong><small>Identifique turnos com menor cobertura.</small></span><ArrowUpRight size={14} /></button><button type="button" onClick={() => { setActiveTab('Sessões'); announce(notify, 'Recorte de sessões aberto') }}><Wifi size={16} /><span><strong>Sessões e disponibilidade</strong><small>Compare atividade de voz por setor.</small></span><ArrowUpRight size={14} /></button><button type="button" onClick={() => { setActiveTab('Administrativo'); announce(notify, 'Recorte administrativo aberto') }}><Layers3 size={16} /><span><strong>Fila administrativa</strong><small>Revise solicitações que aguardam decisão.</small></span><ArrowUpRight size={14} /></button></div><button type="button" className="button button--ghost analytics-complete-button" onClick={() => { setActiveTab('Atividade'); announce(notify, 'Analytics completo aberto no mock') }}>VER ANALYTICS COMPLETO <ArrowUpRight size={14} /></button></article>
    </div>
    {(selectedMetric || selectedRank || selectedEvent || chartExpanded || helpOpen) && <AdminDialog title={selectedMetric?.label ?? selectedRank?.label ?? selectedEvent?.event ?? (chartExpanded ? 'Horas totais' : 'Sobre os dados')} kicker={chartExpanded ? 'SÉRIE TEMPORAL · MOCK' : 'DRILL-DOWN · MOCK'} onClose={() => { closeDetails(); setSelectedEvent(null); setChartExpanded(false); setHelpOpen(false) }}>{selectedMetric && <><p className="admin-dialog-value">{selectedMetric.value}</p><p className="admin-dialog-copy">{selectedMetric.detail}</p><div className="admin-dialog-facts"><span>Período<strong>{periodLabels[period]}</strong></span><span>Variação<strong className="good">{selectedMetric.comparison.split(' vs')[0]}</strong></span><span>Origem<strong>Fixture local</strong></span></div></>}{selectedRank && <><p className="admin-dialog-value">{selectedRank.value} <small>membros</small></p><p className="admin-dialog-copy">{selectedRank.detail}</p><div className="admin-dialog-facts"><span>Participação<strong>{formatPercent(selectedRank.value, totalRanks)}</strong></span><span>Período<strong>{periodLabels[period]}</strong></span><span>Fonte<strong>Mapa de efetivo mock</strong></span></div></>}{selectedEvent && <><p className="admin-dialog-value admin-dialog-value--event">{selectedEvent.time}</p><p className="admin-dialog-copy">O evento <strong>{selectedEvent.event}</strong> foi registrado por <strong>{selectedEvent.actor}</strong> no fixture local.</p><div className="admin-dialog-facts"><span>Origem<strong>{selectedEvent.actor}</strong></span><span>Tom<strong>{selectedEvent.tone === 'warn' ? 'Atenção' : selectedEvent.tone === 'good' ? 'Sucesso' : 'Informativo'}</strong></span><span>Correlação<strong>local_{selectedEvent.time.replace(/:/g, '')}</strong></span></div></>}{chartExpanded && <><p className="admin-dialog-copy">Visualização ampliada do recorte de horas totais. Selecione um ponto para inspecionar o valor.</p><AnalyticsChart points={fixture.points} selectedIndex={selectedPointIndex} onHover={setSelectedPointIndex} onSelect={(point, index) => { setSelectedPoint(point); setSelectedPointIndex(index) }} /></>}{helpOpen && <><p className="admin-dialog-copy">As métricas desta superfície são fixtures locais para validar hierarquia, filtros e estados. Nenhum indicador consulta o banco ou o bot em produção.</p><div className="admin-dialog-facts"><span>Fonte<strong>Fixture local</strong></span><span>Atualização<strong>Somente manual</strong></span><span>Integração<strong>Desabilitada</strong></span></div></>}</AdminDialog>}
  </section>
}

type SystemNode = {
  id: string
  label: string
  sublabel: string
  description: string
  x: number
  y: number
  radius?: number
  kind: 'core' | 'service' | 'infra' | 'external'
  status: 'online' | 'degraded' | 'standby'
  icon: typeof Activity
}

const systemNodes: SystemNode[] = [
  { id: 'core', label: 'CORE', sublabel: 'SYSTEM', description: 'Orquestrador demonstrativo das capacidades CHOQUE.', x: 380, y: 260, radius: 58, kind: 'core', status: 'online', icon: Cpu },
  { id: 'discord', label: 'DISCORD', sublabel: 'GATEWAY', description: 'Entrada de eventos e identidade da comunidade.', x: 125, y: 112, kind: 'external', status: 'online', icon: Wifi },
  { id: 'web', label: 'WEB', sublabel: 'FRONTEND', description: 'Superfície pública e central de operações.', x: 380, y: 76, kind: 'external', status: 'online', icon: Layers3 },
  { id: 'api', label: 'API', sublabel: 'SERVER', description: 'Contrato simulado para consultas e comandos.', x: 635, y: 112, kind: 'service', status: 'online', icon: Server },
  { id: 'queue', label: 'QUEUE', sublabel: 'SYSTEM', description: 'Fila local para eventos assíncronos.', x: 120, y: 370, kind: 'infra', status: 'degraded', icon: GitBranch },
  { id: 'cache', label: 'CACHE', sublabel: 'REDIS', description: 'Cache efêmero de fixtures e sessões.', x: 260, y: 458, kind: 'infra', status: 'online', icon: Zap },
  { id: 'database', label: 'DATABASE', sublabel: 'POSTGRES', description: 'Persistência futura; nesta tela é apenas mock.', x: 500, y: 458, kind: 'infra', status: 'standby', icon: Database },
  { id: 'batpoint', label: 'BATE-PONTO', sublabel: 'SERVICE', description: 'Controle de jornadas e presenças.', x: 635, y: 370, kind: 'service', status: 'online', icon: Clock3 },
  { id: 'cadastro', label: 'CADASTRO', sublabel: 'SERVICE', description: 'Identidade, recrutamento e efetivo.', x: 615, y: 225, kind: 'service', status: 'online', icon: Users },
  { id: 'cursos', label: 'CURSOS', sublabel: 'SERVICE', description: 'Catálogo, turmas e qualificações.', x: 145, y: 240, kind: 'service', status: 'online', icon: ShieldCheck },
  { id: 'admin', label: 'ADM', sublabel: 'SERVICE', description: 'Solicitações, auditoria e governança.', x: 610, y: 505, kind: 'service', status: 'online', icon: SlidersHorizontal },
  { id: 'transferencias', label: 'TRANSFERÊNCIAS', sublabel: 'SERVICE', description: 'Fluxos de movimentação entre unidades.', x: 145, y: 520, kind: 'service', status: 'standby', icon: ArrowDownToLine },
]

const systemEdges: Array<[string, string]> = [
  ['core', 'discord'], ['core', 'web'], ['core', 'api'], ['core', 'queue'], ['core', 'cache'], ['core', 'database'],
  ['core', 'batpoint'], ['core', 'cadastro'], ['core', 'cursos'], ['core', 'admin'], ['core', 'transferencias'],
  ['api', 'database'], ['api', 'cache'], ['queue', 'batpoint'], ['queue', 'cadastro'], ['web', 'api'],
]

const systemEvents = [
  { time: '21:47:31', event: 'BATE_POINT_STARTED', detail: 'João Silva · gateway', tone: 'good' as const },
  { time: '21:47:30', event: 'MEMBER_ROLE_SYNCED', detail: 'Sistema · outbox', tone: 'good' as const },
  { time: '21:47:28', event: 'FORM_ACCEPTED', detail: 'Marina Oliveira · portal', tone: 'good' as const },
  { time: '21:47:27', event: 'NICKNAME_UPDATED', detail: 'Ana Costa · identidade', tone: 'muted' as const },
  { time: '21:47:25', event: 'COURSE_COMPLETED', detail: 'Lucas Alves · cursos', tone: 'good' as const },
  { time: '21:47:22', event: 'TRANSFER_APPROVED', detail: 'Comando · administrativo', tone: 'warn' as const },
  { time: '21:47:18', event: 'QUEUE_RETRY_SCHEDULED', detail: 'Fila · 2 tentativas', tone: 'warn' as const },
  { time: '21:47:10', event: 'SESSION_CLOSED', detail: 'BGR-0188 · bate-ponto', tone: 'muted' as const },
]

const systemMetrics = [
  { id: 'status', label: 'STATUS DO SISTEMA', value: 'ONLINE', detail: 'Todos os serviços essenciais respondendo.', icon: ShieldCheck, tone: 'good' },
  { id: 'events', label: 'EVENTOS / MIN', value: '312', detail: 'Eventos processados no último minuto.', icon: Activity, tone: 'good' },
  { id: 'latency', label: 'LATÊNCIA MÉDIA', value: '38ms', detail: 'Tempo médio de resposta dos nós ativos.', icon: Zap, tone: 'good' },
  { id: 'errors', label: 'ERROS / MIN', value: '2', detail: 'Eventos em retry aguardando reconciliação.', icon: AlertTriangle, tone: 'warn' },
  { id: 'uptime', label: 'UPTIME', value: '15d 7h 32m', detail: 'Janela contínua do cenário demonstrativo.', icon: Clock3, tone: 'muted' },
]

function nodeStatusLabel(status: SystemNode['status']) {
  return status === 'online' ? 'ONLINE' : status === 'degraded' ? 'DEGRADED' : 'STANDBY'
}

function SystemNodeGlyph({ node, selected, onSelect }: { node: SystemNode; selected: boolean; onSelect: (node: SystemNode) => void }) {
  const radius = node.radius ?? 39
  const Icon = node.icon
  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(node)
    }
  }
  return <g className={`system-node system-node--${node.kind} ${selected ? 'system-node--selected' : ''}`} role="button" tabIndex={0} aria-label={`${node.label} ${node.sublabel}, status ${nodeStatusLabel(node.status)}`} onClick={() => onSelect(node)} onKeyDown={handleKeyDown}>
    {selected && <circle className="system-node-ring" cx={node.x} cy={node.y} r={radius + 11} />}
    <circle className="system-node-shadow" cx={node.x} cy={node.y} r={radius + 5} />
    <circle className="system-node-circle" cx={node.x} cy={node.y} r={radius} />
    <foreignObject x={node.x - 12} y={node.y - radius + 12} width="24" height="24" aria-hidden="true"><div className="system-node-icon"><Icon size={15} /></div></foreignObject>
    <text className="system-node-label" x={node.x} y={node.y + 7} textAnchor="middle">{node.label}</text>
    <text className="system-node-sublabel" x={node.x} y={node.y + 22} textAnchor="middle">{node.sublabel}</text>
    <circle className={`system-node-status system-node-status--${node.status}`} cx={node.x + radius - 7} cy={node.y - radius + 9} r="4" />
  </g>
}

export function SystemMap({ notify }: AdminSurfaceProps) {
  const [autoRotate, setAutoRotate] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [selectedNode, setSelectedNode] = useState<SystemNode | null>(null)
  const [drillDown, setDrillDown] = useState(false)
  const [eventFilter, setEventFilter] = useState<'all' | 'good' | 'warn'>('all')
  const [showAllEvents, setShowAllEvents] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<(typeof systemEvents)[number] | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [selectedMetric, setSelectedMetric] = useState<(typeof systemMetrics)[number] | null>(null)

  useEffect(() => {
    if (!autoRotate) return undefined
    const timer = window.setInterval(() => setRotation((value) => (value + 1) % 360), 500)
    return () => window.clearInterval(timer)
  }, [autoRotate])

  const visibleEvents = useMemo(() => systemEvents.filter((event) => eventFilter === 'all' || event.tone === eventFilter).slice(0, showAllEvents ? systemEvents.length : 6), [eventFilter, showAllEvents])
  const selectNode = (node: SystemNode) => {
    setSelectedNode(node)
    setDrillDown(false)
    announce(notify, `${node.label} ${node.sublabel}: nó selecionado`)
  }
  const resetMap = () => {
    setZoom(1)
    setRotation(0)
    setSelectedNode(null)
    setDrillDown(false)
    announce(notify, 'Mapa do sistema restaurado')
  }
  const changeZoom = (delta: number) => {
    setZoom((value) => Math.min(1.35, Math.max(.72, Number((value + delta).toFixed(2)))))
  }
  const refreshMap = () => {
    setRefreshing(true)
    announce(notify, 'System Map: sincronizando estado mock')
    window.setTimeout(() => {
      setRefreshing(false)
      announce(notify, 'System Map: estado atualizado no mock')
    }, 420)
  }
  const openEvent = (event: (typeof systemEvents)[number]) => {
    setSelectedEvent(event)
    announce(notify, `${event.event}: detalhe aberto`)
  }

  return <section className="admin-surface system-map-page" aria-labelledby="system-map-title">
    <header className="admin-page-header system-map-header"><div className="admin-heading-block"><span className="eyebrow">ADMINISTRAÇÃO · TOPOLOGIA</span><h1 id="system-map-title">System Map</h1><p>Arquitetura de serviços e telemetria em tempo real <span className="admin-mock-label">SIMULAÇÃO TOTAL</span></p></div><div className="admin-header-controls"><button className={`admin-control-button ${autoRotate ? 'selected' : ''}`} aria-pressed={autoRotate} onClick={() => { setAutoRotate((value) => !value); announce(notify, autoRotate ? 'Auto rotate desativado' : 'Auto rotate ativado') }}>{autoRotate ? <Pause size={14} /> : <Play size={14} />} AUTO ROTATE <span className="control-state">{autoRotate ? 'ON' : 'OFF'}</span></button><button className="admin-control-button" onClick={() => { if (selectedNode) { setDrillDown(true); announce(notify, `${selectedNode.label}: drill-down aberto`) } else announce(notify, 'Selecione um nó para abrir o drill-down') }} disabled={!selectedNode}><Maximize2 size={14} /> DRILL DOWN</button><button className="admin-control-button" onClick={refreshMap} disabled={refreshing}><RefreshCw className={refreshing ? 'spin' : ''} size={14} /> {refreshing ? 'ATUALIZANDO' : 'ATUALIZAR'}</button></div></header>
    <div className="system-map-layout">
      <aside className="system-metrics-column" aria-label="Métricas do sistema">{systemMetrics.map((metric) => { const Icon = metric.icon; return <button key={metric.id} className={`system-metric-card system-metric-card--${metric.tone}`} onClick={() => { setSelectedMetric(metric); announce(notify, `${metric.label}: ${metric.value} · ${metric.detail}`) }}><div className="system-metric-top"><span>{metric.label}</span><Icon size={14} /></div><strong>{metric.value}</strong><small>{metric.detail}</small></button> })}<div className="system-legend"><span className="eyebrow">LEGENDA</span><span><i className="legend-dot legend-dot--online" /> online</span><span><i className="legend-dot legend-dot--degraded" /> atenção</span><span><i className="legend-dot legend-dot--standby" /> standby</span></div></aside>
      <article className="system-graph-panel"><div className="system-graph-heading"><div><span className="eyebrow">TOPOLOGIA MOCK</span><h2>Mapa de serviços</h2></div><div className="system-zoom-controls"><button onClick={() => changeZoom(-.08)} aria-label="Reduzir zoom" disabled={zoom <= .72}><Minus size={14} /></button><span>{Math.round(zoom * 100)}%</span><button onClick={() => changeZoom(.08)} aria-label="Aumentar zoom" disabled={zoom >= 1.35}><Plus size={14} /></button><button onClick={resetMap} aria-label="Redefinir mapa"><RotateCcw size={14} /></button></div></div><div className="system-graph-canvas"><svg viewBox="0 0 760 560" role="img" aria-labelledby="system-graph-title system-graph-description"><title id="system-graph-title">Grafo de serviços CHOQUE</title><desc id="system-graph-description">O núcleo conecta gateway, frontend, API, infraestrutura e serviços administrativos.</desc><defs><pattern id="system-grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M 38 0 L 0 0 0 38" className="system-grid-line" fill="none" /></pattern><radialGradient id="core-glow"><stop offset="0" stopColor="#79c957" stopOpacity=".25" /><stop offset="1" stopColor="#79c957" stopOpacity="0" /></radialGradient></defs><rect className="system-grid" x="0" y="0" width="760" height="560" fill="url(#system-grid)" /><g transform={`translate(380 280) scale(${zoom}) rotate(${rotation}) translate(-380 -280)`}>{systemEdges.map(([fromId, toId], index) => { const from = systemNodes.find((node) => node.id === fromId)!; const to = systemNodes.find((node) => node.id === toId)!; const active = selectedNode?.id === from.id || selectedNode?.id === to.id; return <g key={`${fromId}-${toId}`} className={`system-edge ${active ? 'system-edge--active' : ''}`}><line x1={from.x} y1={from.y} x2={to.x} y2={to.y} /><circle cx={(from.x + to.x) / 2} cy={(from.y + to.y) / 2} r={index % 3 === 0 ? 2.5 : 1.7} /></g> })}<circle className="core-halo" cx="380" cy="260" r="108" fill="url(#core-glow)" />{systemNodes.map((node) => <SystemNodeGlyph key={node.id} node={node} selected={selectedNode?.id === node.id} onSelect={selectNode} />)}</g></svg></div>{selectedNode && <div className={`system-node-detail ${drillDown ? 'system-node-detail--expanded' : ''}`}><div className="system-node-detail-icon"><selectedNode.icon size={17} /></div><div><span className="eyebrow">NÓ SELECIONADO · {nodeStatusLabel(selectedNode.status)}</span><strong>{selectedNode.label} <small>{selectedNode.sublabel}</small></strong><p>{selectedNode.description}</p></div><div className="system-node-detail-actions"><button className="compact-button" onClick={() => { setDrillDown((value) => !value); announce(notify, drillDown ? 'Detalhe resumido' : `${selectedNode.label}: painel expandido`) }}>{drillDown ? 'RESUMIR' : 'EXPANDIR'}</button><button className="admin-icon-control" onClick={() => setSelectedNode(null)} aria-label="Limpar nó selecionado"><X size={14} /></button></div>{drillDown && <div className="system-node-detail-facts"><span>Dependências<strong>{systemEdges.filter(([from, to]) => from === selectedNode.id || to === selectedNode.id).length}</strong></span><span>Estado<strong>{nodeStatusLabel(selectedNode.status)}</strong></span><span>Origem<strong>Fixture local</strong></span></div>}</div>}</article>
      <aside className="system-events-column" aria-label="Eventos recentes"><div className="system-events-heading"><div><span className="eyebrow">EVENT STREAM</span><h2>Eventos recentes</h2></div><button className="admin-icon-control" onClick={refreshMap} aria-label="Atualizar eventos"><RefreshCw size={14} /></button></div><div className="system-event-filters" role="tablist" aria-label="Filtrar eventos">{[['all', 'Todos'], ['good', 'Sucesso'], ['warn', 'Atenção']].map(([value, label]) => <button key={value} role="tab" aria-selected={eventFilter === value} className={eventFilter === value ? 'selected' : ''} onClick={() => setEventFilter(value as 'all' | 'good' | 'warn')}>{label}</button>)}</div><div className="system-event-list">{visibleEvents.map((event) => <button className="system-event-row" key={`${event.time}-${event.event}`} onClick={() => openEvent(event)}><span className={`event-tone event-tone--${event.tone}`} /><time>{event.time}</time><code>{event.event}</code><small>{event.detail}</small></button>)}{visibleEvents.length === 0 && <div className="system-events-empty"><Info size={16} />Nenhum evento neste filtro.</div>}</div><button className="button button--ghost system-logs-button" onClick={() => { setShowAllEvents((value) => !value); announce(notify, showAllEvents ? 'Exibindo eventos recentes' : 'Logs completos abertos no mock') }}>{showAllEvents ? 'MOSTRAR RECENTES' : 'VER LOGS COMPLETOS'} <ArrowUpRight size={14} /></button></aside>
    </div>
    <footer className="system-map-footer"><span><span className="status-dot" /> Última leitura: agora · todos os dados são locais</span><button onClick={() => setHelpOpen(true)}><CircleHelp size={14} /> COMO LER O MAPA</button></footer>
    {drillDown && selectedNode && <AdminDialog title={`${selectedNode.label} ${selectedNode.sublabel}`} kicker="SYSTEM MAP · DRILL-DOWN" onClose={() => setDrillDown(false)}><p className="admin-dialog-copy">{selectedNode.description}</p><div className="admin-dialog-facts"><span>Status<strong>{nodeStatusLabel(selectedNode.status)}</strong></span><span>Tipo<strong>{selectedNode.kind}</strong></span><span>Dependências<strong>{systemEdges.filter(([from, to]) => from === selectedNode.id || to === selectedNode.id).length}</strong></span></div><div className="admin-dialog-actions"><button className="button button--ghost" onClick={() => { setEventFilter('all'); setShowAllEvents(true); setDrillDown(false); announce(notify, `${selectedNode.label}: logs filtrados no mock`) }}><Activity size={14} /> FILTRAR LOGS</button><button className="button button--primary" onClick={() => { setDrillDown(false); announce(notify, `${selectedNode.label}: ação de manutenção simulada`) }}><Check size={14} /> CONFIRMAR LEITURA</button></div></AdminDialog>}
    {selectedEvent && <AdminDialog title={selectedEvent.event} kicker="EVENTO · MOCK" onClose={() => setSelectedEvent(null)}><p className="admin-dialog-value admin-dialog-value--event">{selectedEvent.time}</p><p className="admin-dialog-copy"><strong>{selectedEvent.detail}</strong> foi registrado no fluxo local de telemetria.</p><div className="admin-dialog-facts"><span>Evento<strong>{selectedEvent.event}</strong></span><span>Tom<strong>{selectedEvent.tone === 'warn' ? 'Atenção' : selectedEvent.tone === 'good' ? 'Sucesso' : 'Informativo'}</strong></span><span>Origem<strong>Fixture local</strong></span></div></AdminDialog>}
    {selectedMetric && <AdminDialog title={selectedMetric.label} kicker="MÉTRICA · MOCK" onClose={() => setSelectedMetric(null)}><p className="admin-dialog-value">{selectedMetric.value}</p><p className="admin-dialog-copy">{selectedMetric.detail}</p><div className="admin-dialog-facts"><span>Indicador<strong>{selectedMetric.label}</strong></span><span>Origem<strong>Fixture local</strong></span><span>Estado<strong>Somente leitura</strong></span></div></AdminDialog>}
    {helpOpen && <AdminDialog title="Como ler o mapa" kicker="GUIA · SYSTEM MAP" onClose={() => setHelpOpen(false)}><p className="admin-dialog-copy">Cada nó representa um serviço ou dependência do ecossistema. Selecione um nó para destacar suas conexões; use o zoom e a rotação para explorar a topologia.</p><div className="admin-dialog-facts"><span>Estados<strong>Online · atenção · standby</strong></span><span>Dados<strong>Fixture local</strong></span><span>Integração<strong>Desabilitada</strong></span></div></AdminDialog>}
  </section>
}

export default AdminOverview
