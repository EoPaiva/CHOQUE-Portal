import { lazy, Suspense, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Activity, AlertTriangle, ArrowRight, BarChart3, Bell, BookOpen, Bot, Check, ChevronRight,
  ChevronLeft, CircleCheck, CircleDot, Clock3, FileClock, FileText, Gauge, GitBranch, Grid3X3,
  Home, Keyboard, LayoutDashboard, LockKeyhole, Menu, Network, PanelLeft, Ruler, Search,
  Settings, Shield, ShieldCheck, SquareDashed, Tags, Ticket, UserRound, Users, X,
} from 'lucide-react'
import { areas, functionMap, getFunction, type FunctionArea, type FunctionEntry } from './data/functionMap'
import type { PublicSection } from './components/PublicSections'

const AdminOverview = lazy(() => import('./components/AdminSurfaces').then((module) => ({ default: module.AdminOverview })))
const SystemMap = lazy(() => import('./components/AdminSurfaces').then((module) => ({ default: module.SystemMap })))
const DomainSurface = lazy(() => import('./components/DomainSurfaces').then((module) => ({ default: module.DomainSurface })))
const IntegrationSurface = lazy(() => import('./components/IntegrationSurface').then((module) => ({ default: module.IntegrationSurface })))
const PublicSectionSurface = lazy(() => import('./components/PublicSections').then((module) => ({ default: module.PublicSectionSurface })))

const iconBySlug: Record<string, typeof Activity> = {
  landing: Home, recruitment: UserRound, evaluation: FileText, application: Check, access: LockKeyhole,
  dashboard: LayoutDashboard, readiness: Gauge, patrols: Network, shifts: Clock3, 'live-personnel': Users,
  members: Users, career: Shield, qualifications: ShieldCheck, training: BookOpen, activity: Activity,
  requests: FileText, 'inbox-tickets': Ticket, discipline: AlertTriangle, 'recruits-admin': UserRound,
  'tags-identity': Tags, 'special-units': Shield, financial: BarChart3, 'analytics-reports': BarChart3,
  'changes-audit': FileClock, 'system-status': Network, settings: Settings, security: LockKeyhole,
  maintenance: Bot, 'discord-sync': GitBranch, profile: UserRound, medals: ShieldCheck,
  'course-system': BookOpen, 'officer-candidacies': UserRound, registration: FileText,
  backups: Network, 'visitor-access': Users, hierarchy: Shield,
  reports: FileText, 'audit-log': FileClock, integrity: ShieldCheck, 'tickets-operations': Ticket,
  'identity-discord': GitBranch, 'recruitment-campaign': FileClock,
  'recruitment-form': FileText, 'recruitment-ai': Bot, 'recruitment-blocks': LockKeyhole,
}

type RecruitmentForm = { name: string; birth: string; discord: string; email: string; age: boolean; availability: boolean; conduct: boolean; review: boolean }
type RecruitmentFlow = {
  form: RecruitmentForm
  step: number
  maxStep: number
  evaluationAnswers: Record<number, string>
  evaluationComplete: boolean
  submitted: boolean
}

const initialEvaluationAnswers = Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index + 1, index === 11 ? 'D' : 'A']))
const initialRecruitmentFlow: RecruitmentFlow = {
  form: { name: '', birth: '', discord: '', email: '', age: false, availability: false, conduct: false, review: false },
  step: 1,
  maxStep: 1,
  evaluationAnswers: initialEvaluationAnswers,
  evaluationComplete: false,
  submitted: false,
}

function loadRecruitmentFlow(): RecruitmentFlow {
  if (typeof window === 'undefined') return initialRecruitmentFlow
  try {
    const raw = window.sessionStorage.getItem('choque-recruitment-draft')
    if (!raw) return initialRecruitmentFlow
    const saved = JSON.parse(raw) as Partial<RecruitmentFlow>
    const maxStep = Math.min(5, Math.max(1, Number(saved.maxStep) || 1))
    const step = Math.min(maxStep, Math.min(5, Math.max(1, Number(saved.step) || 1)))
    return {
      ...initialRecruitmentFlow,
      ...saved,
      step,
      maxStep,
      submitted: Boolean(saved.submitted),
      evaluationComplete: Boolean(saved.evaluationComplete),
      form: { ...initialRecruitmentFlow.form, ...(saved.form ?? {}) },
      evaluationAnswers: { ...initialEvaluationAnswers, ...(saved.evaluationAnswers ?? {}) },
    }
  } catch {
    return initialRecruitmentFlow
  }
}

function routeForSlug(slug: string) {
  const routes: Record<string, string> = {
    landing: '/landing', recruitment: '/recrutamento', evaluation: '/avaliacao', application: '/minhas-candidaturas',
    access: '/login', dashboard: '/admin', 'analytics-reports': '/admin/analytics', 'system-status': '/admin/system-map',
  }
  return routes[slug] ?? `/lab/${slug}`
}

function App() {
  return <Routes><Route path="/*" element={<LabShell />} /></Routes>
}

function LabShell() {
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth > 760)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [recruitmentFlow, setRecruitmentFlow] = useState<RecruitmentFlow>(loadRecruitmentFlow)
  const location = useLocation()
  const visible = useMemo(() => query.trim() ? functionMap.filter((item) => `${item.title} ${item.description} ${item.area}`.toLowerCase().includes(query.toLowerCase())) : functionMap, [query])
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2200) }

  const closeOnMobile = () => { if (window.innerWidth <= 760) setSidebarOpen(false) }
  return <div className="lab-app">
    <aside className={`sidebar ${sidebarOpen ? '' : 'sidebar--collapsed'}`}>
      <div className="brand"><div className="crest"><img src="/choque-crest.svg" alt="" aria-hidden="true" /></div>{sidebarOpen && <div><strong>CHOQUE</strong><small>PORTAL PREVIEW / MOCK</small></div>}</div>
      <div className="sidebar-scroll">
        <Link onClick={closeOnMobile} className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} to="/"><Home size={16} />{sidebarOpen && 'Visão do produto'}</Link>
        {areas.map((area) => <div className="nav-group" key={area}>
          {sidebarOpen && <p className="nav-heading">{area}</p>}
          {visible.filter((item) => item.area === area).map((item) => {
            const Icon = iconBySlug[item.slug] ?? CircleDot
            const route = routeForSlug(item.slug)
            return <Link key={item.slug} onClick={closeOnMobile} className={`nav-link ${location.pathname === route ? 'active' : ''}`} to={route} title={item.title}><Icon size={15} />{sidebarOpen && item.title}</Link>
          })}
        </div>)}
        <Link onClick={closeOnMobile} className={`nav-link nav-link--utility ${location.pathname === '/admin/integration' ? 'active' : ''}`} to="/admin/integration" title="Contrato de integração"><Network size={15} />{sidebarOpen && 'Contrato de integração'}</Link>
      </div>
      <button type="button" className="collapse-button" onClick={() => setSidebarOpen((value) => !value)} aria-label={sidebarOpen ? 'Recolher menu' : 'Expandir menu'}><PanelLeft size={16} />{sidebarOpen && 'Recolher menu'}</button>
    </aside>
    {sidebarOpen && <button className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Fechar menu" />}
    <main className="main-area">
      <header className="topbar">
      <button type="button" className="icon-button mobile-menu" onClick={() => setSidebarOpen((value) => !value)} aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}><Menu size={18} /></button>
        <div><span className="eyebrow">AMBIENTE ISOLADO</span><strong className="topbar-title">Centro de teste frontend</strong></div>
        <div className="topbar-actions"><label className="search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar função..." aria-label="Buscar função" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Limpar busca"><X size={13} /></button>}</label><span className="mock-pill"><span className="status-dot" /> MOCKS LOCAIS</span><button type="button" className="icon-button" onClick={() => notify('Nenhuma notificação pendente')} aria-label="Notificações"><Bell size={17} /></button></div>
      </header>
      <div className="content"><RoutesOutlet notify={notify} recruitmentFlow={recruitmentFlow} setRecruitmentFlow={setRecruitmentFlow} /></div>
    </main>
    {toast && <div className="toast" role="status"><Check size={15} />{toast}</div>}
  </div>
}

function RoutesOutlet({ notify, recruitmentFlow, setRecruitmentFlow }: { notify: (message: string) => void; recruitmentFlow: RecruitmentFlow; setRecruitmentFlow: Dispatch<SetStateAction<RecruitmentFlow>> }) {
  // Kept separate so the shell owns global controls while pages own their local state.
  const location = useLocation()
  useEffect(() => {
    const labels: Record<string, string> = {
      '/': 'Mapa do produto', '/landing': 'Landing pública', '/sobre': 'Sobre a CHOQUE',
      '/requisitos': 'Requisitos de ingresso', '/processo': 'Processo de recrutamento',
      '/contato': 'Contato', '/login': 'Acesso à central', '/recrutamento': 'Processo de recrutamento',
      '/avaliacao': 'Avaliação', '/recrutamento/avaliacao': 'Avaliação', '/recrutamento/enviado': 'Candidatura enviada', '/minhas-candidaturas': 'Minhas candidaturas',
      '/admin': 'Admin · Visão geral', '/admin/analytics': 'Admin · Analytics', '/admin/system-map': 'Admin · System Map', '/admin/integration': 'Contrato de integração', '/system-map': 'System Map',
    }
    const module = location.pathname.startsWith('/lab/') ? getFunction(location.pathname.slice(5)) : undefined
    document.title = `${module?.title ?? labels[location.pathname] ?? 'Página não encontrada'} · CHOQUE Portal`
  }, [location.pathname])
  return <Suspense fallback={<RouteLoading />}><Routes>
    <Route path="/" element={<LabHome />} />
    <Route path="/lab/:slug" element={<MappedModule notify={notify} />} />
    <Route path="/landing" element={<LandingReference notify={notify} />} />
    <Route path="/sobre" element={<LandingSubpage section="sobre" notify={notify} />} />
    <Route path="/requisitos" element={<LandingSubpage section="requisitos" notify={notify} />} />
    <Route path="/processo" element={<LandingSubpage section="processo" notify={notify} />} />
    <Route path="/contato" element={<LandingSubpage section="contato" notify={notify} />} />
    <Route path="/login" element={<MappedModule notify={notify} fixedSlug="access" />} />
    <Route path="/recrutamento" element={<RecruitmentReference notify={notify} flow={recruitmentFlow} setFlow={setRecruitmentFlow} />} />
    <Route path="/recrutamento/avaliacao" element={<EvaluationReference notify={notify} flow={recruitmentFlow} setFlow={setRecruitmentFlow} returnToRecruitment />} />
    <Route path="/avaliacao" element={<EvaluationReference notify={notify} flow={recruitmentFlow} setFlow={setRecruitmentFlow} />} />
    <Route path="/recrutamento/enviado" element={<ApplicationReference notify={notify} />} />
    <Route path="/minhas-candidaturas" element={<MyApplicationsReference notify={notify} />} />
    <Route path="/admin" element={<AdminOverview notify={notify} />} />
    <Route path="/admin/analytics" element={<AdminOverview notify={notify} variant="analytics" />} />
    <Route path="/admin/system-map" element={<SystemMap notify={notify} />} />
    <Route path="/admin/integration" element={<IntegrationSurface notify={notify} />} />
    <Route path="/system-map" element={<SystemMap notify={notify} />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense>
}

function RouteLoading() {
  return <section className="route-loading" role="status" aria-live="polite"><span className="route-loading-mark" aria-hidden="true" /><div><span className="eyebrow">CARREGANDO SUPERFÍCIE</span><strong>Preparando o módulo local</strong><small>Nenhuma chamada externa é feita durante esta transição.</small></div></section>
}

function NotFound() {
  return <section className="not-found"><span className="eyebrow green-text">404 · SUPERFÍCIE NÃO MAPEADA</span><h1>Este caminho ainda não pertence ao portal.</h1><p>Volte ao mapa funcional para escolher uma capacidade simulada.</p><Link className="button button--primary" to="/"><Home size={15} /> Voltar ao mapa</Link></section>
}

function LabHome() {
  const [area, setArea] = useState<FunctionArea | 'Todas'>('Todas')
  const grouped = area === 'Todas' ? areas : [area]
  return <div className="page-stack">
    <section className="hero-panel">
      <div><span className="eyebrow">CHOQUE PORTAL · MAPA FUNCIONAL</span><h1>O sistema inteiro,<br /><em>simulado com intenção.</em></h1><p>Uma superfície isolada para explorar cada capacidade existente no ecossistema CHOQUE — do recrutamento ao controle operacional, da disciplina à sincronização Discord.</p><div className="hero-actions"><Link className="button button--primary" to="/landing">Abrir portal público <ArrowRight size={15} /></Link><Link className="button button--ghost" to="/admin/integration">Ver contrato API <Network size={15} /></Link><span className="quiet-note"><span className="status-dot" /> Sem conexões externas</span></div></div>
      <div className="hero-scan"><span>CAPACIDADES MAPEADAS</span><strong>{functionMap.length.toString().padStart(2, '0')}</strong><small>superfícies de produto</small><div className="scan-lines" /></div>
    </section>
    <section className="lab-toolkit"><div><span className="eyebrow">KIT DE REVISÃO</span><h2>Ferramentas de comparação</h2><p>Use os atalhos nas telas de referência para revisar composição sem tocar em dados externos.</p></div><div className="toolkit-grid"><div><Keyboard size={16} /><strong>Reference Mode</strong><small><kbd>R</kbd> liga/desliga · 25/50/75/100%</small></div><div><Grid3X3 size={16} /><strong>Grid e outlines</strong><small><kbd>G</kbd> grid · <kbd>O</kbd> contornos · <kbd>P</kbd> espaçamento</small></div><div><SquareDashed size={16} /><strong>Estados de interface</strong><small>loading, vazio, erro e acesso restrito em cada módulo</small></div></div></section>
    <section className="toolbar"><div><span className="eyebrow">NAVEGAÇÃO POR DOMÍNIO</span><h2>Mapa do produto</h2></div><div className="segmented">{(['Todas', ...areas] as const).map((item) => <button key={item} className={area === item ? 'selected' : ''} onClick={() => setArea(item)}>{item}</button>)}</div></section>
    {grouped.map((group) => <section className="module-section" key={group}><div className="section-label"><span>{group}</span><i /></div><div className="module-grid">{functionMap.filter((item) => item.area === group).map((item) => <ModuleCard item={item} key={item.slug} />)}</div></section>)}
  </div>
}

function ModuleCard({ item }: { item: FunctionEntry }) {
  const Icon = iconBySlug[item.slug] ?? CircleDot
  const referenceRoute = routeForSlug(item.slug)
  return <Link to={referenceRoute} className="module-card"><div className="module-card-top"><span className="module-icon"><Icon size={17} /></span><span className="chip">{item.status === 'Somente sistema' ? 'INTERNO' : 'MOCK READY'}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="module-card-bottom"><span>{item.sourceModules.length} fontes mapeadas</span><ChevronRight size={15} /></div></Link>
}

function MappedModule({ notify, fixedSlug }: { notify?: (message: string) => void; fixedSlug?: string }) {
  const params = useParams()
  const slug = fixedSlug ?? params.slug ?? ''
  const item = getFunction(slug)
  if (!item) return <NotFound />
  if (!fixedSlug) {
    const canonicalRoute = routeForSlug(slug)
    if (canonicalRoute !== `/lab/${slug}`) return <Navigate to={canonicalRoute} replace />
  }
  const Icon = iconBySlug[item.slug] ?? CircleDot
  return <div className="page-stack"><div className="breadcrumb"><Link to="/">PORTAL PREVIEW</Link><ChevronRight size={13} />{item.area}<ChevronRight size={13} />{item.title}</div><section className="module-header"><div className="module-title"><span className="module-icon module-icon--large"><Icon size={24} /></span><div><span className="eyebrow">{item.area.toUpperCase()} · CAPACIDADE MAPEADA</span><h1>{item.title}</h1><p>{item.description}</p></div></div><span className="mock-pill"><span className="status-dot" /> {item.status}</span></section><DomainSurface item={item} notify={notify} /></div>
}

function ReferenceFrame({ children, title, note, notify }: { children: ReactNode; title: string; note: string; notify?: (message: string) => void }) {
  const [opacity, setOpacity] = useState(0)
  const [showGrid, setShowGrid] = useState(false)
  const [showOutlines, setShowOutlines] = useState(false)
  const [showSpacing, setShowSpacing] = useState(false)
  const [toolsHidden, setToolsHidden] = useState(false)
  const referenceByTitle: Record<string, string> = {
    'Landing Page': '/references/landing.png',
    'Processo de recrutamento': '/references/recruitment.png',
    Avaliação: '/references/evaluation.png',
    'Candidatura enviada': '/references/application.png',
  }
  const reference = referenceByTitle[title]
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) return
      const key = event.key.toLowerCase()
      if (!['r', 'g', 'o', 'p', 'd'].includes(key)) return
      event.preventDefault()
      if (key === 'r') {
        const next = opacity > 0 ? 0 : 50
        setOpacity(next)
        notify?.(`Reference Mode: ${next ? `${next}% de opacidade` : 'desligado'}`)
      }
      if (key === 'g') setShowGrid((value) => !value)
      if (key === 'o') setShowOutlines((value) => !value)
      if (key === 'p') setShowSpacing((value) => !value)
      if (key === 'd') setToolsHidden((value) => !value)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [notify, opacity])
  const debugClass = [showGrid && 'debug-grid', showOutlines && 'debug-outlines', showSpacing && 'debug-spacing'].filter(Boolean).join(' ')
  const toggleDebug = (setter: Dispatch<SetStateAction<boolean>>, label: string, state: boolean) => {
    setter((value) => !value)
    notify?.(`${label}: ${state ? 'desligado' : 'ligado'}`)
  }
  return <div className={`reference-page ${debugClass}`}>
    {!toolsHidden && <div className="reference-toolbar">
      <div><span className="eyebrow">REFERÊNCIA VISUAL</span><strong>{title}</strong><small>{note}</small></div>
      <div className="reference-actions">
        <div className="reference-mode">
          <button className="button button--ghost" aria-expanded={opacity > 0} aria-pressed={opacity > 0} onClick={() => { const next = opacity > 0 ? 0 : 50; setOpacity(next); notify?.(`Reference Mode: ${next ? `${next}% de opacidade` : 'desligado'}`) }}><CircleDot size={14} /> Reference Mode</button>
          {opacity > 0 && <div className="opacity-menu" role="group" aria-label="Opacidade da referência">{[25, 50, 75, 100].map((value) => <button type="button" className={opacity === value ? 'selected' : ''} key={value} aria-pressed={opacity === value} onClick={() => { setOpacity(value); notify?.(`Reference Mode: ${value}% de opacidade`) }}>{value}%</button>)}<button type="button" onClick={() => { setOpacity(0); notify?.('Reference Mode desligado') }}>OFF</button></div>}
        </div>
        <button type="button" className={`debug-toggle ${showGrid ? 'selected' : ''}`} aria-pressed={showGrid} title="Atalho G" onClick={() => toggleDebug(setShowGrid, 'Grid', showGrid)}><Grid3X3 size={13} /> Grid</button>
        <button type="button" className={`debug-toggle ${showOutlines ? 'selected' : ''}`} aria-pressed={showOutlines} title="Atalho O" onClick={() => toggleDebug(setShowOutlines, 'Outlines', showOutlines)}><SquareDashed size={13} /> Outlines</button>
        <button type="button" className={`debug-toggle ${showSpacing ? 'selected' : ''}`} aria-pressed={showSpacing} title="Atalho P" onClick={() => toggleDebug(setShowSpacing, 'Spacing', showSpacing)}><Ruler size={13} /> Spacing</button>
        <button type="button" className="debug-toggle" onClick={() => setToolsHidden(true)} title="Atalho D"><Keyboard size={13} /> Ocultar</button>
        <Link className="button button--ghost" to="/">Voltar ao mapa</Link>
      </div>
    </div>}
    {toolsHidden && <button type="button" className="debug-restore" onClick={() => setToolsHidden(false)} title="Atalho D"><Keyboard size={13} /> Mostrar ferramentas</button>}
    {children}
    {reference && opacity > 0 && <img className="reference-overlay" src={reference} alt="Imagem de referência sobreposta" style={{ opacity: opacity / 100 }} />}
  </div>
}

function Brand() { return <div className="reference-brand"><div className="crest"><img src="/choque-crest.svg" alt="" aria-hidden="true" /></div><strong>CHOQUE</strong></div> }

function LandingReference({ notify }: { notify?: (message: string) => void }) { return <ReferenceFrame title="Landing Page" note="Imagem 5 · composição pública" notify={notify}><div className="landing-reference"><img src="/references/hero-operators.png" alt="Operadores da CHOQUE em cenário tático" /><div className="landing-overlay" /><div className="landing-nav"><Brand /><nav><Link to="/landing">INÍCIO</Link><Link to="/sobre">SOBRE</Link><Link to="/requisitos">REQUISITOS</Link><Link to="/processo">PROCESSO</Link><Link to="/contato">CONTATO</Link></nav><Link className="outline-button" to="/login">ENTRAR</Link></div><div className="landing-copy"><span className="eyebrow green-text">DISCIPLINA · HONRA · LEALDADE</span><h1>CHOQUE</h1><p>Uma estrutura forte é construída<br />por pessoas determinadas.</p><Link className="button button--primary" to="/recrutamento">INICIAR CANDIDATURA <ArrowRight size={16} /></Link><Link className="scroll-hint" to="/processo">Saiba mais sobre o processo ↓</Link></div><div className="landing-stats">{[['12.482','HORAS TOTAIS'],['312','NOVOS MEMBROS'],['84','POR SIMULAÇÃO'],['1.284','CURSOS CONCLUÍDOS']].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></div></ReferenceFrame> }

function LandingSubpage({ section, notify }: { section: PublicSection; notify?: (message: string) => void }) {
  const labels: Record<PublicSection, string> = { sobre: 'Sobre a CHOQUE', requisitos: 'Requisitos de ingresso', processo: 'Processo de recrutamento', contato: 'Canais de contato' }
  return <ReferenceFrame title={labels[section]} note="Superfície pública funcional" notify={notify}><PublicSectionSurface section={section} notify={notify} /></ReferenceFrame>
}

function RecruitmentReference({ notify, flow, setFlow }: { notify?: (message: string) => void; flow: RecruitmentFlow; setFlow: Dispatch<SetStateAction<RecruitmentFlow>> }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { form, step, maxStep, evaluationAnswers, evaluationComplete } = flow
  const labels = ['IDENTIFICAÇÃO', 'REQUISITOS', 'AVALIAÇÃO', 'REVISÃO', 'ENVIO']
  const update = (key: keyof RecruitmentForm, value: string | boolean) => {
    setFlow((current) => ({ ...current, submitted: false, form: { ...current.form, [key]: value } }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setDraft('idle')
  }
  const validateThrough = (throughStep: number) => {
    const next: Record<string, string> = {}
    if (throughStep >= 1) {
      if (!form.name.trim()) next.name = 'Informe seu nome completo.'
      if (!form.birth.trim()) next.birth = 'Informe a data de nascimento.'
      if (!form.discord.trim()) next.discord = 'Informe o Discord ID.'
      if (!form.email.trim() || !form.email.includes('@')) next.email = 'Informe um e-mail válido.'
    }
    if (throughStep >= 2) {
      if (!form.age) next.age = 'Confirme este requisito para continuar.'
      if (!form.availability) next.availability = 'Confirme este requisito para continuar.'
      if (!form.conduct) next.conduct = 'Confirme este requisito para continuar.'
    }
    if (throughStep >= 3 && !evaluationComplete) next.evaluation = 'Conclua a avaliação antes de continuar.'
    if (throughStep >= 4 && !form.review) next.review = 'Confirme a revisão dos dados.'
    setErrors(next)
    if (Object.keys(next).length) notify?.('Revise os campos destacados para avançar')
    return !Object.keys(next).length
  }
  const saveDraft = () => {
    setDraft('saving')
    window.setTimeout(() => {
      try {
        window.sessionStorage.setItem('choque-recruitment-draft', JSON.stringify(flow))
        setDraft('saved')
        notify?.('Rascunho salvo nesta sessão do navegador')
      } catch {
        setDraft('idle')
        notify?.('Não foi possível salvar o rascunho nesta sessão')
      }
    }, 300)
  }
  const goToStep = (target: number) => {
    if (target > maxStep) { notify?.('Conclua as etapas anteriores para desbloquear esta etapa'); return }
    if (target > step && !validateThrough(target - 1)) return
    setFlow((current) => ({ ...current, step: target }))
    setErrors({})
  }
  const advance = () => {
    if (!validateThrough(step)) return
    if (step < 5) {
      const nextStep = step + 1
      setFlow((current) => ({ ...current, step: nextStep, maxStep: Math.max(current.maxStep, nextStep) }))
      setDraft('idle')
      notify?.(`Etapa ${nextStep} de 5 aberta`)
    } else {
      setFlow((current) => ({ ...current, submitted: true }))
      window.sessionStorage.removeItem('choque-recruitment-draft')
      notify?.('Candidatura enviada no mock')
      navigate('/recrutamento/enviado')
    }
  }
  const renderStep = () => {
    if (step === 1) return <div className="form-grid"><Field label="Nome Completo" id="candidate-name" value={form.name} placeholder="Digite seu nome completo" error={errors.name} onChange={(value) => update('name', value)} /><Field label="Data de Nascimento" id="candidate-birth" value={form.birth} placeholder="DD / MM / AAAA" error={errors.birth} onChange={(value) => update('birth', value)} /><Field label="Discord ID" id="candidate-discord" value={form.discord} placeholder="Ex: usuario#1234" error={errors.discord} onChange={(value) => update('discord', value)} /><Field label="E-mail" id="candidate-email" value={form.email} placeholder="Digite seu e-mail" type="email" error={errors.email} onChange={(value) => update('email', value)} /></div>
    if (step === 2) return <div className="requirement-list">{[['age', 'Tenho idade mínima para ingressar'], ['availability', 'Tenho disponibilidade para os treinamentos'], ['conduct', 'Comprometo-me com a conduta da corporação']].map(([key, label]) => <label className={`requirement-row ${errors[key] ? 'has-error' : ''}`} key={key}><input type="checkbox" checked={Boolean(form[key as keyof RecruitmentForm])} onChange={(event) => update(key as keyof RecruitmentForm, event.target.checked)} /><span><strong>{label}</strong><small>Critério demonstrativo — será validado pela equipe responsável no sistema real.</small>{errors[key] && <em role="alert">{errors[key]}</em>}</span></label>)}</div>
    if (step === 3) return <div className={`step-callout ${evaluationComplete ? 'step-callout--success' : ''}`}><CircleCheck size={25} /><div><strong>{evaluationComplete ? 'Avaliação concluída' : 'Avaliação teórica disponível'}</strong><p>{evaluationComplete ? `${Object.keys(evaluationAnswers).length} respostas registradas nesta sessão. Você já pode seguir para a revisão.` : 'Responda 30 questões sobre princípios, postura e procedimentos operacionais.'}</p><Link className="button button--ghost" to="/recrutamento/avaliacao">{evaluationComplete ? 'Revisar respostas' : 'Abrir avaliação simulada'} <ArrowRight size={14} /></Link>{errors.evaluation && <em role="alert">{errors.evaluation}</em>}</div></div>
    if (step === 4) return <div className="review-grid"><div><span>Nome completo</span><strong>{form.name || 'Ainda não informado'}</strong></div><div><span>Discord ID</span><strong>{form.discord || 'Ainda não informado'}</strong></div><div><span>E-mail</span><strong>{form.email || 'Ainda não informado'}</strong></div><div><span>Avaliação</span><strong>{evaluationComplete ? `${Object.keys(evaluationAnswers).length} questões · concluída` : 'Pendente'}</strong></div><label className={`review-confirm ${errors.review ? 'has-error' : ''}`}><input type="checkbox" checked={form.review} onChange={(event) => update('review', event.target.checked)} /><span>Confirmo que revisei as informações acima.</span></label>{errors.review && <em role="alert">{errors.review}</em>}</div>
    return <div className="step-callout step-callout--success"><CircleCheck size={25} /><div><strong>Tudo pronto para envio</strong><p>Ao enviar, o portal abrirá a tela de candidatura recebida com um ID demonstrativo.</p></div></div>
  }
  return <ReferenceFrame title="Processo de recrutamento" note="Imagem 2 · identificação" notify={notify}><div className="recruitment-reference"><aside className="recruitment-visual"><img src="/references/hero-operators.png" alt="Operador da CHOQUE" /><Link className="button button--ghost" to="/landing">SAIR DO PROCESSO</Link></aside><section className="recruitment-content"><Brand /><h1>PROCESSO DE RECRUTAMENTO</h1><div className="stepper" aria-label="Etapas do processo">{labels.map((label, index) => { const target = index + 1; const locked = target > maxStep; return <button type="button" key={label} className={`${step === target ? 'current' : step > target ? 'done' : ''} ${locked ? 'locked' : ''}`} aria-current={step === target ? 'step' : undefined} disabled={locked} title={locked ? 'Conclua as etapas anteriores' : `Abrir ${label.toLowerCase()}`} onClick={() => goToStep(target)}><span>{target}</span><small>{label}</small></button> })}</div><form className="form-panel" noValidate onSubmit={(event) => { event.preventDefault(); advance() }}><div className="form-panel-heading"><div><span className="eyebrow">ETAPA {step} DE 5</span><h2>{labels[step - 1]}</h2><p>{step === 1 ? 'Preencha seus dados corretamente.' : step === 2 ? 'Confirme os requisitos básicos para seguir.' : step === 3 ? 'Conclua a avaliação antes da revisão.' : step === 4 ? 'Confira as informações antes do envio.' : 'Revise o resumo e finalize sua candidatura.'}</p></div><span className={`draft-status draft-status--${draft}`} aria-live="polite">{draft === 'saving' ? 'Salvando…' : draft === 'saved' ? 'Rascunho salvo' : 'Rascunho local'}</span></div>{renderStep()}<div className="form-actions"><button type="button" className="button button--ghost" onClick={saveDraft}><FileClock size={14} /> SALVAR RASCUNHO</button><div><button type="button" className="button button--ghost" disabled={step === 1} onClick={() => { setFlow((current) => ({ ...current, step: current.step - 1 })); setErrors({}) }}><ChevronLeft size={14} /> ANTERIOR</button><button type="submit" className="button button--primary">{step < 5 ? 'PRÓXIMA ETAPA' : 'ENVIAR CANDIDATURA'} <ArrowRight size={15} /></button></div></div></form></section></div></ReferenceFrame>
}

function Field({ label, id, value, placeholder, type = 'text', error, onChange }: { label: string; id: string; value: string; placeholder: string; type?: string; error?: string; onChange: (value: string) => void }) {
  const errorId = `${id}-error`
  return <label className={error ? 'field has-error' : 'field'} htmlFor={id}>{label}<input id={id} value={value} placeholder={placeholder} type={type} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => onChange(event.target.value)} />{error && <em id={errorId} role="alert">{error}</em>}</label>
}

const evaluationQuestions = [
  { number: 1, text: 'Qual princípio deve orientar qualquer atuação da equipe CHOQUE?', answers: ['Disciplina, respeito e responsabilidade.', 'Agir de forma impulsiva para ganhar tempo.', 'Priorizar a aparência acima do procedimento.', 'Evitar registrar decisões operacionais.'] },
  { number: 2, text: 'Antes de iniciar um turno, qual preparação é indispensável?', answers: ['Conferir escala, equipamentos e orientações do briefing.', 'Entrar diretamente em serviço sem conferir a escala.', 'Aguardar instruções somente depois da primeira ocorrência.', 'Delegar a conferência para uma pessoa externa.'] },
  { number: 3, text: 'Como uma orientação hierárquica deve ser recebida?', answers: ['Com atenção, confirmação e execução conforme o protocolo.', 'Com silêncio, sem confirmar o entendimento.', 'Com discussão pública antes de qualquer ação.', 'Com alteração imediata do procedimento.'] },
  { number: 4, text: 'Ao identificar uma divergência em um equipamento, o que fazer?', answers: ['Comunicar o responsável e registrar a divergência.', 'Ocultar a divergência para não atrasar o turno.', 'Usar o equipamento mesmo sem verificar a condição.', 'Descartar o equipamento sem comunicar ninguém.'] },
  { number: 5, text: 'Qual é a melhor prática para comunicação via rádio?', answers: ['Ser objetivo, identificar-se e transmitir apenas o necessário.', 'Usar mensagens longas e sem identificação.', 'Interromper todas as comunicações para garantir prioridade.', 'Compartilhar informações sensíveis em canal aberto.'] },
  { number: 6, text: 'Em um briefing operacional, como demonstrar preparo?', answers: ['Ouvir, tirar dúvidas pertinentes e confirmar responsabilidades.', 'Evitar perguntas para encerrar o briefing mais cedo.', 'Registrar apenas as tarefas de outras pessoas.', 'Substituir o plano por decisões improvisadas.'] },
  { number: 7, text: 'Quando um procedimento não estiver claro, qual conduta é adequada?', answers: ['Pedir esclarecimento ao responsável antes de agir.', 'Escolher qualquer alternativa e corrigir depois.', 'Seguir uma informação não confirmada por terceiros.', 'Interromper o serviço sem comunicar a equipe.'] },
  { number: 8, text: 'Como preservar informações internas da corporação?', answers: ['Compartilhar somente com pessoas autorizadas e pelos canais corretos.', 'Publicar o conteúdo para facilitar o acesso.', 'Enviar documentos internos em qualquer conversa.', 'Manter cópias pessoais sem controle de acesso.'] },
  { number: 9, text: 'Qual atitude fortalece o trabalho em equipe durante uma operação?', answers: ['Manter comunicação clara e apoiar a função de cada integrante.', 'Concentrar todas as decisões em uma única pessoa.', 'Evitar atualizações para não gerar dúvidas.', 'Priorizar desempenho individual sobre a segurança coletiva.'] },
  { number: 10, text: 'Ao receber uma orientação do comandante durante o serviço, como você deve agir?', answers: ['Confirmar o recebimento e executar conforme o protocolo.', 'Ignorar para preservar sua autonomia.', 'Debater a ordem em público.', 'Encerrar o serviço imediatamente.'] },
  { number: 11, text: 'Em uma situação de tensão, qual atitude preserva a segurança da equipe?', answers: ['Manter comunicação objetiva e avaliar o cenário.', 'Aumentar o tom de voz para controlar o ambiente.', 'Agir sem comunicar os demais integrantes.', 'Abandonar a formação sem aviso.'] },
  { number: 12, text: 'Durante uma abordagem policial, o cidadão inicia uma discussão exaltada e desacata a equipe. Qual deve ser sua postura?', answers: ['Manter a calma e tentar acalmar o cidadão.', 'Responder à altura para impor autoridade.', 'Detê-lo e abordá-lo imediatamente.', 'Manter postura firme e profissional, seguindo os protocolos da corporação.'] },
  { number: 13, text: 'Qual é a melhor forma de registrar uma ocorrência operacional?', answers: ['Relatar fatos, horários e evidências com clareza.', 'Omitir detalhes para concluir mais rápido.', 'Usar informações de terceiros sem conferir.', 'Registrar apenas o resultado final.'] },
  { number: 14, text: 'Quando uma situação exige apoio adicional, qual é a conduta adequada?', answers: ['Solicitar apoio pelo canal correto e manter a posição segura.', 'Acionar todos os canais sem contexto.', 'Prosseguir sozinho para demonstrar iniciativa.', 'Aguardar sem informar a equipe.'] },
  { number: 15, text: 'Ao encontrar uma evidência relevante em uma ocorrência, como proceder?', answers: ['Preservar o local, registrar a evidência e comunicar o responsável.', 'Mover a evidência para um local mais conveniente.', 'Guardar a evidência sem registro para evitar burocracia.', 'Permitir que qualquer pessoa examine o material.'] },
  { number: 16, text: 'Como agir quando uma pessoa demonstra resistência verbal durante o contato?', answers: ['Manter tom profissional, estabelecer limites e buscar desescalada.', 'Responder com provocação para encerrar rapidamente.', 'Ignorar os sinais e aumentar a pressão.', 'Abandonar os protocolos para mostrar autoridade.'] },
  { number: 17, text: 'Qual informação deve constar em um relatório de turno?', answers: ['Fatos relevantes, horários, envolvidos e providências tomadas.', 'Somente a conclusão, sem contexto.', 'Opiniões pessoais sem distinção dos fatos.', 'Informações não verificadas recebidas em conversa.'] },
  { number: 18, text: 'Em caso de necessidade de primeiros socorros, qual é a prioridade?', answers: ['Acionar suporte especializado e manter a área segura.', 'Realizar procedimentos sem treinamento.', 'Aguardar a situação se resolver sozinha.', 'Remover a pessoa sem avaliar riscos.'] },
  { number: 19, text: 'Como deve ser feita a passagem de um serviço para a próxima equipe?', answers: ['Com resumo objetivo, pendências e riscos claramente comunicados.', 'Somente por mensagem informal e sem contexto.', 'Sem mencionar ocorrências já encerradas.', 'Transferindo a responsabilidade sem confirmação.'] },
  { number: 20, text: 'Ao perceber um erro próprio em um registro, o que fazer?', answers: ['Informar o erro e solicitar a correção pelo fluxo adequado.', 'Apagar o registro sem deixar rastros.', 'Ignorar o problema se ninguém tiver notado.', 'Alterar dados relacionados sem documentar.'] },
  { number: 21, text: 'Qual postura é esperada em uma instrução ou treinamento?', answers: ['Participar com atenção, respeito e disposição para aprender.', 'Interromper a atividade para impor experiência pessoal.', 'Evitar exercícios para não cometer erros.', 'Compartilhar material sem autorização.'] },
  { number: 22, text: 'Como lidar com uma informação recebida de fonte não confirmada?', answers: ['Tratá-la como pendência e validar antes de tomar decisões.', 'Repassá-la imediatamente como fato.', 'Publicá-la para obter opiniões.', 'Registrá-la como ocorrência concluída.'] },
  { number: 23, text: 'Quando uma equipe perde comunicação com um integrante, qual ação inicial é mais segura?', answers: ['Informar a liderança e seguir o protocolo de contato e localização.', 'Enviar vários integrantes sem coordenação.', 'Ignorar até o próximo turno.', 'Divulgar dados pessoais em canal público.'] },
  { number: 24, text: 'Qual é a finalidade de uma escala operacional bem registrada?', answers: ['Dar previsibilidade, responsabilidade e cobertura à equipe.', 'Substituir todos os briefings e comunicações.', 'Permitir alterações sem histórico.', 'Reduzir a necessidade de supervisão.'] },
  { number: 25, text: 'Como proteger credenciais e acessos da central?', answers: ['Usar o próprio acesso, manter sigilo e reportar qualquer suspeita.', 'Compartilhar a senha com colegas de confiança.', 'Anotar credenciais em canais de equipe.', 'Usar uma conta comum para facilitar o trabalho.'] },
  { number: 26, text: 'Em uma decisão urgente, o que ajuda a reduzir riscos?', answers: ['Avaliar o cenário, comunicar a equipe e aplicar o procedimento previsto.', 'Agir sem comunicar para ganhar alguns segundos.', 'Escolher a alternativa mais agressiva.', 'Esperar instruções sem preservar a segurança imediata.'] },
  { number: 27, text: 'Qual deve ser a relação com cidadãos e demais participantes?', answers: ['Respeitosa, firme e compatível com os limites institucionais.', 'Informal e sem registro de interações.', 'Baseada em ameaças para garantir obediência.', 'Diferente conforme preferências pessoais.'] },
  { number: 28, text: 'Como uma crítica operacional deve ser recebida?', answers: ['Ouvir, registrar o ponto e buscar melhoria com o responsável.', 'Responder defensivamente diante de toda a equipe.', 'Ignorar críticas para preservar autoridade.', 'Transformar a crítica em medida disciplinar automática.'] },
  { number: 29, text: 'Antes de encerrar uma atividade, qual conferência é recomendada?', answers: ['Verificar pendências, registrar o resultado e informar a passagem.', 'Sair assim que a tarefa principal terminar.', 'Apagar anotações temporárias sem revisão.', 'Encerrar sem confirmar com a equipe.'] },
  { number: 30, text: 'Qual síntese representa uma atuação pronta para a CHOQUE?', answers: ['Disciplina, comunicação, respeito aos protocolos e responsabilidade.', 'Velocidade acima de qualquer procedimento.', 'Autonomia sem prestação de contas.', 'Aparência institucional sem registro das ações.'] },
]

function EvaluationReference({ notify, flow, setFlow, returnToRecruitment = false }: { notify?: (message: string) => void; flow: RecruitmentFlow; setFlow: Dispatch<SetStateAction<RecruitmentFlow>>; returnToRecruitment?: boolean }) {
  const navigate = useNavigate()
  const [questionIndex, setQuestionIndex] = useState(() => evaluationQuestions.findIndex((item) => item.number === 12))
  const [panel, setPanel] = useState<'none' | 'notifications' | 'settings'>('none')
  const question = evaluationQuestions[questionIndex]
  const selected = flow.evaluationAnswers[question.number]
  const progress = Math.round((question.number / 30) * 100)
  const choose = (letter: string) => setFlow((current) => ({ ...current, evaluationComplete: false, evaluationAnswers: { ...current.evaluationAnswers, [question.number]: letter } }))
  const previous = () => { if (questionIndex > 0) setQuestionIndex((current) => current - 1); else notify?.('Você já está na primeira questão do mock') }
  const next = () => {
    if (!selected) { notify?.('Selecione uma alternativa antes de continuar'); return }
    if (questionIndex < evaluationQuestions.length - 1) {
      notify?.(`Resposta ${selected} confirmada no mock`)
      setQuestionIndex((current) => current + 1)
      return
    }
    setFlow((current) => {
      const canReturnToReview = returnToRecruitment && current.maxStep >= 3
      return { ...current, evaluationComplete: true, step: canReturnToReview ? 4 : current.step, maxStep: canReturnToReview ? Math.max(current.maxStep, 4) : current.maxStep }
    })
    notify?.(`Resposta ${selected} confirmada · avaliação concluída no mock`)
    navigate(returnToRecruitment ? '/recrutamento' : '/recrutamento/enviado')
  }
  return <ReferenceFrame title="Avaliação" note="Imagem 1 · questão 12/30" notify={notify}><div className="evaluation-reference"><div className="evaluation-top"><Brand /><div className="evaluation-icons"><button className="icon-button" aria-label="Notificações" aria-pressed={panel === 'notifications'} onClick={() => setPanel(panel === 'notifications' ? 'none' : 'notifications')}><Bell size={18} /><span className="notification-badge">2</span></button><button className="icon-button" aria-label="Configurações" aria-pressed={panel === 'settings'} onClick={() => setPanel(panel === 'settings' ? 'none' : 'settings')}><Settings size={18} /></button><button className="icon-button" aria-label="Encerrar sessão" onClick={() => navigate('/landing')}><LockKeyhole size={18} /></button>{panel !== 'none' && <div className="evaluation-popover" role="status">{panel === 'notifications' ? '2 avisos locais para revisar.' : 'Preferências de demonstração disponíveis no menu central.'}</div>}</div></div><div className="progress-line"><strong>{question.number} <span>/ 30</span></strong><div aria-label={`${progress}% concluído`}><i style={{ width: `${progress}%` }} /></div><span>{progress}%</span></div><div className="evaluation-columns"><section className="question-panel"><h1><span>{question.number}.</span> {question.text}</h1><div className="answers">{question.answers.map((text, index) => { const letter = String.fromCharCode(65 + index); return <button type="button" key={letter} className={selected === letter ? 'answer selected' : 'answer'} aria-pressed={selected === letter} onClick={() => choose(letter)}><b>{letter}</b><span>{text}</span>{selected === letter && <Check size={18} />}</button> })}</div></section><aside className="info-panel"><h2><CircleDot size={17} /> INFORMAÇÃO</h2><p>Leia a situação com atenção e escolha a alternativa mais adequada de acordo com os princípios da CHOQUE.</p><div className="info-nav"><span>NAVEGAÇÃO</span><div><button type="button" className="button button--ghost" onClick={previous}><ChevronLeft size={14} /> Anterior</button><button type="button" className="button button--primary" onClick={next}>{questionIndex === evaluationQuestions.length - 1 ? 'Concluir' : 'Próxima'} <ChevronRight size={14} /></button></div></div></aside></div><button type="button" className="exit-link" onClick={() => navigate('/landing')}>↪ &nbsp; SAIR DA SIMULAÇÃO</button></div></ReferenceFrame>
}

function ApplicationReference({ notify }: { notify?: (message: string) => void }) {
  const [activeStage, setActiveStage] = useState(1)
  const stages = ['Candidatura recebida', 'Em análise', 'Entrevista', 'Resultado final']
  return <ReferenceFrame title="Candidatura enviada" note="Imagem 3 · estado de sucesso" notify={notify}><div className="application-reference"><div className="application-top"><Brand /><h1>CANDIDATURA ENVIADA</h1></div><div className="application-grid"><section className="success-panel"><div className="success-shield" aria-hidden="true"><CircleCheck size={74} /></div><h2>Sua candidatura foi enviada com sucesso!</h2><label>ID Candidato</label><strong className="candidate-id">CHQ-2026-00142</strong><span className="date-label">Data e hora</span><p>25/05/2026 <b>•</b> 21:47</p></section><aside className="timeline-panel"><h2>PRÓXIMAS ETAPAS</h2>{stages.map((label, index) => <button type="button" className={`timeline-item ${index < activeStage + 1 ? 'done' : ''} ${index === activeStage ? 'current' : ''}`} key={label} onClick={() => { setActiveStage(index); notify?.(`${label}: detalhe do estágio aberto no mock`) }}><span aria-hidden="true">{index < activeStage + 1 ? '✓' : '○'}</span><div><strong>{label}</strong>{index === activeStage && <small>{index === 1 ? 'Aguarde a análise da equipe responsável.' : 'Etapa selecionada para visualização.'}</small>}</div></button>)}</aside></div><div className="application-actions"><Link className="button button--ghost" to="/minhas-candidaturas">IR PARA MINHAS CANDIDATURAS</Link><Link className="button button--ghost" to="/landing">VOLTAR AO INÍCIO</Link></div></div></ReferenceFrame>
}

function MyApplicationsReference({ notify }: { notify?: (message: string) => void }) {
  const [withdrawn, setWithdrawn] = useState(false)
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false)
  const withdraw = () => {
    if (!confirmWithdrawal) { setConfirmWithdrawal(true); notify?.('Confirme novamente para retirar a candidatura local'); return }
    setWithdrawn(true)
    setConfirmWithdrawal(false)
    notify?.('Candidatura retirada apenas nesta simulação')
  }
  return <ReferenceFrame title="Minhas candidaturas" note="Acompanhamento e ações do candidato" notify={notify}><div className="candidate-center"><header className="candidate-center-header"><Brand /><div><span className="eyebrow green-text">PORTAL DO CANDIDATO</span><h1>MINHAS CANDIDATURAS</h1><p>Acompanhe a análise e gerencie ações disponíveis nesta sessão simulada.</p></div><Link className="outline-button" to="/landing">VOLTAR AO PORTAL</Link></header><div className="candidate-center-grid"><aside className="candidate-application-list" aria-label="Lista de candidaturas"><span className="eyebrow">REGISTROS</span><button type="button" className="selected" aria-current="true" onClick={() => notify?.('Candidatura CHQ-2026-00142 selecionada')}><span><strong>CHQ-2026-00142</strong><small>Recrutamento geral · 25/05/2026</small></span><span className={`candidate-state ${withdrawn ? 'candidate-state--muted' : ''}`}>{withdrawn ? 'Retirada' : 'Em análise'}</span></button><div className="candidate-list-empty"><FileClock size={17} /><span><strong>Nenhum outro processo</strong><small>Novas inscrições aparecerão aqui.</small></span></div></aside><section className="candidate-application-detail"><div className="candidate-detail-heading"><div><span className="eyebrow">CANDIDATURA SELECIONADA</span><h2>CHQ-2026-00142</h2></div><span className={`candidate-state ${withdrawn ? 'candidate-state--muted' : ''}`}>{withdrawn ? 'Retirada' : 'Em análise'}</span></div>{withdrawn ? <div className="candidate-withdrawn" role="status"><CircleCheck size={24} /><div><strong>Retirada registrada no mock</strong><p>Nenhum dado real foi alterado. Você pode voltar ao portal público ou iniciar uma nova simulação.</p></div></div> : <><div className="candidate-detail-facts"><span>Campanha<strong>Recrutamento geral</strong></span><span>Enviada em<strong>25/05/2026 · 21:47</strong></span><span>Próxima etapa<strong>Análise da equipe</strong></span></div><div className="candidate-progress" aria-label="Progresso da candidatura"><span className="done"><i><Check size={12} /></i><strong>Recebida</strong><small>Concluída</small></span><span className="current"><i>2</i><strong>Em análise</strong><small>Etapa atual</small></span><span><i>3</i><strong>Entrevista</strong><small>Aguardando</small></span><span><i>4</i><strong>Resultado</strong><small>Aguardando</small></span></div>{confirmWithdrawal && <div className="candidate-warning" role="alert"><AlertTriangle size={17} /><div><strong>Confirmar retirada?</strong><p>Esta ação encerra apenas o registro local desta demonstração.</p></div></div>}<div className="candidate-detail-actions"><ActionButtonLike onClick={() => { setConfirmWithdrawal(false); notify?.('Status atualizado no estado local') }}>ATUALIZAR STATUS</ActionButtonLike>{confirmWithdrawal && <button type="button" className="button button--ghost" onClick={() => setConfirmWithdrawal(false)}>CANCELAR</button>}<button type="button" className="button button--danger" onClick={withdraw}>{confirmWithdrawal ? 'CONFIRMAR RETIRADA' : 'RETIRAR CANDIDATURA'}</button></div></>}</section></div></div></ReferenceFrame>
}

function ActionButtonLike({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="button button--ghost" onClick={onClick}>{children}</button>
}

export default App
