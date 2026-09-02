import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleDot,
  Clock3,
  Download,
  Edit3,
  Eye,
  FileClock,
  FileText,
  Filter,
  Flag,
  Gauge,
  GitBranch,
  History,
  KeyRound,
  Layers3,
  ListFilter,
  LockKeyhole,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Timer,
  Trash2,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { FunctionEntry } from "../data/functionMap";
import { portalAdapter } from "../adapters";
import { useModalFocus } from "../hooks/useModalFocus";
import { MockWorkspace } from "./MockWorkspace";

type Props = { item: FunctionEntry; notify?: (message: string) => void };
type Tone = "good" | "warn" | "danger" | "muted" | "info";
type ViewState = "ready" | "loading" | "empty" | "error" | "permission";

type Person = {
  id: string;
  name: string;
  rank: string;
  unit: string;
  status: string;
  call: string;
  hours: string;
  score: number;
  initials: string;
};

type QueueRecord = {
  id: string;
  title: string;
  owner: string;
  meta: string;
  status: string;
  tone: Tone;
  age: string;
  detail: string;
};

const people: Person[] = [
  {
    id: "BGR-0142",
    name: "João Silva",
    rank: "Cabo",
    unit: "Patrulha Alfa",
    status: "Em serviço",
    call: "ALFA-02",
    hours: "38h 12m",
    score: 92,
    initials: "JS",
  },
  {
    id: "BGR-0188",
    name: "Ana Costa",
    rank: "3º Sargento",
    unit: "Instrutores",
    status: "Disponível",
    call: "DELTA-01",
    hours: "31h 04m",
    score: 88,
    initials: "AC",
  },
  {
    id: "BGR-0201",
    name: "Lucas Alves",
    rank: "Soldado",
    unit: "Formação Bravo",
    status: "Em treinamento",
    call: "BRAVO-04",
    hours: "24h 48m",
    score: 74,
    initials: "LA",
  },
  {
    id: "BGR-0093",
    name: "Marina Reis",
    rank: "1º Sargento",
    unit: "Reserva",
    status: "Ausente",
    call: "—",
    hours: "18h 20m",
    score: 61,
    initials: "MR",
  },
  {
    id: "BGR-0214",
    name: "Rafael Nunes",
    rank: "Cabo",
    unit: "Patrulha Charlie",
    status: "Em serviço",
    call: "CHARLIE-03",
    hours: "42h 08m",
    score: 96,
    initials: "RN",
  },
  {
    id: "BGR-0167",
    name: "Bianca Moura",
    rank: "Soldado",
    unit: "Formação Alfa",
    status: "Suspenso",
    call: "—",
    hours: "12h 40m",
    score: 48,
    initials: "BM",
  },
];

const patrols = [
  {
    id: "PTR-2405",
    name: "Patrulha Alfa",
    commander: "Cabo João Silva",
    members: 8,
    elapsed: "02h 18m",
    state: "Em andamento",
    tone: "good" as Tone,
    route: "Setor norte · Canal 02",
  },
  {
    id: "PTR-2404",
    name: "Patrulha Bravo",
    commander: "3º Sgt. Ana Costa",
    members: 6,
    elapsed: "00h 44m",
    state: "Aguardando relatório",
    tone: "warn" as Tone,
    route: "Setor leste · Canal 04",
  },
  {
    id: "PTR-2403",
    name: "Patrulha Charlie",
    commander: "Cabo Rafael Nunes",
    members: 5,
    elapsed: "03h 02m",
    state: "Finalizada",
    tone: "muted" as Tone,
    route: "Setor sul · Canal 01",
  },
];

const formations = [
  {
    label: "ALFA",
    count: "8 / 8",
    state: "Pronta",
    value: 100,
    commander: "Cabo João Silva",
    next: "Setor norte · Canal 02",
  },
  {
    label: "BRAVO",
    count: "6 / 8",
    state: "Aguardando",
    value: 75,
    commander: "3º Sgt. Ana Costa",
    next: "Completar 2 vagas antes de 19:30",
  },
  {
    label: "CHARLIE",
    count: "5 / 6",
    state: "Pronta",
    value: 83,
    commander: "Cabo Rafael Nunes",
    next: "Setor sul · Canal 01",
  },
  {
    label: "RESERVA",
    count: "4 / 12",
    state: "Reserva",
    value: 33,
    commander: "Comando",
    next: "Acionamento sob demanda",
  },
];

type CampaignConfig = {
  start: string;
  end: string;
  capacity: number;
  limit: number;
  waitlist: boolean;
  evaluation: boolean;
};

const defaultCampaignConfig: CampaignConfig = {
  start: "2026-08-01",
  end: "2026-09-30",
  capacity: 48,
  limit: 240,
  waitlist: true,
  evaluation: true,
};

type FormQuestion = {
  id: string;
  title: string;
  type: string;
  required: boolean;
  active: boolean;
};

const queueBySlug: Record<string, QueueRecord[]> = {
  requests: [
    {
      id: "SOL-0192",
      title: "Ausência programada",
      owner: "João Silva",
      meta: "24–26 ago · efetivo",
      status: "Pendente",
      tone: "warn",
      age: "há 18 min",
      detail: "Solicitação de afastamento para o próximo ciclo operacional.",
    },
    {
      id: "SOL-0187",
      title: "Correção de horas",
      owner: "Ana Costa",
      meta: "12h 20m → 14h 20m",
      status: "Em análise",
      tone: "info",
      age: "há 42 min",
      detail: "Ajuste de ponto aguardando validação do comando.",
    },
    {
      id: "SOL-0181",
      title: "Entrada na reserva",
      owner: "Lucas Alves",
      meta: "Unidade Bravo",
      status: "Aprovada",
      tone: "good",
      age: "ontem",
      detail: "Movimentação aprovada e pronta para sincronização.",
    },
    {
      id: "SOL-0174",
      title: "Desligamento voluntário",
      owner: "Marina Reis",
      meta: "Motivo registrado",
      status: "Negada",
      tone: "danger",
      age: "ontem",
      detail: "Solicitação devolvida para complementação de evidências.",
    },
  ],
  "inbox-tickets": [
    {
      id: "TCK-441",
      title: "Transferência de unidade",
      owner: "João Silva",
      meta: "Prioridade alta · privado",
      status: "Aguardando decisão",
      tone: "warn",
      age: "há 6 min",
      detail:
        "Membro solicita transferência e anexou justificativa operacional.",
    },
    {
      id: "TCK-438",
      title: "Denúncia privada",
      owner: "Canal confidencial",
      meta: "Prioridade crítica",
      status: "Em revisão",
      tone: "danger",
      age: "há 21 min",
      detail: "Caso protegido com transcript e cadeia de acesso restrita.",
    },
    {
      id: "TCK-429",
      title: "Dúvida de recrutamento",
      owner: "Marina Oliveira",
      meta: "Prioridade normal",
      status: "Aberto",
      tone: "info",
      age: "há 1 h",
      detail: "Candidata pergunta sobre a próxima etapa do processo.",
    },
  ],
  "recruits-admin": [
    {
      id: "CHQ-2026-00142",
      title: "Marina Oliveira",
      owner: "Fila pública",
      meta: "Fase 3 / 5 · 82%",
      status: "Em análise",
      tone: "info",
      age: "há 14 min",
      detail: "Avaliação teórica concluída; entrevista ainda não agendada.",
    },
    {
      id: "CHQ-2026-00138",
      title: "Pedro Lima",
      owner: "Banca Alfa",
      meta: "Entrevista · 28/08",
      status: "Agendada",
      tone: "warn",
      age: "há 2 h",
      detail: "Entrevista confirmada com dois avaliadores.",
    },
    {
      id: "CHQ-2026-00131",
      title: "Rafaela Souza",
      owner: "Comando",
      meta: "Resultado · 94%",
      status: "Aprovada",
      tone: "good",
      age: "ontem",
      detail: "Decisão final registrada, aguardando confirmação humana.",
    },
    {
      id: "CHQ-2026-00119",
      title: "Igor Martins",
      owner: "Sistema",
      meta: "Identidade divergente",
      status: "Bloqueada",
      tone: "danger",
      age: "há 2 d",
      detail: "ID Discord não corresponde ao identificador informado.",
    },
  ],
  "officer-candidacies": [
    {
      id: "OF-026",
      title: "Ana Costa",
      owner: "Banca de oficialato",
      meta: "Dossiê 86%",
      status: "Em banca",
      tone: "info",
      age: "há 38 min",
      detail: "Questionário e histórico elegíveis para parecer.",
    },
    {
      id: "OF-024",
      title: "Rafael Nunes",
      owner: "Comando",
      meta: "Parecer final",
      status: "Recomendado",
      tone: "good",
      age: "ontem",
      detail: "Banca recomenda promoção após entrevista e mérito.",
    },
    {
      id: "OF-021",
      title: "Bianca Moura",
      owner: "Revisão disciplinar",
      meta: "Pendência documental",
      status: "Pendente",
      tone: "warn",
      age: "há 3 d",
      detail: "A candidatura depende de atualização de qualificação.",
    },
  ],
  registration: [
    {
      id: "REG-8831",
      title: "Lucas Alves",
      owner: "Entrada CHOQUE",
      meta: "2 achados · OCR",
      status: "Em revisão",
      tone: "warn",
      age: "há 9 min",
      detail: "Registro aguarda decisão sobre divergência de identidade.",
    },
    {
      id: "REG-8828",
      title: "Marina Oliveira",
      owner: "Entrada CHOQUE",
      meta: "Sem divergências",
      status: "Aprovado",
      tone: "good",
      age: "há 1 h",
      detail: "Registro validado e liberado para a próxima etapa.",
    },
    {
      id: "REG-8814",
      title: "Igor Martins",
      owner: "Entrada CHOQUE",
      meta: "Dados incompletos",
      status: "Pendente",
      tone: "warn",
      age: "ontem",
      detail: "Falta confirmação do Discord ID informado.",
    },
  ],
  "tags-identity": [
    {
      id: "TAG-118",
      title: "João Silva",
      owner: "CHOQUE / BGR",
      meta: "Tag operacional",
      status: "Aguardando confirmação",
      tone: "warn",
      age: "há 12 min",
      detail: "Solicitação criada pelo membro e aguardando conferência.",
    },
    {
      id: "TAG-114",
      title: "Ana Costa",
      owner: "CHOQUE / BGR",
      meta: "Tag de instrutor",
      status: "Concluída",
      tone: "good",
      age: "ontem",
      detail: "Identidade confirmada e vínculo aplicado no mock.",
    },
    {
      id: "TAG-109",
      title: "Lucas Alves",
      owner: "Divergência de ID",
      meta: "Discord ↔ cadastro",
      status: "Revisão necessária",
      tone: "danger",
      age: "há 2 d",
      detail: "Dois identificadores competem pelo mesmo registro.",
    },
  ],
  "special-units": [
    {
      id: "UN-07",
      title: "Unidade Tática",
      owner: "Comando operacional",
      meta: "12 / 16 vagas",
      status: "Aberta",
      tone: "good",
      age: "atualizado hoje",
      detail: "Candidaturas abertas para membros qualificados.",
    },
    {
      id: "UN-03",
      title: "Instrutores",
      owner: "Formação",
      meta: "8 membros",
      status: "Ativa",
      tone: "good",
      age: "atualizado ontem",
      detail: "Unidade responsável pelo catálogo e pelas turmas.",
    },
    {
      id: "UN-01",
      title: "Comando",
      owner: "Acesso restrito",
      meta: "4 membros",
      status: "Restrita",
      tone: "warn",
      age: "atualizado há 2 d",
      detail: "Atribuição exige decisão do nível superior.",
    },
  ],
  "tickets-operations": [
    {
      id: "CFG-TCK-14",
      title: "Canal de atendimento geral",
      owner: "#atendimento-choque",
      meta: "Categoria Geral · SLA 30 min",
      status: "Publicado",
      tone: "good",
      age: "atualizado há 8 min",
      detail:
        "Canal de entrada com triagem, prioridade e atribuição automática simuladas.",
    },
    {
      id: "CFG-TCK-11",
      title: "Fluxo disciplinar privado",
      owner: "#comando-confidencial",
      meta: "Acesso Comando · transcript protegido",
      status: "Em revisão",
      tone: "warn",
      age: "atualizado há 2 h",
      detail:
        "Configuração de ticket sensível aguardando revisão das permissões locais.",
    },
    {
      id: "CFG-TCK-08",
      title: "Automação de encerramento",
      owner: "Worker local",
      meta: "Após 72h sem interação",
      status: "Ativa",
      tone: "good",
      age: "atualizado ontem",
      detail:
        "Regra demonstrativa que encerra tickets inativos e preserva sua trilha visual.",
    },
    {
      id: "CFG-TCK-03",
      title: "Categoria de recrutamento",
      owner: "#recrutamento",
      meta: "Formulário vinculado · prioridade normal",
      status: "Rascunho",
      tone: "info",
      age: "atualizado há 3 d",
      detail:
        "Categoria isolada para dúvidas e acompanhamento de candidaturas.",
    },
  ],
};

const caseRecords: QueueRecord[] = [
  {
    id: "DSP-077",
    title: "Advertência formal",
    owner: "BGR-0142 · João Silva",
    meta: "Conduta operacional",
    status: "Ativa",
    tone: "danger",
    age: "há 2 h",
    detail: "Medida ativa com revisão prevista para 30/08.",
  },
  {
    id: "DSP-071",
    title: "Ocorrência registrada",
    owner: "BGR-0201 · Lucas Alves",
    meta: "Comunicação",
    status: "Arquivada",
    tone: "muted",
    age: "há 4 d",
    detail: "Registro encerrado após orientação e acompanhamento.",
  },
  {
    id: "DSP-064",
    title: "Suspensão agendada",
    owner: "BGR-0093 · Marina Reis",
    meta: "Cumprimento em 02/09",
    status: "Programada",
    tone: "warn",
    age: "há 6 d",
    detail: "Período programado com responsável e evidências anexadas.",
  },
  {
    id: "DSP-058",
    title: "Reconhecimento de conduta",
    owner: "BGR-0214 · Rafael Nunes",
    meta: "Registro positivo",
    status: "Concluída",
    tone: "good",
    age: "há 8 d",
    detail: "Nota positiva vinculada ao histórico funcional.",
  },
];

function toneClass(tone: Tone) {
  return `domain-tone domain-tone--${tone}`;
}
function statusTone(value: string): Tone {
  if (
    /aprov|conclu|ativo|dispon|pronta|aberta|online|normal|elegível|recomend|confirmad|reservad/i.test(
      value,
    )
  )
    return "good";
  if (/negad|bloque|crít|suspens|advert|diverg|erro/i.test(value))
    return "danger";
  if (
    /pend|aguard|anális|ausente|program|restrit|revis|degrad|lotad/i.test(value)
  )
    return "warn";
  return "muted";
}

function downloadArtifact(
  filename: string,
  content: string,
  type = "application/json;charset=utf-8",
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function useSurfaceController(notify?: (message: string) => void) {
  const [viewState, setViewState] = useState<ViewState>("ready");
  const [feedback, setFeedback] = useState<"idle" | "success">("idle");
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );
  const run = (label: string, nextState: ViewState = "ready") => {
    if (timer.current) window.clearTimeout(timer.current);
    setViewState("loading");
    setFeedback("idle");
    timer.current = window.setTimeout(() => {
      setViewState(nextState);
      setFeedback(nextState === "ready" ? "success" : "idle");
      notify?.(`${label}: simulação concluída`);
    }, 360);
  };
  return { viewState, setViewState, feedback, run };
}

function SurfaceHeader({
  kicker,
  title,
  description,
  actions,
  status = "MOCK LOCAL",
}: {
  kicker: string;
  title: string;
  description: string;
  actions?: ReactNode;
  status?: string;
}) {
  return (
    <div className="domain-header">
      <div>
        <span className="eyebrow">{kicker}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="domain-header-right">
        <span className="domain-live">
          <i /> {status}
        </span>
        {actions && <div className="domain-header-actions">{actions}</div>}
      </div>
    </div>
  );
}

function MetricStrip({
  metrics,
}: {
  metrics: Array<{
    label: string;
    value: string;
    detail: string;
    tone?: Tone;
    icon?: ReactNode;
  }>;
}) {
  return (
    <div className="domain-metrics">
      {metrics.map((metric) => (
        <div
          className={`domain-metric ${metric.tone ? toneClass(metric.tone) : ""}`}
          key={metric.label}
        >
          <div className="domain-metric-top">
            <span>{metric.icon}</span>
            <small>{metric.label}</small>
          </div>
          <strong>{metric.value}</strong>
          <em>{metric.detail}</em>
        </div>
      ))}
    </div>
  );
}

function ActionButton({
  children,
  onClick,
  primary = false,
  danger = false,
  disabled = false,
  title,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  title?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel}
      disabled={disabled}
      className={`domain-button ${primary ? "domain-button--primary" : ""} ${danger ? "domain-button--danger" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const tabDescriptions: Record<string, string> = {
  "Mapa tático": "Cobertura, canais e posição das formações em operação.",
  "Fila de equipes": "Composição, prioridade e pendências para despacho.",
  Relatórios: "Entregas, evidências e prazos do ciclo operacional.",
  "Visão operacional": "Resumo de disponibilidade e cobertura do turno.",
  Formações: "Equipes prontas, incompletas e aguardando reserva.",
  Reservas: "Efetivo de contingência disponível para acionamento.",
  "Próximas turmas": "Agenda semanal com vagas, horários e instrutores.",
  Catálogo: "Cursos publicados e turmas abertas para inscrição.",
  "Minhas inscrições": "Inscrições do perfil e próximos compromissos.",
  Histórico: "Registros concluídos, certificados e decisões anteriores.",
  Campanha: "Janela atual, capacidade e publicação do ingresso.",
  Recursos: "Canais, materiais e responsáveis pela campanha.",
  Elegibilidade: "Critérios ativos para aceitar novas candidaturas.",
  Configuração: "Parâmetros ativos e valores editáveis do módulo.",
  Rubrica: "Pesos e critérios usados no parecer assistido.",
  Contexto: "Fontes de contexto permitidas para a análise.",
  Qualidade: "Amostra revisada, concordância e reanálises humanas.",
  "Bloqueios ativos": "Impedimentos vigentes e validade de cada registro.",
  Jobs: "Fila de reconciliação, tentativas e resultado dos jobs.",
  Divergências: "Diferenças entre estado observado e estado desejado.",
  Mapeamentos: "Vínculos de cargos, patentes e perfis de acesso.",
  "Postura de segurança": "Risco consolidado e controles atualmente ativos.",
  Sessões: "Acessos recentes, origem e possibilidade de revogação.",
  "Matriz RBAC": "Cobertura de permissões por perfil operacional.",
  Eventos: "Incidentes, sinais e evidências de segurança.",
  Módulos: "Estado de execução e impacto dos módulos dependentes.",
  Dependências: "Relações entre serviços antes de uma alteração.",
  Incidentes: "Ocorrências de manutenção e recuperação do ambiente.",
  Grupos: "Estrutura de blocos e organização do formulário.",
  Perguntas: "Itens, pesos e obrigatoriedade da avaliação.",
  Entrevista: "Roteiro, banca e disponibilidade para entrevistas.",
  Prévia: "Render final antes de publicar uma nova versão.",
  Regras: "Políticas e critérios aplicados ao fluxo.",
};

function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[];
  active: number;
  onChange: (index: number) => void;
}) {
  const activeLabel = tabs[active] ?? tabs[0] ?? "";
  const focusTab = (index: number) => {
    const button = document.querySelector<HTMLButtonElement>(
      `[data-domain-tab="${index}"]`,
    );
    button?.focus();
  };
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      ![
        "ArrowRight",
        "ArrowDown",
        "ArrowLeft",
        "ArrowUp",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index +
              (event.key === "ArrowRight" || event.key === "ArrowDown"
                ? 1
                : -1) +
              tabs.length) %
            tabs.length;
    onChange(next);
    window.requestAnimationFrame(() => focusTab(next));
  };
  return (
    <>
      <div
        className="domain-tabs"
        role="tablist"
        aria-label="Seções da superfície"
      >
        {tabs.map((tab, index) => (
          <button
            type="button"
            role="tab"
            id={`domain-tab-${index}`}
            data-domain-tab={index}
            aria-controls="domain-tab-panel"
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            className={active === index ? "active" : ""}
            key={tab}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onClick={() => onChange(index)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div
        id="domain-tab-panel"
        role="tabpanel"
        aria-labelledby={`domain-tab-${active}`}
        className="domain-tab-context"
        aria-live="polite"
      >
        <span>RECORTE ATIVO</span>
        <strong>{activeLabel}</strong>
        <p>
          {tabDescriptions[activeLabel] ??
            `Visualização ${activeLabel.toLowerCase()} da superfície.`}
        </p>
      </div>
    </>
  );
}

function FilterBar({
  query,
  setQuery,
  placeholder,
  filters,
  activeFilter,
  setActiveFilter,
  sort,
  setSort,
}: {
  query: string;
  setQuery: (value: string) => void;
  placeholder: string;
  filters?: string[];
  activeFilter?: string;
  setActiveFilter?: (value: string) => void;
  sort?: string;
  setSort?: (value: string) => void;
}) {
  return (
    <div className="domain-filterbar">
      <label className="domain-search">
        <Search size={14} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Limpar busca"
          >
            <X size={13} />
          </button>
        )}
      </label>
      {filters && setActiveFilter && (
        <div className="domain-filter-chips">
          {filters.map((filter) => (
            <button
              type="button"
              aria-pressed={activeFilter === filter}
              className={activeFilter === filter ? "active" : ""}
              key={filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      )}
      {sort && setSort && (
        <label className="domain-select">
          <SlidersHorizontal size={13} />
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Ordenar resultados"
          >
            <option value="recent">Mais recentes</option>
            <option value="name">Nome / título</option>
            <option value="status">Status</option>
          </select>
          <ChevronDown size={13} />
        </label>
      )}
    </div>
  );
}

function StateToolbar({
  state,
  setState,
}: {
  state: ViewState;
  setState: (value: ViewState) => void;
}) {
  const labels: Array<[ViewState, string]> = [
    ["ready", "Pronto"],
    ["loading", "Loading"],
    ["empty", "Vazio"],
    ["error", "Erro"],
    ["permission", "Acesso"],
  ];
  return (
    <div className="domain-state-toolbar">
      <span>
        <CircleDot size={12} /> VALIDAR ESTADOS
      </span>
      {labels.map(([value, label]) => (
        <button
          type="button"
          aria-pressed={state === value}
          className={state === value ? "active" : ""}
          key={value}
          onClick={() => setState(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function StateGate({
  state,
  onRetry,
  onClear,
  children,
}: {
  state: ViewState;
  onRetry: () => void;
  onClear: () => void;
  children: ReactNode;
}) {
  if (state === "loading")
    return (
      <div className="domain-state-panel">
        <RefreshCw className="spin" size={25} />
        <strong>Sincronizando fixture local</strong>
        <span>Os dados da superfície estão sendo atualizados.</span>
      </div>
    );
  if (state === "empty")
    return (
      <div className="domain-state-panel">
        <Archive size={25} />
        <strong>Nenhum resultado disponível</strong>
        <span>Limpe os filtros ou altere o período para continuar.</span>
        <ActionButton onClick={onClear}>Limpar filtros</ActionButton>
      </div>
    );
  if (state === "error")
    return (
      <div className="domain-state-panel domain-state-panel--error">
        <AlertTriangle size={25} />
        <strong>Falha ao carregar a superfície</strong>
        <span>
          O cenário está offline de propósito para validar recuperação.
        </span>
        <ActionButton onClick={onRetry}>Tentar novamente</ActionButton>
      </div>
    );
  if (state === "permission")
    return (
      <div className="domain-state-panel domain-state-panel--permission">
        <LockKeyhole size={25} />
        <strong>Acesso condicionado ao perfil</strong>
        <span>Esta ação exige Comando ou Administrador no sistema real.</span>
        <ActionButton onClick={onClear}>Trocar perfil demo</ActionButton>
      </div>
    );
  return <>{children}</>;
}

function DetailDrawer({
  title,
  kicker,
  onClose,
  children,
  actions,
}: {
  title: string;
  kicker: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const drawerRef = useModalFocus<HTMLElement>(onClose);
  return (
    <div
      className="domain-drawer-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        ref={drawerRef}
        className="domain-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="domain-drawer-title"
      >
        <button
          type="button"
          className="domain-drawer-close"
          onClick={onClose}
          aria-label="Fechar painel de detalhes"
        >
          <X size={17} />
        </button>
        <span className="eyebrow">{kicker}</span>
        <h2 id="domain-drawer-title">{title}</h2>
        <div className="domain-drawer-body">{children}</div>
        {actions && <div className="domain-drawer-actions">{actions}</div>}
      </aside>
    </div>
  );
}

function PersonAvatar({
  person,
  large = false,
}: {
  person: Person;
  large?: boolean;
}) {
  return (
    <span className={`person-avatar ${large ? "person-avatar--large" : ""}`}>
      {person.initials}
    </span>
  );
}
function MiniBars({
  values,
  tone = "good" as Tone,
}: {
  values: number[];
  tone?: Tone;
}) {
  return (
    <div
      className={`mini-bars ${toneClass(tone)}`}
      aria-label="Tendência simulada"
    >
      {values.map((value, index) => (
        <i key={`${value}-${index}`} style={{ height: `${value}%` }} />
      ))}
    </div>
  );
}
function ProgressBar({
  value,
  tone = "good" as Tone,
}: {
  value: number;
  tone?: Tone;
}) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div
      className="domain-progress"
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${safeValue}% concluído`}
    >
      <i className={toneClass(tone)} style={{ width: `${safeValue}%` }} />
      <span>{value}%</span>
    </div>
  );
}

function DomainIntro({
  item,
  children,
}: {
  item: FunctionEntry;
  children: ReactNode;
}) {
  return (
    <div className="domain-surface">
      <div className="domain-source-line">
        <span>
          <GitBranch size={12} /> ADAPTER {portalAdapter.mode.toUpperCase()}{" "}
          LOCAL
        </span>
        <span>{item.sourceModules.length} fontes do sistema mapeadas</span>
        <span className="domain-source-status">
          <i /> somente leitura · sem chamadas externas
        </span>
      </div>
      {children}
    </div>
  );
}

/**
 * The operational surfaces are intentionally stateful even in the isolated lab.
 * They model the decisions a future API adapter will hydrate: selecting a patrol,
 * reserving a formation and opening a member dossier all have an explicit visual
 * destination instead of ending in a notification only.
 */
function OperationsSurfaceEnhanced({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [tab, setTab] = useState(item.slug === "patrols" ? 0 : 0);
  const [availability, setAvailability] = useState("Todos");
  const [selectedPatrol, setSelectedPatrol] = useState<
    (typeof patrols)[number] | null
  >(null);
  const [selectedFormation, setSelectedFormation] = useState<
    (typeof formations)[number] | null
  >(null);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [selectedCoveragePoint, setSelectedCoveragePoint] = useState<
    number | null
  >(null);
  const [reserved, setReserved] = useState(false);
  const [inQueue, setInQueue] = useState(false);
  const [availabilityOverrides, setAvailabilityOverrides] = useState<
    Record<string, string>
  >({});
  const [reviewedPatrols, setReviewedPatrols] = useState<string[]>([]);
  const [reservedFormations, setReservedFormations] = useState<string[]>([]);
  const [patrolExported, setPatrolExported] = useState(false);
  const [operationFeedback, setOperationFeedback] = useState("");
  useEffect(() => {
    setOperationFeedback("");
  }, [selectedPatrol?.id, selectedFormation?.label, selectedPerson?.id]);
  const displayPeople = people.map((person) => ({
    ...person,
    status: availabilityOverrides[person.id] ?? person.status,
  }));
  const filteredPeople = displayPeople.filter(
    (person) => availability === "Todos" || person.status === availability,
  );
  const displayFormations = formations.map((formation) =>
    reservedFormations.includes(formation.label)
      ? {
          ...formation,
          state: "Reservada",
          value: 100,
          next: "Reserva confirmada para o próximo despacho",
        }
      : formation,
  );
  const queuedPatrols = reserved ? patrols.slice(1) : patrols;
  const patrolTabs = ["Mapa tático", "Fila de equipes", "Relatórios"];
  const readinessTabs =
    item.slug === "readiness"
      ? ["Visão operacional", "Formações", "Reservas"]
      : ["Visão operacional", "Formações", "Histórico"];
  const tabs = item.slug === "patrols" ? patrolTabs : readinessTabs;
  const title =
    item.slug === "readiness"
      ? "Prontidão por formação"
      : item.slug === "patrols"
        ? "Operação em andamento"
        : "Quem está em serviço agora";
  const description =
    item.slug === "readiness"
      ? "Monte equipes a partir da disponibilidade do efetivo e das regras de escala."
      : item.slug === "patrols"
        ? "Acompanhe patrulhas, comandantes, canais e pendências de relatório em um só lugar."
        : "Presença, call e duração do turno com atualização contínua para o comando.";
  const openQueue = () => {
    setSelectedCoveragePoint(null);
    if (item.slug === "patrols") {
      setTab(1);
      setSelectedPatrol(null);
      setSelectedFormation(null);
      setSelectedPerson(null);
      notify?.("Fila operacional aberta");
    } else if (item.slug === "readiness") {
      setTab(1);
      setSelectedPatrol(null);
      setSelectedPerson(null);
      setSelectedFormation(displayFormations[1]);
      notify?.("Formações abertas para revisão");
    } else {
      setSelectedPatrol(null);
      setSelectedFormation(null);
      setSelectedPerson(filteredPeople[0] ?? null);
      notify?.("Diretório de membros ativos aberto");
    }
  };
  const openPrimary = () => {
    if (item.slug === "patrols") {
      setInQueue((current) => !current);
      setTab(1);
      notify?.(
        inQueue
          ? "Você saiu da fila operacional no mock"
          : "Você entrou na fila operacional no mock",
      );
      return;
    }
    setSelectedCoveragePoint(null);
    if (item.slug === "readiness") {
      setTab(0);
      setSelectedPatrol(null);
      setSelectedFormation(null);
      setSelectedPerson(filteredPeople[0] ?? null);
      notify?.("Disponibilidade individual aberta no mock");
      return;
    }
    setSelectedPatrol(null);
    setSelectedFormation(null);
    setSelectedPerson(filteredPeople[0] ?? null);
    notify?.("Membros ativos abertos no mock");
  };
  const updateSelectedAvailability = () => {
    if (!selectedPerson) return;
    const nextStatus =
      selectedPerson.status === "Em serviço" ? "Disponível" : "Em serviço";
    setAvailabilityOverrides((current) => ({
      ...current,
      [selectedPerson.id]: nextStatus,
    }));
    setSelectedPerson({ ...selectedPerson, status: nextStatus });
    setOperationFeedback("Disponibilidade atualizada");
    notify?.(`Disponibilidade de ${selectedPerson.name} atualizada no mock`);
  };
  const exportPatrolReport = () => {
    const rows = [
      ["Patrulha", "Estado", "Comandante", "Membros", "Duração"],
      ...patrols.map((patrol) => [
        patrol.name,
        patrol.state,
        patrol.commander,
        String(patrol.members),
        patrol.elapsed,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "choque-patrulhas-turno.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setPatrolExported(true);
    notify?.("Relatório operacional exportado no mock");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker={`OPERAÇÃO · ${item.slug === "patrols" ? "CENTRAL DE PATRULHAS" : "PRONTIDÃO"}`}
        title={title}
        description={description}
        status="GATEWAY MOCK / ONLINE"
        actions={
          <>
            <ActionButton onClick={() => run("Presença atualizada")}>
              <RefreshCw size={13} /> Atualizar
            </ActionButton>
            <ActionButton primary onClick={openPrimary}>
              <Plus size={13} />{" "}
              {item.slug === "patrols"
                ? inQueue
                  ? "Sair da fila"
                  : "Entrar na fila"
                : item.slug === "readiness"
                  ? "Definir disponibilidade"
                  : (item.actions[0] ?? "Ver membros ativos")}
            </ActionButton>
          </>
        }
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <MetricStrip
        metrics={
          item.slug === "patrols"
            ? [
                {
                  label: "Patrulhas ativas",
                  value: "03",
                  detail: "+1 desde 18:00",
                  tone: "good",
                  icon: <Shield size={14} />,
                },
                {
                  label: "Na fila",
                  value: reserved ? "13" : "14",
                  detail: reserved ? "1 prioritário" : "2 prioritários",
                  tone: "warn",
                  icon: <Users size={14} />,
                },
                {
                  label: "Tempo médio",
                  value: "02h 18m",
                  detail: "últimas 24h",
                  icon: <Clock3 size={14} />,
                },
                {
                  label: "Relatórios",
                  value: reviewedPatrols.includes("PTR-2404") ? "100%" : "92%",
                  detail: reviewedPatrols.includes("PTR-2404")
                    ? "todas as pendências revisadas"
                    : "no prazo",
                  tone: "good",
                  icon: <FileText size={14} />,
                },
              ]
            : [
                {
                  label: "Disponíveis",
                  value: "38",
                  detail: "+6 hoje",
                  tone: "good",
                  icon: <CircleCheck size={14} />,
                },
                {
                  label: "Em serviço",
                  value: "24",
                  detail: "8 formações",
                  tone: "good",
                  icon: <Users size={14} />,
                },
                {
                  label: "Indisponíveis",
                  value: "07",
                  detail: "revisar escala",
                  tone: "warn",
                  icon: <Pause size={14} />,
                },
                {
                  label: "Cobertura",
                  value: "86%",
                  detail: "meta 80%",
                  tone: "good",
                  icon: <Gauge size={14} />,
                },
              ]
        }
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Nova tentativa")}
        onClear={() => setViewState("ready")}
      >
        {item.slug === "patrols" ? (
          <div className="operations-grid" data-surface="operations">
            {tab === 0 && (
              <>
                <section className="domain-panel patrol-board">
                  <div className="domain-panel-heading">
                    <div>
                      <span className="eyebrow">LIVE BOARD</span>
                      <h3>Patrulhas e canais</h3>
                    </div>
                    <span className="domain-live">
                      <i /> ao vivo
                    </span>
                  </div>
                  <div className="patrol-list">
                    {patrols.map((patrol) => (
                      <button
                        type="button"
                        className={`patrol-card ${selectedPatrol?.id === patrol.id ? "selected" : ""}`}
                        key={patrol.id}
                        onClick={() => {
                          setSelectedCoveragePoint(null);
                          setSelectedFormation(null);
                          setSelectedPerson(null);
                          setSelectedPatrol(patrol);
                        }}
                      >
                        <div className="patrol-card-top">
                          <span
                            className={`status-badge ${toneClass(patrol.tone)}`}
                          >
                            {patrol.state}
                          </span>
                          <MoreHorizontal size={15} />
                        </div>
                        <strong>
                          {patrol.id} · {patrol.name}
                        </strong>
                        <span>{patrol.commander}</span>
                        <div className="patrol-card-meta">
                          <span>
                            <Users size={12} /> {patrol.members} membros
                          </span>
                          <span>
                            <Timer size={12} /> {patrol.elapsed}
                          </span>
                        </div>
                        <small>{patrol.route}</small>
                      </button>
                    ))}
                  </div>
                  <div className="panel-footer-action">
                    <ActionButton onClick={openQueue}>
                      Ver fila completa <ArrowRight size={13} />
                    </ActionButton>
                  </div>
                </section>
                <section className="domain-panel operations-side-panel">
                  <div className="domain-panel-heading">
                    <div>
                      <span className="eyebrow">COBERTURA</span>
                      <h3>Mapa de disponibilidade</h3>
                    </div>
                    <MapPinIcon />
                  </div>
                  <div
                    className="radar-visual"
                    role="group"
                    aria-label="Mapa de disponibilidade simulada"
                  >
                    {["a", "b", "c", "d", "e"].map((point, index) => (
                      <button
                        type="button"
                        key={point}
                        aria-label={`Ponto de cobertura ${index + 1}`}
                        className={`radar-point radar-point--${index + 1}`}
                        onClick={() => {
                          setSelectedPatrol(null);
                          setSelectedFormation(null);
                          setSelectedPerson(null);
                          setSelectedCoveragePoint(index);
                        }}
                      />
                    ))}
                    <div className="radar-ring radar-ring--outer" />
                    <div className="radar-ring radar-ring--middle" />
                    <div className="radar-ring radar-ring--inner" />
                    <i className="radar-sweep" />
                  </div>
                  <div className="coverage-legend">
                    <span>
                      <i className="legend-swatch legend-swatch--green" />{" "}
                      Cobertura atual <strong>86%</strong>
                    </span>
                    <span>
                      <i className="legend-swatch legend-swatch--gold" />{" "}
                      Reserva <strong>14%</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="queue-callout"
                    onClick={openQueue}
                  >
                    <Flag size={15} />
                    <span>
                      <strong>2 formações aguardando</strong>
                      <small>Reserve uma equipe para o próximo horário.</small>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </section>
              </>
            )}
            {tab === 1 && (
              <section className="domain-panel queue-panel">
                <div className="domain-panel-heading">
                  <div>
                    <span className="eyebrow">DESPACHO</span>
                    <h3>Fila de equipes</h3>
                  </div>
                  <span className="domain-live">
                    <i /> {reserved ? "13 aguardando" : "14 aguardando"}
                  </span>
                </div>
                <div
                  className={`queue-membership ${inQueue ? "queue-membership--active" : ""}`}
                >
                  <span
                    className={inQueue ? toneClass("good") : toneClass("muted")}
                  >
                    <CircleDot size={12} />
                  </span>
                  <div>
                    <strong>
                      {inQueue
                        ? "Você está na fila operacional"
                        : "Você ainda não entrou na fila"}
                    </strong>
                    <small>
                      {inQueue
                        ? "Posição estimada #04 · aguarde o despacho da central."
                        : "Use “Entrar na fila” para registrar disponibilidade no mock."}
                    </small>
                  </div>
                </div>
                {reserved && (
                  <div className="queue-reserved-row">
                    <CircleCheck size={14} />
                    <span>
                      <strong>Patrulha Alfa reservada</strong>
                      <small>
                        Removida da fila e encaminhada ao próximo despacho.
                      </small>
                    </span>
                  </div>
                )}
                <div className="patrol-list">
                  {queuedPatrols.map((patrol, index) => (
                    <button
                      type="button"
                      className={`patrol-card ${selectedPatrol?.id === patrol.id ? "selected" : ""}`}
                      key={patrol.id}
                      onClick={() => {
                        setSelectedCoveragePoint(null);
                        setSelectedFormation(null);
                        setSelectedPerson(null);
                        setSelectedPatrol(patrol);
                      }}
                    >
                      <div className="patrol-card-top">
                        <span
                          className={`status-badge ${toneClass(index === 0 ? "warn" : patrol.tone)}`}
                        >
                          {index === 0 ? "Prioridade alta" : patrol.state}
                        </span>
                        <span className="queue-position">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <strong>{patrol.name}</strong>
                      <span>
                        {patrol.commander} · {patrol.members} membros
                      </span>
                      <small>{patrol.route} · aguardando despacho</small>
                    </button>
                  ))}
                </div>
                <div className="panel-footer-action">
                  <ActionButton
                    primary
                    disabled={reserved}
                    onClick={() => {
                      setReserved(true);
                      notify?.("Próxima equipe reservada no mock");
                    }}
                  >
                    <Check size={13} />{" "}
                    {reserved ? "Equipe reservada" : "Reservar próxima equipe"}
                  </ActionButton>
                </div>
              </section>
            )}
            {tab === 2 && (
              <section className="domain-panel report-preview">
                <div className="domain-panel-heading">
                  <div>
                    <span className="eyebrow">RELATÓRIOS OPERACIONAIS</span>
                    <h3>Entrega do turno</h3>
                  </div>
                  <ActionButton
                    ariaLabel="Exportar relatório operacional"
                    onClick={exportPatrolReport}
                  >
                    <Download size={12} />{" "}
                    {patrolExported ? "Exportado" : "Exportar"}
                  </ActionButton>
                </div>
                <div className="report-hero-metric">
                  <span>Relatórios dentro do prazo</span>
                  <strong>
                    {reviewedPatrols.includes("PTR-2404") ? "100%" : "92%"}
                  </strong>
                  <em>
                    {reviewedPatrols.includes("PTR-2404")
                      ? "Todas as pendências revisadas"
                      : "+6,4% no último ciclo"}
                  </em>
                </div>
                <div className="report-insights">
                  <span>
                    <Check size={13} />{" "}
                    {reviewedPatrols.includes("PTR-2404")
                      ? "12 de 12 patrulhas revisadas"
                      : "11 de 12 patrulhas enviaram evidências"}
                  </span>
                  <span>
                    {reviewedPatrols.includes("PTR-2404") ? (
                      <CircleCheck size={13} />
                    ) : (
                      <AlertTriangle size={13} />
                    )}{" "}
                    {reviewedPatrols.includes("PTR-2404")
                      ? "Nenhuma pendência aberta"
                      : "1 relatório aguarda revisão do comandante"}
                  </span>
                  <span>
                    <Activity size={13} /> Tempo médio de fechamento: 18 min
                  </span>
                </div>
                <ActionButton
                  primary
                  disabled={reviewedPatrols.includes("PTR-2404")}
                  onClick={() => {
                    setSelectedCoveragePoint(null);
                    setSelectedFormation(null);
                    setSelectedPerson(null);
                    setSelectedPatrol(patrols[1]);
                  }}
                >
                  {reviewedPatrols.includes("PTR-2404")
                    ? "Pendência resolvida"
                    : "Revisar pendência"}{" "}
                  <ArrowRight size={13} />
                </ActionButton>
              </section>
            )}
          </div>
        ) : (
          <div className="operations-grid" data-surface="operations">
            <section className="domain-panel readiness-panel">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">{tabs[tab].toUpperCase()}</span>
                  <h3>
                    {tab === 0
                      ? item.slug === "readiness"
                        ? "Disponibilidade por unidade"
                        : "Efetivo em serviço"
                      : tab === 1
                        ? "Formações e composição"
                        : item.slug === "live-personnel"
                          ? "Histórico de presença"
                          : "Reservas acionáveis"}
                  </h3>
                </div>
                <ActionButton
                  ariaLabel="Recalcular escala"
                  onClick={() => run("Escala recalculada")}
                >
                  <RefreshCw size={12} />
                </ActionButton>
              </div>
              {tab === 0 && (
                <div className="formation-list">
                  {displayFormations.map((formation) => (
                    <button
                      type="button"
                      className={`formation-row ${selectedFormation?.label === formation.label ? "selected" : ""}`}
                      key={formation.label}
                      onClick={() => {
                        setSelectedCoveragePoint(null);
                        setSelectedPatrol(null);
                        setSelectedPerson(null);
                        setSelectedFormation(formation);
                      }}
                    >
                      <span className="formation-code">{formation.label}</span>
                      <div>
                        <strong>{formation.count}</strong>
                        <ProgressBar
                          value={formation.value}
                          tone={
                            formation.state === "Aguardando"
                              ? "warn"
                              : formation.state === "Reserva"
                                ? "muted"
                                : "good"
                          }
                        />
                      </div>
                      <span
                        className={`status-badge ${toneClass(statusTone(formation.state))}`}
                      >
                        {formation.state}
                      </span>
                      <ChevronRight size={14} />
                    </button>
                  ))}
                </div>
              )}
              {item.slug === "live-personnel" && tab === 2 ? (
                <div className="event-timeline personnel-history">
                  <button
                    type="button"
                    className="event-timeline-row"
                    onClick={() => {
                      setSelectedCoveragePoint(null);
                      setSelectedPatrol(null);
                      setSelectedFormation(null);
                      setSelectedPerson(displayPeople[0]);
                    }}
                  >
                    <i className={toneClass("good")} />
                    <time>agora</time>
                    <span>
                      <strong>João Silva · ALFA-02</strong>
                      <small>Presença confirmada · 38h 12m no ciclo</small>
                    </span>
                    <span className={`status-badge ${toneClass("good")}`}>
                      Em serviço
                    </span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="event-timeline-row"
                    onClick={() => {
                      setSelectedCoveragePoint(null);
                      setSelectedPatrol(null);
                      setSelectedFormation(null);
                      setSelectedPerson(displayPeople[1]);
                    }}
                  >
                    <i className={toneClass("good")} />
                    <time>há 14 min</time>
                    <span>
                      <strong>Ana Costa · DELTA-01</strong>
                      <small>Call atualizado · Instrutores</small>
                    </span>
                    <span className={`status-badge ${toneClass("good")}`}>
                      Disponível
                    </span>
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    className="event-timeline-row"
                    onClick={() => {
                      setSelectedCoveragePoint(null);
                      setSelectedPatrol(null);
                      setSelectedFormation(null);
                      setSelectedPerson(displayPeople[2]);
                    }}
                  >
                    <i className={toneClass("warn")} />
                    <time>há 32 min</time>
                    <span>
                      <strong>Lucas Alves · BRAVO-04</strong>
                      <small>Entrada em treinamento registrada</small>
                    </span>
                    <span className={`status-badge ${toneClass("warn")}`}>
                      Treinamento
                    </span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              ) : (
                tab !== 0 && (
                  <div className="formation-list">
                    {displayFormations
                      .filter((formation) =>
                        tab === 1
                          ? formation.state !== "Reserva"
                          : formation.state === "Reserva" ||
                            formation.value < 80,
                      )
                      .map((formation) => (
                        <button
                          type="button"
                          className={`formation-row ${selectedFormation?.label === formation.label ? "selected" : ""}`}
                          key={formation.label}
                          onClick={() => {
                            setSelectedCoveragePoint(null);
                            setSelectedPatrol(null);
                            setSelectedPerson(null);
                            setSelectedFormation(formation);
                          }}
                        >
                          <span className="formation-code">
                            {formation.label}
                          </span>
                          <div>
                            <strong>{formation.commander}</strong>
                            <small>{formation.next}</small>
                            <ProgressBar
                              value={formation.value}
                              tone={
                                formation.state === "Aguardando"
                                  ? "warn"
                                  : formation.state === "Reserva"
                                    ? "muted"
                                    : "good"
                              }
                            />
                          </div>
                          <span
                            className={`status-badge ${toneClass(statusTone(formation.state))}`}
                          >
                            {formation.state}
                          </span>
                          <ChevronRight size={14} />
                        </button>
                      ))}
                  </div>
                )
              )}
            </section>
            <section className="domain-panel roster-panel">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">ROSTER</span>
                  <h3>Disponibilidade individual</h3>
                </div>
                <label className="domain-select">
                  <Filter size={13} />
                  <select
                    value={availability}
                    onChange={(event) => setAvailability(event.target.value)}
                    aria-label="Filtrar disponibilidade"
                  >
                    <option>Todos</option>
                    <option>Em serviço</option>
                    <option>Disponível</option>
                    <option>Ausente</option>
                    <option>Suspenso</option>
                  </select>
                  <ChevronDown size={13} />
                </label>
              </div>
              <div className="roster-list">
                {filteredPeople.slice(0, 5).map((person) => (
                  <button
                    type="button"
                    className="roster-row"
                    key={person.id}
                    onClick={() => {
                      setSelectedCoveragePoint(null);
                      setSelectedPatrol(null);
                      setSelectedFormation(null);
                      setSelectedPerson(person);
                    }}
                  >
                    <PersonAvatar person={person} />
                    <span>
                      <strong>{person.name}</strong>
                      <small>
                        {person.rank} · {person.call}
                      </small>
                    </span>
                    <span
                      className={`status-badge ${toneClass(statusTone(person.status))}`}
                    >
                      {person.status}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
                {filteredPeople.length === 0 && (
                  <div className="domain-inline-empty">
                    Nenhum membro neste filtro.
                  </div>
                )}
              </div>
              <div className="panel-footer-action">
                <ActionButton
                  onClick={() => {
                    setSelectedCoveragePoint(null);
                    setSelectedPatrol(null);
                    setSelectedFormation(null);
                    setSelectedPerson(filteredPeople[0] ?? null);
                  }}
                  disabled={filteredPeople.length === 0}
                >
                  Abrir diretório <ArrowRight size={13} />
                </ActionButton>
              </div>
            </section>
          </div>
        )}
      </StateGate>
      {selectedCoveragePoint !== null && (
        <DetailDrawer
          kicker="MAPA DE COBERTURA"
          title={`Ponto de cobertura ${selectedCoveragePoint + 1}`}
          onClose={() => setSelectedCoveragePoint(null)}
          actions={
            <>
              <ActionButton onClick={() => setSelectedCoveragePoint(null)}>
                Fechar
              </ActionButton>
              <ActionButton
                primary
                onClick={() => {
                  setTab(1);
                  setSelectedCoveragePoint(null);
                  notify?.("Equipe do setor aberta na fila");
                }}
              >
                Abrir equipe do setor
              </ActionButton>
            </>
          }
        >
          <div className="fact-grid">
            <span>
              Setor
              <strong>
                {
                  ["Norte", "Leste", "Sul", "Centro", "Reserva"][
                    selectedCoveragePoint
                  ]
                }
              </strong>
            </span>
            <span>
              Cobertura
              <strong>{[94, 82, 88, 76, 64][selectedCoveragePoint]}%</strong>
            </span>
            <span>
              Equipes<strong>{[3, 2, 2, 1, 2][selectedCoveragePoint]}</strong>
            </span>
            <span>
              Atualização<strong>agora</strong>
            </span>
          </div>
          <ProgressBar
            value={[94, 82, 88, 76, 64][selectedCoveragePoint]}
            tone={
              [94, 82, 88, 76, 64][selectedCoveragePoint] < 80 ? "warn" : "good"
            }
          />
          <p className="drawer-lead">
            Coordenadas e equipes são fixtures locais destinadas apenas à
            validação do frontend.
          </p>
        </DetailDrawer>
      )}
      {selectedPatrol && (
        <DetailDrawer
          kicker="CENTRAL DE PATRULHAS"
          title={`${selectedPatrol.id} · ${selectedPatrol.name}`}
          onClose={() => {
            setSelectedPatrol(null);
            setOperationFeedback("");
          }}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  setSelectedPatrol(null);
                  setOperationFeedback("");
                }}
              >
                Fechar
              </ActionButton>
              <ActionButton
                primary
                disabled={reviewedPatrols.includes(selectedPatrol.id)}
                onClick={() => {
                  setReviewedPatrols((current) =>
                    current.includes(selectedPatrol.id)
                      ? current
                      : [...current, selectedPatrol.id],
                  );
                  setOperationFeedback("Relatório revisado");
                  notify?.("Relatório da patrulha revisado no mock");
                }}
              >
                {reviewedPatrols.includes(selectedPatrol.id)
                  ? "Revisão concluída"
                  : "Revisar relatório"}
              </ActionButton>
            </>
          }
        >
          <span
            className={`status-badge ${toneClass(reviewedPatrols.includes(selectedPatrol.id) ? "good" : selectedPatrol.tone)}`}
          >
            {reviewedPatrols.includes(selectedPatrol.id)
              ? "Relatório revisado"
              : selectedPatrol.state}
          </span>
          <div className="fact-grid">
            <span>
              Comandante<strong>{selectedPatrol.commander}</strong>
            </span>
            <span>
              Composição<strong>{selectedPatrol.members} membros</strong>
            </span>
            <span>
              Duração<strong>{selectedPatrol.elapsed}</strong>
            </span>
            <span>
              Rota<strong>{selectedPatrol.route}</strong>
            </span>
          </div>
          <p className="drawer-lead">
            Todas as evidências são simuladas localmente e podem ser revisadas
            antes da migração para o adapter real.
          </p>
        </DetailDrawer>
      )}
      {selectedFormation && (
        <DetailDrawer
          kicker="FORMAÇÃO OPERACIONAL"
          title={`Formação ${selectedFormation.label}`}
          onClose={() => {
            setSelectedFormation(null);
            setOperationFeedback("");
          }}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  setSelectedFormation(null);
                  setOperationFeedback("");
                }}
              >
                Cancelar
              </ActionButton>
              <ActionButton
                primary
                disabled={reservedFormations.includes(selectedFormation.label)}
                onClick={() => {
                  setReservedFormations((current) =>
                    current.includes(selectedFormation.label)
                      ? current
                      : [...current, selectedFormation.label],
                  );
                  setSelectedFormation({
                    ...selectedFormation,
                    state: "Reservada",
                    value: 100,
                    next: "Reserva confirmada para o próximo despacho",
                  });
                  setOperationFeedback("Formação reservada");
                  notify?.(
                    `Formação ${selectedFormation.label} reservada no mock`,
                  );
                }}
              >
                {reservedFormations.includes(selectedFormation.label)
                  ? "Reserva confirmada"
                  : "Reservar formação"}
              </ActionButton>
            </>
          }
        >
          <span
            className={`status-badge ${toneClass(reservedFormations.includes(selectedFormation.label) ? "good" : statusTone(selectedFormation.state))}`}
          >
            {reservedFormations.includes(selectedFormation.label)
              ? "Formação reservada"
              : selectedFormation.state}
          </span>
          <div className="fact-grid">
            <span>
              Composição<strong>{selectedFormation.count}</strong>
            </span>
            <span>
              Responsável<strong>{selectedFormation.commander}</strong>
            </span>
            <span>
              Cobertura<strong>{selectedFormation.value}%</strong>
            </span>
            <span>
              Próximo passo<strong>{selectedFormation.next}</strong>
            </span>
          </div>
          <ProgressBar
            value={selectedFormation.value}
            tone={selectedFormation.state === "Aguardando" ? "warn" : "good"}
          />
        </DetailDrawer>
      )}
      {selectedPerson && (
        <DetailDrawer
          kicker="PERFIL OPERACIONAL"
          title={selectedPerson.name}
          onClose={() => {
            setSelectedPerson(null);
            setOperationFeedback("");
          }}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  setSelectedPerson(null);
                  setOperationFeedback("");
                }}
              >
                Fechar
              </ActionButton>
              <ActionButton
                primary
                disabled={operationFeedback === "Disponibilidade atualizada"}
                onClick={updateSelectedAvailability}
              >
                {operationFeedback === "Disponibilidade atualizada"
                  ? "Atualização confirmada"
                  : "Atualizar disponibilidade"}
              </ActionButton>
            </>
          }
        >
          <div className="drawer-person">
            <PersonAvatar person={selectedPerson} large />
            <div>
              <span>{selectedPerson.id}</span>
              <strong>{selectedPerson.rank}</strong>
              <small>{selectedPerson.unit}</small>
            </div>
          </div>
          {operationFeedback === "Disponibilidade atualizada" && (
            <p className="drawer-success" role="status">
              <CircleCheck size={13} /> Disponibilidade atualizada no estado
              local.
            </p>
          )}
          <div className="fact-grid">
            <span>
              Situação<strong>{selectedPerson.status}</strong>
            </span>
            <span>
              Call<strong>{selectedPerson.call}</strong>
            </span>
            <span>
              Carga<strong>{selectedPerson.hours}</strong>
            </span>
            <span>
              Prontidão<strong>{selectedPerson.score}%</strong>
            </span>
          </div>
          <ProgressBar
            value={selectedPerson.score}
            tone={
              selectedPerson.score < 60
                ? "danger"
                : selectedPerson.score < 75
                  ? "warn"
                  : "good"
            }
          />
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function MapPinIcon() {
  return (
    <span className="map-pin-icon">
      <span />
    </span>
  );
}

function ShiftsSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [period, setPeriod] = useState("Hoje");
  const [activeSession, setActiveSession] = useState("SFT-8841");
  const [clockedIn, setClockedIn] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [adjustmentDraft, setAdjustmentDraft] = useState({
    start: "",
    end: "",
    duration: "",
  });
  const [sessions, setSessions] = useState([
    {
      id: "SFT-8841",
      person: people[0],
      start: "18:04",
      end: "Agora",
      duration: "02h 18m",
      state: "ACTIVE",
      value: 76,
    },
    {
      id: "SFT-8838",
      person: people[1],
      start: "12:10",
      end: "18:52",
      duration: "06h 42m",
      state: "CLOSED",
      value: 100,
    },
    {
      id: "SFT-8820",
      person: people[2],
      start: "17:26",
      end: "18:31",
      duration: "01h 05m",
      state: "REVIEW_REQUIRED",
      value: 43,
    },
    {
      id: "SFT-8819",
      person: people[4],
      start: "16:02",
      end: "Agora",
      duration: "04h 20m",
      state: "GRACE",
      value: 88,
    },
  ]);
  const active =
    sessions.find((session) => session.id === activeSession) ?? sessions[0];
  const reviewActiveSession = () => {
    setSessions((current) =>
      current.map((session) =>
        session.id === active.id
          ? { ...session, state: "CLOSED", end: session.end === "Agora" ? "22:00" : session.end }
          : session,
      ),
    );
    run(`${active.id} revisada e marcada como CLOSED`);
  };
  const openAdjustment = () => {
    setAdjustmentDraft({
      start: active.start,
      end: active.end,
      duration: active.duration,
    });
    setAdjusting(true);
  };
  const saveAdjustment = () => {
    setSessions((current) =>
      current.map((session) =>
        session.id === active.id
          ? {
              ...session,
              start: adjustmentDraft.start.trim() || session.start,
              end: adjustmentDraft.end.trim() || session.end,
              duration: adjustmentDraft.duration.trim() || session.duration,
              state: "CLOSED",
            }
          : session,
      ),
    );
    setAdjusting(false);
    run(`${active.id} ajustada localmente`);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="OPERAÇÃO · CONTROLE DE SERVIÇO"
        title="Jornada e registros de ponto"
        description="Monitore sessões, duração, heartbeat e exceções sem perder a visão cronológica do turno."
        actions={
          <>
            <label className="domain-select">
              <CalendarDays size={13} />
              <select
                aria-label="Período do ponto"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              >
                <option>Hoje</option>
                <option>7 dias</option>
                <option>30 dias</option>
              </select>
              <ChevronDown size={13} />
            </label>
            <ActionButton
              primary
              onClick={() => {
                setClockedIn((value) => !value);
                run(clockedIn ? "Serviço finalizado" : "Serviço iniciado");
              }}
            >
              {clockedIn ? (
                <>
                  <Pause size={13} /> Finalizar serviço
                </>
              ) : (
                <>
                  <Play size={13} /> Iniciar serviço
                </>
              )}
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Em serviço agora",
            value: clockedIn ? "25" : "24",
            detail: "+3 nesta hora",
            tone: "good",
            icon: <Play size={14} />,
          },
          {
            label: "Horas no período",
            value:
              period === "Hoje"
                ? "164h 32m"
                : period === "7 dias"
                  ? "1.024h"
                  : "4.282h",
            detail: period.toLowerCase(),
            icon: <Clock3 size={14} />,
          },
          {
            label: "Revisões pendentes",
            value: "03",
            detail: "1 acima de 24h",
            tone: "warn",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Integridade",
            value: "98,7%",
            detail: "heartbeats válidos",
            tone: "good",
            icon: <Shield size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Ponto recarregado")}
        onClear={() => setViewState("ready")}
      >
        <div className="shifts-layout">
          <section className="domain-panel shift-timeline-panel">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">
                  LINHA DO TURNO · {period.toUpperCase()}
                </span>
                <h3>Sessões e sobreposições</h3>
              </div>
              <span className="domain-live">
                <i /> heartbeat 32s
              </span>
            </div>
            <div className="shift-axis">
              <span>12:00</span>
              <span>15:00</span>
              <span>18:00</span>
              <span>21:00</span>
              <span>00:00</span>
            </div>
            <div className="shift-timeline">
              {sessions.map((session, index) => (
                <button
                  type="button"
                  key={session.id}
                  className={`shift-track ${activeSession === session.id ? "selected" : ""}`}
                  onClick={() => setActiveSession(session.id)}
                >
                  <span className="shift-person">
                    <PersonAvatar person={session.person} />
                    <span>
                      <strong>{session.person.name}</strong>
                      <small>{session.person.rank}</small>
                    </span>
                  </span>
                  <span className="shift-bar-zone">
                    <i
                      className={`shift-bar ${toneClass(statusTone(session.state))}`}
                      style={{
                        left: `${6 + index * 5}%`,
                        width: `${session.value - 10}%`,
                      }}
                    >
                      <b>{session.duration}</b>
                    </i>
                  </span>
                  <span
                    className={`status-badge ${toneClass(statusTone(session.state))}`}
                  >
                    {session.state}
                  </span>
                </button>
              ))}
            </div>
            <div className="shift-legend">
              <span>
                <i className="legend-swatch legend-swatch--green" /> Sessão
                válida
              </span>
              <span>
                <i className="legend-swatch legend-swatch--gold" /> Grace
              </span>
              <span>
                <i className="legend-swatch legend-swatch--red" /> Revisão
                necessária
              </span>
            </div>
          </section>
          <aside className="domain-panel shift-detail">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">SESSÃO SELECIONADA</span>
                <h3>{active.id}</h3>
              </div>
              <span
                className={`status-badge ${toneClass(statusTone(active.state))}`}
              >
                {active.state}
              </span>
            </div>
            <div className="shift-member-card">
              <PersonAvatar person={active.person} large />
              <div>
                <strong>{active.person.name}</strong>
                <span>
                  {active.person.rank} · {active.person.call}
                </span>
              </div>
            </div>
            <div className="fact-grid">
              <span>
                Início<strong>{active.start}</strong>
              </span>
              <span>
                Fim<strong>{active.end}</strong>
              </span>
              <span>
                Duração<strong>{active.duration}</strong>
              </span>
              <span>
                Heartbeat<strong>Válido</strong>
              </span>
            </div>
            <div className="event-timeline compact-timeline">
              {[
                ["Agora", "Heartbeat confirmado"],
                ["há 32 min", "Presença em call atualizada"],
                [active.start, "Serviço iniciado"],
              ].map(([time, label], index) => (
                <div className="event-timeline-row" key={label}>
                  <i className={index === 0 ? toneClass("good") : ""} />
                  <time>{time}</time>
                  <strong>{label}</strong>
                </div>
              ))}
            </div>
            <div className="stack-actions">
              <ActionButton onClick={reviewActiveSession}>
                <Eye size={13} /> Revisar sessão
              </ActionButton>
              <ActionButton onClick={openAdjustment}>
                <Edit3 size={13} /> Ajustar registro
              </ActionButton>
            </div>
          </aside>
        </div>
      </StateGate>
      {adjusting && (
        <DetailDrawer
          kicker="PONTO · AJUSTE LOCAL"
          title={`Ajustar ${active.id}`}
          onClose={() => setAdjusting(false)}
          actions={
            <>
              <ActionButton onClick={() => setAdjusting(false)}>
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={saveAdjustment}>
                <Check size={13} /> Salvar ajuste
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            O ajuste fica apenas no registro local desta sessão simulada.
          </p>
          <div className="settings-form-grid">
            <label>
              Início
              <input
                value={adjustmentDraft.start}
                onChange={(event) =>
                  setAdjustmentDraft((current) => ({
                    ...current,
                    start: event.target.value,
                  }))
                }
              />
            </label>
            <label>
              Fim
              <input
                value={adjustmentDraft.end}
                onChange={(event) =>
                  setAdjustmentDraft((current) => ({
                    ...current,
                    end: event.target.value,
                  }))
                }
              />
            </label>
            <label className="builder-form-wide">
              Duração
              <input
                value={adjustmentDraft.duration}
                onChange={(event) =>
                  setAdjustmentDraft((current) => ({
                    ...current,
                    duration: event.target.value,
                  }))
                }
                placeholder="Ex.: 02h 30m"
              />
            </label>
          </div>
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function MembersSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [directoryPeople, setDirectoryPeople] = useState<Person[]>(people);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Person | null>(
    item.slug === "profile" ? people[0] : null,
  );
  const [addingMember, setAddingMember] = useState(false);
  const [memberDraft, setMemberDraft] = useState({
    name: "",
    rank: "Soldado",
    unit: "Formação Alfa",
  });
  const [memberError, setMemberError] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    unit: people[0].unit,
    call: people[0].call,
    status: people[0].status,
  });
  const [statusDraft, setStatusDraft] = useState(people[0].status);
  const isProfile = item.slug === "profile";
  const filtered = useMemo(
    () =>
      directoryPeople
        .filter((person) => {
          const matchesQuery =
            `${person.name} ${person.id} ${person.rank} ${person.unit}`
              .toLowerCase()
              .includes(query.toLowerCase());
          const matchesFilter = filter === "Todos" || person.status === filter;
          return matchesQuery && matchesFilter;
        })
        .sort((a, b) =>
          sort === "name"
            ? a.name.localeCompare(b.name)
            : sort === "status"
              ? a.status.localeCompare(b.status)
              : b.score - a.score,
        ),
    [directoryPeople, query, filter, sort],
  );
  const pageSize = 4;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);
  const exportDirectory = () => {
    const rows = [
      ["ID", "Nome", "Patente", "Unidade", "Situação", "Carga"],
      ...directoryPeople.map((person) => [
        person.id,
        person.name,
        person.rank,
        person.unit,
        person.status,
        person.hours,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-efetivo.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.("Diretório do efetivo exportado localmente");
  };
  const addMember = () => {
    if (memberDraft.name.trim().length < 3) {
      setMemberError("Informe um nome com pelo menos 3 caracteres.");
      return;
    }
    const nextNumber = 300 + directoryPeople.length + 1;
    const initials = memberDraft.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
    setDirectoryPeople((current) => [
      ...current,
      {
        id: `BGR-${nextNumber}`,
        name: memberDraft.name.trim(),
        rank: memberDraft.rank,
        unit: memberDraft.unit,
        status: "Disponível",
        call: "—",
        hours: "00h 00m",
        score: 60,
        initials,
      },
    ]);
    setMemberDraft({ name: "", rank: "Soldado", unit: "Formação Alfa" });
    setMemberError("");
    setAddingMember(false);
    run("Novo membro adicionado");
  };
  const exportProfile = (person: Person) => {
    downloadArtifact(
      `choque-portal-perfil-${person.id.toLowerCase()}.json`,
      JSON.stringify(
        {
          source: "CHOQUE Portal",
          generatedAt: new Date().toISOString(),
          person,
        },
        null,
        2,
      ),
    );
    notify?.("Resumo do perfil exportado localmente");
  };
  const updatePerson = (nextPerson: Person) => {
    setDirectoryPeople((current) =>
      current.map((person) =>
        person.id === nextPerson.id ? nextPerson : person,
      ),
    );
    setSelected(nextPerson);
  };
  const saveProfile = () => {
    const person = selected ?? people[0];
    const nextPerson = {
      ...person,
      unit: profileDraft.unit,
      call: profileDraft.call.trim() || "—",
      status: profileDraft.status,
    };
    updatePerson(nextPerson);
    setEditingProfile(false);
    run("Perfil atualizado");
  };
  const applySelectedStatus = () => {
    if (!selected) return;
    updatePerson({ ...selected, status: statusDraft });
    run(`Status alterado para ${statusDraft}`);
  };
  if (isProfile) {
    const person = selected ?? people[0];
    return (
      <DomainIntro item={item}>
        <SurfaceHeader
          kicker="EFETIVO · PERFIL OPERACIONAL"
          title="Meu dossiê funcional"
          description="Identidade, presença, qualificações e histórico reunidos em uma visão pessoal."
          actions={
            <>
              <ActionButton onClick={() => exportProfile(person)}>
                <Download size={13} /> Exportar resumo
              </ActionButton>
              <ActionButton
                primary
                onClick={() => {
                  setProfileDraft({
                    unit: person.unit,
                    call: person.call,
                    status: person.status,
                  });
                  setEditingProfile(true);
                }}
              >
                <Edit3 size={13} /> Editar perfil
              </ActionButton>
            </>
          }
        />
        <StateToolbar state={viewState} setState={setViewState} />
        <StateGate
          state={viewState}
          onRetry={() => run("Perfil recarregado")}
          onClear={() => setViewState("ready")}
        >
          <div className="profile-layout">
            <section className="profile-identity-card">
              <div className="profile-identity-top">
                <PersonAvatar person={person} large />
                <div>
                  <span className="eyebrow">{person.id}</span>
                  <h2>{person.name}</h2>
                  <p>
                    {person.rank} · {person.unit}
                  </p>
                </div>
                <span
                  className={`status-badge ${toneClass(statusTone(person.status))}`}
                >
                  {person.status}
                </span>
              </div>
              <div className="profile-rank-band">
                <Shield size={25} />
                <div>
                  <span>PATENTE ATUAL</span>
                  <strong>{person.rank}</strong>
                  <small>Desde 14/03/2026</small>
                </div>
                <ProgressBar value={person.score} />
              </div>
              <div className="profile-facts">
                <span>
                  Call atual<strong>{person.call}</strong>
                </span>
                <span>
                  Carga semanal<strong>{person.hours}</strong>
                </span>
                <span>
                  Admissão<strong>12/09/2025</strong>
                </span>
                <span>
                  Último sync<strong>agora</strong>
                </span>
              </div>
            </section>
            <section className="domain-panel profile-dossier">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">DOSSIÊ</span>
                  <h3>Resumo funcional</h3>
                </div>
                <span className="domain-live">
                  <i /> íntegro
                </span>
              </div>
              <div className="profile-score-grid">
                <div>
                  <Gauge size={18} />
                  <strong>{person.score}%</strong>
                  <span>Prontidão</span>
                  <ProgressBar value={person.score} />
                </div>
                <div>
                  <Award size={18} />
                  <strong>04</strong>
                  <span>Qualificações</span>
                  <ProgressBar value={80} />
                </div>
                <div>
                  <Clock3 size={18} />
                  <strong>{person.hours}</strong>
                  <span>Atividade</span>
                  <ProgressBar value={76} />
                </div>
              </div>
              <div className="qualification-chip-grid">
                {[
                  "Patrulha",
                  "Abordagem",
                  "Instrutor",
                  "Primeiros socorros",
                ].map((qualification, index) => (
                  <button
                    type="button"
                    onClick={() =>
                      notify?.(`${qualification}: histórico aberto`)
                    }
                    key={qualification}
                  >
                    <CircleCheck
                      size={13}
                      className={index < 3 ? "green-icon" : ""}
                    />
                    {qualification}
                    <ChevronRight size={12} />
                  </button>
                ))}
              </div>
            </section>
            <section className="domain-panel profile-history">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">HISTÓRICO</span>
                  <h3>Eventos recentes</h3>
                </div>
                <History size={15} />
              </div>
              <div className="event-timeline">
                {[
                  ["Hoje · 20:18", "Serviço iniciado", "Canal ALFA-02"],
                  [
                    "27 ago · 18:40",
                    "Qualificação concedida",
                    "Procedimento de abordagem",
                  ],
                  [
                    "23 ago · 16:05",
                    "Meta semanal concluída",
                    "38h 12m registradas",
                  ],
                  [
                    "14 ago · 21:30",
                    "Perfil sincronizado",
                    "Cargos Discord reconciliados",
                  ],
                ].map(([time, label, detail], index) => (
                  <button
                    type="button"
                    className="event-timeline-row"
                    key={label}
                    onClick={() => notify?.(`${label}: detalhes abertos`)}
                  >
                    <i className={index < 2 ? toneClass("good") : ""} />
                    <time>{time}</time>
                    <span>
                      <strong>{label}</strong>
                      <small>{detail}</small>
                    </span>
                    <ChevronRight size={13} />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </StateGate>
        {editingProfile && (
          <DetailDrawer
            kicker="PERFIL · EDIÇÃO LOCAL"
            title="Atualizar dados funcionais"
            onClose={() => setEditingProfile(false)}
            actions={
              <>
                <ActionButton onClick={() => setEditingProfile(false)}>
                  Cancelar
                </ActionButton>
                <ActionButton primary onClick={saveProfile}>
                  <Check size={13} /> Salvar alterações
                </ActionButton>
              </>
            }
          >
            <p className="drawer-lead">
              As alterações ficam somente nesta simulação e são refletidas no
              dossiê imediatamente.
            </p>
            <div className="settings-form-grid">
              <label>
                Unidade
                <select
                  value={profileDraft.unit}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      unit: event.target.value,
                    }))
                  }
                >
                  <option>Patrulha Alfa</option>
                  <option>Patrulha Charlie</option>
                  <option>Instrutores</option>
                  <option>Reserva</option>
                </select>
              </label>
              <label>
                Situação
                <select
                  value={profileDraft.status}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                >
                  <option>Em serviço</option>
                  <option>Disponível</option>
                  <option>Ausente</option>
                  <option>Suspenso</option>
                </select>
              </label>
              <label className="builder-form-wide">
                Call operacional
                <input
                  value={profileDraft.call}
                  onChange={(event) =>
                    setProfileDraft((current) => ({
                      ...current,
                      call: event.target.value,
                    }))
                  }
                  placeholder="Ex.: ALFA-02"
                />
              </label>
            </div>
          </DetailDrawer>
        )}
      </DomainIntro>
    );
  }
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="EFETIVO · DIRETÓRIO"
        title="Membros e situação operacional"
        description="Consulte o efetivo, compare atividade e abra o dossiê sem sair da lista."
        actions={
          <>
            <ActionButton onClick={exportDirectory}>
              <Download size={13} /> Exportar
            </ActionButton>
            <ActionButton primary onClick={() => setAddingMember(true)}>
              <Plus size={13} /> Adicionar membro
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Efetivo total",
            value: String(directoryPeople.length).padStart(3, "0"),
            detail: "fixture desta sessão",
            tone: "good",
            icon: <Users size={14} />,
          },
          {
            label: "Em atividade",
            value: "118",
            detail: "83,1% do efetivo",
            tone: "good",
            icon: <Activity size={14} />,
          },
          {
            label: "Ausentes / reserva",
            value: "17",
            detail: "4 retornam hoje",
            tone: "warn",
            icon: <Clock3 size={14} />,
          },
          {
            label: "Atenção",
            value: "07",
            detail: "atividade ou disciplina",
            tone: "danger",
            icon: <AlertTriangle size={14} />,
          },
        ]}
      />
      <FilterBar
        query={query}
        setQuery={(value) => {
          setQuery(value);
          setPage(1);
        }}
        placeholder="Buscar por nome, ID, patente ou unidade"
        filters={["Todos", "Em serviço", "Disponível", "Ausente", "Suspenso"]}
        activeFilter={filter}
        setActiveFilter={(value) => {
          setFilter(value);
          setPage(1);
        }}
        sort={sort}
        setSort={setSort}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Diretório recarregado")}
        onClear={() => {
          setQuery("");
          setFilter("Todos");
          setViewState("ready");
        }}
      >
        <section className="domain-panel member-directory" data-surface="table">
          <div className="member-table-head">
            <span>Membro</span>
            <span>Patente / unidade</span>
            <span>Atividade</span>
            <span>Situação</span>
            <span />
          </div>
          <div className="member-table-body">
            {rows.map((person) => (
              <button
                type="button"
                className="member-row"
                key={person.id}
                onClick={() => {
                  setSelected(person);
                  setStatusDraft(person.status);
                }}
              >
                <span className="member-cell-person">
                  <PersonAvatar person={person} />
                  <span>
                    <strong>{person.name}</strong>
                    <small>
                      {person.id} · {person.call}
                    </small>
                  </span>
                </span>
                <span>
                  <strong>{person.rank}</strong>
                  <small>{person.unit}</small>
                </span>
                <span>
                  <strong>{person.hours}</strong>
                  <ProgressBar
                    value={person.score}
                    tone={
                      person.score < 60
                        ? "danger"
                        : person.score < 75
                          ? "warn"
                          : "good"
                    }
                  />
                </span>
                <span
                  className={`status-badge ${toneClass(statusTone(person.status))}`}
                >
                  {person.status}
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
            {rows.length === 0 && (
              <div className="domain-inline-empty">
                Nenhum membro corresponde aos filtros.
              </div>
            )}
          </div>
          <div className="domain-pagination">
            <span>
              Mostrando {rows.length} de {filtered.length} membros
            </span>
            <div>
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                aria-label="Página anterior"
              >
                <ChevronLeft size={14} />
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button
                type="button"
                disabled={page === pageCount}
                onClick={() =>
                  setPage((value) => Math.min(pageCount, value + 1))
                }
                aria-label="Próxima página"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </StateGate>
      {selected && (
        <DetailDrawer
          kicker="DOSSIÊ DO MEMBRO"
          title={selected.name}
          onClose={() => setSelected(null)}
          actions={
            <>
              <ActionButton onClick={applySelectedStatus}>
                Aplicar status
              </ActionButton>
              <ActionButton primary onClick={() => exportProfile(selected)}>
                <Download size={13} /> Exportar dossiê
              </ActionButton>
            </>
          }
        >
          <div className="drawer-person">
            <PersonAvatar person={selected} large />
            <div>
              <span>{selected.id}</span>
              <strong>{selected.rank}</strong>
              <small>{selected.unit}</small>
            </div>
          </div>
          <div className="fact-grid">
            <span>
              Situação<strong>{selected.status}</strong>
            </span>
            <span>
              Call<strong>{selected.call}</strong>
            </span>
            <span>
              Carga<strong>{selected.hours}</strong>
            </span>
            <span>
              Prontidão<strong>{selected.score}%</strong>
            </span>
          </div>
          <h3>Atividade e elegibilidade</h3>
          <ProgressBar
            value={selected.score}
            tone={selected.score < 60 ? "danger" : "good"}
          />
          <label className="drawer-field">
            Nova situação
            <select
              aria-label="Nova situação do membro"
              value={statusDraft}
              onChange={(event) => setStatusDraft(event.target.value)}
            >
              <option>Em serviço</option>
              <option>Disponível</option>
              <option>Em treinamento</option>
              <option>Ausente</option>
              <option>Suspenso</option>
            </select>
          </label>
          <div className="drawer-timeline">
            {[
              "Serviço atualizado agora",
              "Qualificação revisada há 2 dias",
              "Perfil sincronizado há 4 dias",
            ].map((label, index) => (
              <span key={label}>
                <i className={index === 0 ? toneClass("good") : ""} />
                <strong>{label}</strong>
              </span>
            ))}
          </div>
        </DetailDrawer>
      )}
      {addingMember && (
        <DetailDrawer
          kicker="EFETIVO · NOVO REGISTRO"
          title="Adicionar membro ao mock"
          onClose={() => {
            setAddingMember(false);
            setMemberError("");
          }}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  setAddingMember(false);
                  setMemberError("");
                }}
              >
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={addMember}>
                <Plus size={13} /> Adicionar membro
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            O registro será mantido apenas no estado local desta página.
          </p>
          <div className="settings-form-grid">
            <label>
              Nome completo
              <input
                value={memberDraft.name}
                aria-invalid={Boolean(memberError)}
                onChange={(event) => {
                  setMemberDraft((current) => ({
                    ...current,
                    name: event.target.value,
                  }));
                  setMemberError("");
                }}
                placeholder="Nome do membro"
              />
            </label>
            <label>
              Patente
              <select
                value={memberDraft.rank}
                onChange={(event) =>
                  setMemberDraft((current) => ({
                    ...current,
                    rank: event.target.value,
                  }))
                }
              >
                <option>Soldado</option>
                <option>Cabo</option>
                <option>3º Sargento</option>
              </select>
            </label>
            <label className="builder-form-wide">
              Unidade
              <select
                value={memberDraft.unit}
                onChange={(event) =>
                  setMemberDraft((current) => ({
                    ...current,
                    unit: event.target.value,
                  }))
                }
              >
                <option>Formação Alfa</option>
                <option>Patrulha Alfa</option>
                <option>Instrutores</option>
                <option>Reserva</option>
              </select>
            </label>
          </div>
          {memberError && (
            <p className="settings-field-error" role="alert">
              {memberError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function CareerSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [selectedRank, setSelectedRank] = useState("Cabo");
  const [selectedCandidate, setSelectedCandidate] = useState<Person | null>(
    null,
  );
  const [proposals, setProposals] = useState<string[]>([]);
  const [proposalReason, setProposalReason] = useState("");
  const [proposalError, setProposalError] = useState("");
  const [lastAudit, setLastAudit] = useState("ainda não executada");
  const ranks = [
    {
      name: "Soldado",
      members: 54,
      requirement: "Ingresso e formação básica",
      order: 1,
    },
    {
      name: "Cabo",
      members: 38,
      requirement: "90 dias · 120h · 3 cursos",
      order: 2,
    },
    {
      name: "3º Sargento",
      members: 23,
      requirement: "180 dias · 240h · liderança",
      order: 3,
    },
    {
      name: "2º Sargento",
      members: 14,
      requirement: "Mérito · banca · 4 cursos",
      order: 4,
    },
    {
      name: "1º Sargento",
      members: 8,
      requirement: "Comando de unidade",
      order: 5,
    },
    {
      name: "Oficial",
      members: 5,
      requirement: "Candidatura e banca",
      order: 6,
    },
  ];
  const eligiblePeople = people.filter((person) => person.score >= 70);
  const openCandidate = (person: Person) => {
    setSelectedCandidate(person);
    setProposalReason("");
    setProposalError("");
  };
  const registerProposal = () => {
    if (!selectedCandidate) return;
    if (proposalReason.trim().length < 8) {
      setProposalError("Registre uma justificativa com pelo menos 8 caracteres.");
      return;
    }
    setProposals((current) =>
      current.includes(selectedCandidate.id)
        ? current
        : [...current, selectedCandidate.id],
    );
    run(`Proposta de ${selectedCandidate.name} registrada`);
    setSelectedCandidate(null);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker={`EFETIVO · ${item.slug === "hierarchy" ? "ESTRUTURA HIERÁRQUICA" : "CARREIRA"}`}
        title={
          item.slug === "hierarchy"
            ? "Hierarquia e regras de progressão"
            : "Progressão, mérito e decisões"
        }
        description={
          item.slug === "hierarchy"
            ? "Navegue pela cadeia de patentes e confira requisitos, vínculos e regras de sincronização."
            : "Veja quem está elegível, o que falta e quais decisões exigem avaliação humana."
        }
        actions={
          <>
            <ActionButton
              onClick={() => {
                setLastAudit(
                  new Intl.DateTimeFormat("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date()),
                );
                run("Regras auditadas");
              }}
            >
              <Shield size={13} /> Auditar regras
            </ActionButton>
            <ActionButton
              primary
              onClick={() => openCandidate(eligiblePeople[0])}
            >
              <Plus size={13} /> Propor promoção
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Elegíveis agora",
            value: "12",
            detail: "+3 nesta semana",
            tone: "good",
            icon: <Award size={14} />,
          },
          {
            label: "Em revisão",
            value: String(5 + proposals.length).padStart(2, "0"),
            detail: `${proposals.length} proposta(s) nesta sessão`,
            tone: "warn",
            icon: <Eye size={14} />,
          },
          {
            label: "Patentes",
            value: "06",
            detail: "estrutura ativa",
            icon: <Layers3 size={14} />,
          },
          {
            label: "Regras íntegras",
            value: "98%",
            detail: "1 divergência",
            tone: "good",
            icon: <Shield size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Carreira recarregada")}
        onClear={() => setViewState("ready")}
      >
        <div className="career-layout" data-surface="hierarchy">
          <section className="domain-panel rank-ladder">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">LADDER</span>
                <h3>Cadeia de patentes</h3>
              </div>
                <span className="domain-live">
                  <i /> auditoria {lastAudit}
              </span>
            </div>
            <div className="rank-tree">
              {ranks.map((rank, index) => (
                <button
                  type="button"
                  key={rank.name}
                  className={`rank-node ${selectedRank === rank.name ? "selected" : ""}`}
                  onClick={() => setSelectedRank(rank.name)}
                >
                  <span className="rank-order">0{rank.order}</span>
                  <span className="rank-symbol">
                    <Shield size={18 + index} />
                  </span>
                  <span>
                    <strong>{rank.name}</strong>
                    <small>{rank.requirement}</small>
                  </span>
                  <b>
                    {rank.members}
                    <small>membros</small>
                  </b>
                </button>
              ))}
            </div>
          </section>
          <section className="domain-panel eligibility-board">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">
                  ELEGIBILIDADE · {selectedRank.toUpperCase()}
                </span>
                <h3>Próximas decisões</h3>
              </div>
              <ActionButton onClick={() => run("Lista recalculada")}>
                <RefreshCw size={12} />
              </ActionButton>
            </div>
            <div className="eligibility-list">
              {eligiblePeople
                .slice(0, 4)
                .map((person, index) => (
                  <button
                    type="button"
                    key={person.id}
                    className="eligibility-card"
                    onClick={() => openCandidate(person)}
                  >
                    <PersonAvatar person={person} />
                    <span>
                      <strong>{person.name}</strong>
                      <small>
                        {person.rank} · meta {person.score}%
                      </small>
                      <ProgressBar value={person.score} />
                    </span>
                    <span
                      className={`status-badge ${toneClass(index < 2 ? "good" : "warn")}`}
                    >
                      {proposals.includes(person.id)
                        ? "Em revisão"
                        : index < 2
                          ? "Elegível"
                          : "Revisar"}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
            </div>
            <div className="decision-note">
              <ShieldAlert size={17} />
              <span>
                <strong>Decisão humana obrigatória</strong>
                <small>
                  O mock apenas prepara contexto; nenhuma patente é alterada.
                </small>
              </span>
            </div>
          </section>
        </div>
      </StateGate>
      {selectedCandidate && (
        <DetailDrawer
          kicker="ELEGIBILIDADE"
          title={selectedCandidate.name}
          onClose={() => setSelectedCandidate(null)}
          actions={
            <>
              <ActionButton onClick={() => setSelectedCandidate(null)}>
                Voltar
              </ActionButton>
              <ActionButton
                primary
                onClick={() => {
                  registerProposal();
                }}
              >
                Propor progressão
              </ActionButton>
            </>
          }
        >
          <div className="drawer-person">
            <PersonAvatar person={selectedCandidate} large />
            <div>
              <span>{selectedCandidate.id}</span>
              <strong>{selectedCandidate.rank}</strong>
              <small>{selectedCandidate.unit}</small>
            </div>
          </div>
          <h3>Critérios para próxima patente</h3>
          {[
            ["Carga operacional", 96],
            ["Cursos obrigatórios", 80],
            ["Conduta e disciplina", 100],
            ["Tempo na patente", 74],
          ].map(([label, value]) => (
            <div className="criterion-row" key={label}>
              <span>{label}</span>
              <ProgressBar
                value={Number(value)}
                tone={Number(value) < 80 ? "warn" : "good"}
              />
            </div>
          ))}
          <label className="drawer-field">
            Justificativa da proposta
            <textarea
              value={proposalReason}
              aria-invalid={Boolean(proposalError)}
              onChange={(event) => {
                setProposalReason(event.target.value);
                setProposalError("");
              }}
              placeholder="Registre mérito, evidências e contexto para a banca."
            />
          </label>
          {proposalError && (
            <p className="settings-field-error" role="alert">
              {proposalError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function QualificationsSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Person | null>(null);
  const qualifications = [
    "Patrulha",
    "Abordagem",
    "Instrutor",
    "Primeiros socorros",
    "Comando de call",
  ] as const;
  const [activeQualification, setActiveQualification] =
    useState<string>("Todas");
  const [matrixValues, setMatrixValues] = useState<
    Record<string, Record<string, boolean>>
  >(() =>
    Object.fromEntries(
      people.map((person, personIndex) => [
        person.id,
        Object.fromEntries(
          qualifications.map((qualification, qualificationIndex) => [
            qualification,
            (personIndex + qualificationIndex * 2) % 4 !== 0,
          ]),
        ),
      ]),
    ),
  );
  const filtered = people.filter((person) => {
    const matchesQuery = `${person.name} ${person.id}`
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesQualification =
      activeQualification === "Todas" ||
      matrixValues[person.id]?.[activeQualification];
    return matchesQuery && matchesQualification;
  });
  const toggleQualification = (personId: string, qualification: string) =>
    setMatrixValues((current) => ({
      ...current,
      [personId]: {
        ...current[personId],
        [qualification]: !current[personId]?.[qualification],
      },
    }));
  const exportMatrix = () => {
    const rows = [
      ["Membro", "ID", ...qualifications],
      ...people.map((person) => [
        person.name,
        person.id,
        ...qualifications.map((qualification) =>
          matrixValues[person.id]?.[qualification]
            ? "Concedida"
            : "Não concedida",
        ),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-matriz-qualificacoes.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.("Matriz de qualificações exportada localmente");
  };
  const grantedCount = Object.values(matrixValues).reduce(
    (total, values) => total + Object.values(values).filter(Boolean).length,
    0,
  );
  const coverage = Math.round(
    (grantedCount / Math.max(1, people.length * qualifications.length)) * 100,
  );
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="EFETIVO · MATRIZ DE CAPACIDADE"
        title="Cobertura de qualificações"
        description="Entenda lacunas por membro e função antes de conceder ou revogar uma habilitação."
        actions={
          <>
            <ActionButton onClick={exportMatrix}>
              <Download size={13} /> Exportar matriz
            </ActionButton>
            <ActionButton primary onClick={() => setSelected(people[0])}>
              <Plus size={13} /> Conceder qualificação
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Cobertura média",
            value: `${coverage}%`,
            detail: `${grantedCount} concessões locais`,
            tone: "good",
            icon: <Gauge size={14} />,
          },
          {
            label: "Instrutores",
            value: String(
              people.filter((person) => matrixValues[person.id]?.Instrutor)
                .length,
            ).padStart(2, "0"),
            detail: "na fixture atual",
            tone: "good",
            icon: <Users size={14} />,
          },
          {
            label: "Lacunas críticas",
            value: String(
              people.filter(
                (person) =>
                  Object.values(matrixValues[person.id] ?? {}).filter(Boolean)
                    .length < 3,
              ).length,
            ).padStart(2, "0"),
            detail: "menos de 3 habilitações",
            tone: "warn",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Filtro ativo",
            value: activeQualification === "Todas" ? "Todos" : "01",
            detail: activeQualification,
            icon: <ListFilter size={14} />,
          },
        ]}
      />
      <FilterBar
        query={query}
        setQuery={setQuery}
        placeholder="Buscar membro na matriz"
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Matriz recarregada")}
        onClear={() => {
          setQuery("");
          setActiveQualification("Todas");
          setViewState("ready");
        }}
      >
        <section
          className="domain-panel qualification-matrix"
          data-surface="matrix"
        >
          <div className="qualification-matrix-head">
            <button
              type="button"
              className={activeQualification === "Todas" ? "active" : ""}
              aria-pressed={activeQualification === "Todas"}
              onClick={() => setActiveQualification("Todas")}
            >
              Membro
              <ListFilter size={11} />
            </button>
            {qualifications.map((qualification) => (
              <button
                type="button"
                className={
                  activeQualification === qualification ? "active" : ""
                }
                aria-pressed={activeQualification === qualification}
                key={qualification}
                onClick={() =>
                  setActiveQualification((current) =>
                    current === qualification ? "Todas" : qualification,
                  )
                }
              >
                {qualification}
                <ListFilter size={11} />
              </button>
            ))}
          </div>
          {filtered.map((person) => (
            <button
              type="button"
              className="qualification-matrix-row"
              key={person.id}
              onClick={() => setSelected(person)}
            >
              <span className="member-cell-person">
                <PersonAvatar person={person} />
                <span>
                  <strong>{person.name}</strong>
                  <small>{person.rank}</small>
                </span>
              </span>
              {qualifications.map((qualification) => {
                const value = matrixValues[person.id]?.[qualification] ?? false;
                return (
                  <span
                    key={`${person.id}-${qualification}`}
                    className={
                      value
                        ? "qualification-cell qualification-cell--yes"
                        : "qualification-cell qualification-cell--no"
                    }
                    title={`${qualification}: ${value ? "concedida" : "não concedida"}`}
                  >
                    {value ? <Check size={14} /> : <X size={13} />}
                  </span>
                );
              })}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="domain-inline-empty">
              Nenhum membro encontrado para {activeQualification.toLowerCase()}.
            </div>
          )}
          <div className="matrix-legend">
            <span>
              <i className="qualification-cell--yes">
                <Check size={11} />
              </i>{" "}
              Concedida
            </span>
            <span>
              <i className="qualification-cell--no">
                <X size={11} />
              </i>{" "}
              Não concedida
            </span>
            <span>Filtro: {activeQualification}</span>
          </div>
        </section>
      </StateGate>
      {selected && (
        <DetailDrawer
          kicker="QUALIFICAÇÕES DO MEMBRO"
          title={selected.name}
          onClose={() => setSelected(null)}
          actions={
            <>
              <ActionButton onClick={() => setSelected(null)}>
                Cancelar
              </ActionButton>
              <ActionButton
                primary
                onClick={() => {
                  run("Qualificações salvas");
                  setSelected(null);
                }}
              >
                <Check size={13} /> Salvar alterações
              </ActionButton>
            </>
          }
        >
          <div className="drawer-person">
            <PersonAvatar person={selected} large />
            <div>
              <span>{selected.id}</span>
              <strong>{selected.rank}</strong>
              <small>{selected.unit}</small>
            </div>
          </div>
          <div className="drawer-check-list">
            {qualifications.map((qualification, index) => (
              <label key={qualification}>
                <input
                  type="checkbox"
                  checked={matrixValues[selected.id]?.[qualification] ?? false}
                  onChange={() =>
                    toggleQualification(selected.id, qualification)
                  }
                />
                <span>
                  <strong>{qualification}</strong>
                  <small>Revisão em {index + 2} meses</small>
                </span>
              </label>
            ))}
          </div>
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

type CourseDraft = {
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  seats: number;
  instructor: string;
  rules: string[];
  questions: string[];
};

function TrainingSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [tab, setTab] = useState(item.slug === "course-system" ? 2 : 0);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [week, setWeek] = useState(0);
  const [catalogFilter, setCatalogFilter] = useState("Todos");
  const [lastUpdated, setLastUpdated] = useState("agora");
  const [courses, setCourses] = useState([
    {
      id: "TRN-091",
      title: "Procedimento de abordagem",
      category: "Operacional",
      seats: 18,
      total: 24,
      date: "28 AGO",
      time: "19:30",
      instructor: "3º Sgt. Ana Costa",
      progress: 75,
      status: "Inscrições abertas",
      tone: "good" as Tone,
    },
    {
      id: "TRN-087",
      title: "Comunicação operacional",
      category: "Formação",
      seats: 12,
      total: 12,
      date: "30 AGO",
      time: "18:00",
      instructor: "Cabo João Silva",
      progress: 100,
      status: "Lotado",
      tone: "warn" as Tone,
    },
    {
      id: "TRN-084",
      title: "Primeiros socorros",
      category: "Especialização",
      seats: 9,
      total: 16,
      date: "02 SET",
      time: "20:00",
      instructor: "1º Sgt. Marina Reis",
      progress: 56,
      status: "Inscrições abertas",
      tone: "good" as Tone,
    },
    {
      id: "TRN-082",
      title: "Liderança de equipe",
      category: "Carreira",
      seats: 14,
      total: 14,
      date: "05 SET",
      time: "19:00",
      instructor: "Comando",
      progress: 100,
      status: "Em confirmação",
      tone: "info" as Tone,
    },
  ]);
  const visibleCourses = courses.filter(
    (course) => catalogFilter === "Todos" || course.category === catalogFilter,
  );
  const tabs =
    item.slug === "course-system"
      ? ["Catálogo", "Agenda", "Construtor", "Instrutores", "Regras"]
      : ["Próximas turmas", "Catálogo", "Minhas inscrições", "Histórico"];
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker={`EFETIVO · ${item.slug === "course-system" ? "GESTÃO ACADÊMICA" : "TREINAMENTOS"}`}
        title={
          item.slug === "course-system"
            ? "Sistema de cursos e turmas"
            : "Agenda de formação"
        }
        description={
          item.slug === "course-system"
            ? "Configure catálogo, grade, instrutores, regras, presença e certificados em um fluxo único."
            : "Encontre turmas, compare vagas e acompanhe presença, instrutores e resultados."
        }
        status={`AGENDA ATUALIZADA ${lastUpdated.toUpperCase()}`}
        actions={
          <>
            <ActionButton
              onClick={() => {
                setLastUpdated(
                  new Date().toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                );
                run("Agenda atualizada");
              }}
            >
              <RefreshCw size={13} /> Atualizar
            </ActionButton>
            <ActionButton
              primary
              onClick={() => {
                if (item.slug === "course-system") {
                  setTab(2);
                  notify?.("Construtor de turma aberto");
                } else {
                  const available = courses.find((course) => course.seats < course.total);
                  if (available) setSelectedCourse(available.id);
                  else notify?.("Nenhuma turma com vaga neste recorte");
                }
              }}
            >
              <Plus size={13} />{" "}
              {item.slug === "course-system"
                ? "Criar turma"
                : "Inscrever membro"}
            </ActionButton>
          </>
        }
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <MetricStrip
        metrics={[
            {
              label: "Turmas abertas",
              value: String(courses.filter((course) => course.seats < course.total).length).padStart(2, "0"),
              detail: `${courses.length} no catálogo local`,
            tone: "good",
            icon: <CalendarDays size={14} />,
          },
            {
              label: "Vagas disponíveis",
              value: String(courses.reduce((total, course) => total + Math.max(0, course.total - course.seats), 0)),
              detail: `de ${courses.reduce((total, course) => total + course.total, 0)} totais`,
            tone: "good",
            icon: <Users size={14} />,
          },
          {
            label: "Presença média",
            value: "91%",
            detail: "+2,4% no mês",
            tone: "good",
            icon: <Check size={14} />,
          },
          {
            label: "Certificados",
            value: "128",
            detail: "emitidos no ciclo",
            icon: <Award size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Cursos recarregados")}
        onClear={() => setViewState("ready")}
      >
        {item.slug === "course-system" && tab === 2 ? (
          <CourseBuilder
            notify={notify}
            run={run}
            onPublish={(draft) => {
              const id = `TRN-${String(100 + courses.length).padStart(3, "0")}`;
              const [, month, day] = draft.date.split("-");
              const monthLabel = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"][Number(month) - 1] ?? month;
              setCourses((current) => [
                {
                  id,
                  title: draft.title,
                  category: draft.category,
                  seats: 0,
                  total: draft.seats,
                  date: `${day} ${monthLabel}`,
                  time: draft.time,
                  instructor: draft.instructor,
                  progress: 0,
                  status: "Inscrições abertas",
                  tone: "good" as Tone,
                },
                ...current,
              ]);
            }}
          />
        ) : (
          <div className="training-layout" data-surface="calendar">
            <section className="domain-panel course-calendar">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">AGENDA · SEMANA {35 + week}</span>
                  <h3>Grade de turmas</h3>
                </div>
                <div className="calendar-nav">
                  <button
                    type="button"
                    onClick={() => setWeek((value) => value - 1)}
                    aria-label="Semana anterior"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button type="button" onClick={() => setWeek(0)}>
                    Hoje
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeek((value) => value + 1)}
                    aria-label="Próxima semana"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
              <div className="calendar-week">
                {[
                  "SEG 25",
                  "TER 26",
                  "QUA 27",
                  "QUI 28",
                  "SEX 29",
                  "SÁB 30",
                  "DOM 31",
                ].map((day, dayIndex) => (
                  <div
                    className={`calendar-day ${dayIndex === 3 ? "current" : ""}`}
                    key={day}
                  >
                    <span>{day}</span>
                    {dayIndex === 3 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(courses[0].id)}
                      >
                        <small>19:30</small>
                        <strong>Abordagem</strong>
                        <em>18 / 24</em>
                      </button>
                    )}
                    {dayIndex === 5 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(courses[1].id)}
                      >
                        <small>18:00</small>
                        <strong>Comunicação</strong>
                        <em>12 / 12</em>
                      </button>
                    )}
                    {dayIndex === 1 && week !== 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(courses[2].id)}
                      >
                        <small>20:00</small>
                        <strong>Primeiros socorros</strong>
                        <em>9 / 16</em>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="calendar-footer">
                <span>
                  <i className="legend-swatch legend-swatch--green" />{" "}
                  Inscrições abertas
                </span>
                <span>
                  <i className="legend-swatch legend-swatch--gold" /> Lotado /
                  confirmar
                </span>
                <ActionButton
                  onClick={() => {
                    setWeek((current) => (current === 4 ? 0 : 4));
                    notify?.(
                      week === 4
                        ? "Semana atual restaurada"
                        : "Recorte mensal aberto na agenda",
                    );
                  }}
                >
                  {week === 4 ? "Voltar à semana atual" : "Ver mês completo"}{" "}
                  <ArrowRight size={12} />
                </ActionButton>
              </div>
            </section>
            <section className="domain-panel course-catalog">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">CATÁLOGO</span>
                  <h3>Turmas em destaque</h3>
                </div>
                <label className="domain-select">
                  <Filter size={13} />
                  <select
                    value={catalogFilter}
                    onChange={(event) => setCatalogFilter(event.target.value)}
                    aria-label="Filtrar cursos"
                  >
                    <option>Todos</option>
                    <option>Operacional</option>
                    <option>Formação</option>
                    <option>Especialização</option>
                    <option>Carreira</option>
                  </select>
                  <ChevronDown size={13} />
                </label>
              </div>
              <div className="course-card-list">
                {visibleCourses.map((course) => (
                  <button
                    type="button"
                    className="course-card"
                    key={course.id}
                    onClick={() => setSelectedCourse(course.id)}
                  >
                    <span className="course-date">
                      <strong>{course.date.split(" ")[0]}</strong>
                      <small>{course.date.split(" ")[1]}</small>
                    </span>
                    <span>
                      <em>{course.category}</em>
                      <strong>{course.title}</strong>
                      <small>
                        {course.time} · {course.instructor}
                      </small>
                      <ProgressBar value={course.progress} tone={course.tone} />
                    </span>
                    <span className={`status-badge ${toneClass(course.tone)}`}>
                      {course.seats}/{course.total}
                    </span>
                    <ChevronRight size={13} />
                  </button>
                ))}
                {visibleCourses.length === 0 && (
                  <div className="domain-inline-empty">
                    Nenhuma turma nesta categoria.
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </StateGate>
      {selectedCourse &&
        (() => {
          const course =
            courses.find((candidate) => candidate.id === selectedCourse) ??
            courses[0];
          return (
            <DetailDrawer
              kicker="DETALHES DA TURMA"
              title={course.title}
              onClose={() => setSelectedCourse(null)}
              actions={
                <>
                  <ActionButton onClick={() => setSelectedCourse(null)}>
                    Fechar
                  </ActionButton>
                  <ActionButton
                    primary
                    disabled={course.seats >= course.total}
                    onClick={() => {
                      setCourses((current) =>
                        current.map((candidate) =>
                          candidate.id === course.id
                            ? {
                                ...candidate,
                                seats: Math.min(candidate.total, candidate.seats + 1),
                                progress: Math.round(
                                  (Math.min(candidate.total, candidate.seats + 1) /
                                    candidate.total) *
                                    100,
                                ),
                              }
                            : candidate,
                        ),
                      );
                      run("Inscrição confirmada");
                    }}
                  >
                    {course.seats >= course.total
                      ? "Turma lotada"
                      : "Inscrever membro"}
                  </ActionButton>
                </>
              }
            >
              <span className={`status-badge ${toneClass(course.tone)}`}>
                {course.status}
              </span>
              <div className="fact-grid">
                <span>
                  Data<strong>{course.date}</strong>
                </span>
                <span>
                  Horário<strong>{course.time}</strong>
                </span>
                <span>
                  Vagas
                  <strong>
                    {course.seats} / {course.total}
                  </strong>
                </span>
                <span>
                  Instrutor<strong>{course.instructor}</strong>
                </span>
              </div>
              <h3>Requisitos</h3>
              <div className="drawer-check-list">
                {[
                  "Formação básica concluída",
                  "Mínimo de 20 horas no ciclo",
                  "Sem suspensão ativa",
                ].map((label) => (
                  <label key={label}>
                    <input type="checkbox" checked readOnly />
                    <span>
                      <strong>{label}</strong>
                      <small>Critério atendido no mock</small>
                    </span>
                  </label>
                ))}
              </div>
            </DetailDrawer>
          );
        })()}
    </DomainIntro>
  );
}

function CourseBuilder({
  notify,
  run,
  onPublish,
}: {
  notify?: (message: string) => void;
  run: (label: string) => void;
  onPublish?: (course: CourseDraft) => void;
}) {
  const [step, setStep] = useState(0);
  const [course, setCourse] = useState({
    title: "Patrulha e abordagem avançada",
    description: "Formação avançada com cenários, presença e avaliação final.",
    category: "Operacional",
    date: "2026-09-05",
    time: "19:30",
    seats: 24,
    instructor: "Ana Costa",
    rules: [
      "Patente mínima: Soldado",
      "Carga mínima: 20 horas",
      "Pré-requisito: Formação básica",
    ],
    questions: [
      "Procedimento e comunicação",
      "Tomada de decisão",
      "Relatório final",
    ],
  });
  const [published, setPublished] = useState(false);
  const [validation, setValidation] = useState("");
  const steps = [
    "Identidade",
    "Requisitos",
    "Agenda",
    "Avaliação",
    "Publicação",
  ];
  const update = <K extends keyof typeof course>(
    key: K,
    value: (typeof course)[K],
  ) => {
    setCourse((current) => ({ ...current, [key]: value }));
    setPublished(false);
    setValidation("");
  };
  const missingIdentity =
    !course.title.trim() || !course.description.trim() || !course.category;
  const missingAgenda =
    !course.date || !course.time || course.seats < 1 || !course.instructor;
  const publish = () => {
    if (missingIdentity || missingAgenda) {
      setValidation(
        missingIdentity
          ? "Preencha título, descrição e categoria antes de publicar."
          : "Preencha data, horário, vagas e instrutor antes de publicar.",
      );
      setStep(missingIdentity ? 0 : 2);
      notify?.("Revise os campos obrigatórios do curso");
      return;
    }
    setPublished(true);
    setValidation("");
    onPublish?.(course);
    run("Curso publicado");
  };
  return (
    <div className="course-builder" data-surface="builder">
      <aside className="builder-steps">
        {steps.map((label, index) => (
          <button
            type="button"
            key={label}
            className={step === index ? "active" : step > index ? "done" : ""}
            onClick={() => setStep(index)}
          >
            <span>{step > index ? <Check size={13} /> : index + 1}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </aside>
      <section className="domain-panel builder-canvas">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">ETAPA {step + 1} DE 5</span>
            <h3>{steps[step]}</h3>
          </div>
          <span
            className={`status-badge ${toneClass(published ? "good" : validation ? "danger" : "warn")}`}
          >
            {published
              ? "Publicado"
              : validation
                ? "Revisar campos"
                : "Rascunho"}
          </span>
        </div>
        {step === 0 && (
          <div className="builder-form">
            <label>
              Título do curso
              <input
                value={course.title}
                aria-invalid={!course.title.trim()}
                onChange={(event) => update("title", event.target.value)}
              />
            </label>
            <label>
              Categoria
              <select
                value={course.category}
                aria-invalid={!course.category}
                onChange={(event) => update("category", event.target.value)}
              >
                <option value="">Selecione</option>
                <option>Operacional</option>
                <option>Formação</option>
                <option>Especialização</option>
              </select>
            </label>
            <label className="builder-form-wide">
              Descrição
              <textarea
                value={course.description}
                aria-invalid={!course.description.trim()}
                onChange={(event) => update("description", event.target.value)}
              />
            </label>
          </div>
        )}
        {step === 1 && (
          <div className="builder-rule-list">
            {course.rules.map((rule, index) => (
              <label
                key={rule}
              >
                <KeyRound size={14} />
                <span>
                  <strong>Regra {index + 1}</strong>
                  <small>Regra obrigatória</small>
                </span>
                <input
                  aria-label={`Regra ${index + 1}`}
                  value={rule}
                  onChange={(event) =>
                    update(
                      "rules",
                      course.rules.map((candidate, candidateIndex) =>
                        candidateIndex === index
                          ? event.target.value
                          : candidate,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="builder-form">
            <label>
              Data
              <input
                type="date"
                value={course.date}
                aria-invalid={!course.date}
                onChange={(event) => update("date", event.target.value)}
              />
            </label>
            <label>
              Horário
              <input
                type="time"
                value={course.time}
                aria-invalid={!course.time}
                onChange={(event) => update("time", event.target.value)}
              />
            </label>
            <label>
              Vagas
              <input
                type="number"
                min="1"
                value={course.seats}
                aria-invalid={course.seats < 1}
                onChange={(event) =>
                  update("seats", Number(event.target.value) || 0)
                }
              />
            </label>
            <label>
              Instrutor
              <select
                value={course.instructor}
                aria-invalid={!course.instructor}
                onChange={(event) => update("instructor", event.target.value)}
              >
                <option value="">Selecione</option>
                <option>Ana Costa</option>
                <option>João Silva</option>
              </select>
            </label>
          </div>
        )}
        {step === 3 && (
          <div className="builder-question-list">
            {course.questions.map((question, index) => (
              <label
                key={question}
              >
                <span>0{index + 1}</span>
                <input
                  aria-label={`Questão ${index + 1}`}
                  value={question}
                  onChange={(event) =>
                    update(
                      "questions",
                      course.questions.map((candidate, candidateIndex) =>
                        candidateIndex === index
                          ? event.target.value
                          : candidate,
                      ),
                    )
                  }
                />
                <em>{index === 2 ? "Prática" : "Teórica"}</em>
              </label>
            ))}
          </div>
        )}
        {step === 4 && (
          <div className="publish-review">
            <CircleCheck size={35} />
            <h3>{course.title || "Curso sem título"}</h3>
            <p>{course.description || "Descrição pendente."}</p>
            <div className="fact-grid">
              <span>
                Categoria<strong>{course.category || "Pendente"}</strong>
              </span>
              <span>
                Data e hora
                <strong>
                  {course.date || "Pendente"} · {course.time || "—"}
                </strong>
              </span>
              <span>
                Vagas
                <strong>{course.seats > 0 ? course.seats : "Pendente"}</strong>
              </span>
              <span>
                Instrutor<strong>{course.instructor || "Pendente"}</strong>
              </span>
              <span>
                Regras<strong>{course.rules.filter(Boolean).length}</strong>
              </span>
              <span>
                Questões<strong>{course.questions.filter(Boolean).length}</strong>
              </span>
            </div>
          </div>
        )}
        {validation && (
          <p className="settings-field-error" role="alert">
            {validation}
          </p>
        )}
        <div className="builder-actions">
          <ActionButton
            disabled={step === 0}
            onClick={() => setStep((value) => Math.max(0, value - 1))}
          >
            <ChevronLeft size={13} /> Anterior
          </ActionButton>
          <ActionButton
            primary
            disabled={published && step === 4}
            onClick={() => {
              if (step < 4) setStep((value) => value + 1);
              else publish();
            }}
          >
            {step < 4 ? (
              <>
                Continuar <ChevronRight size={13} />
              </>
            ) : published ? (
              <>
                <CircleCheck size={13} /> Curso publicado
              </>
            ) : (
              <>
                <Check size={13} /> Publicar curso
              </>
            )}
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

function ActivitySurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [period, setPeriod] = useState("8 semanas");
  const [selectedWeek, setSelectedWeek] = useState(7);
  const [risk, setRisk] = useState("Todos");
  const [ruleHours, setRuleHours] = useState(32);
  const [ruleDraft, setRuleDraft] = useState("32");
  const [editingRule, setEditingRule] = useState(false);
  const [ruleError, setRuleError] = useState("");
  const [alertsReviewed, setAlertsReviewed] = useState(false);
  const [selectedRiskPerson, setSelectedRiskPerson] = useState<Person | null>(
    null,
  );
  const weekly = [58, 64, 72, 69, 81, 76, 88, 82];
  const riskPeople = people.filter(
    (person) =>
      risk === "Todos" ||
      (risk === "Crítico"
        ? person.score < 60
        : risk === "Atenção"
          ? person.score >= 60 && person.score < 80
          : person.score >= 80),
  );
  const saveActivityRule = () => {
    const hours = Number(ruleDraft);
    if (!Number.isFinite(hours) || hours < 1 || hours > 80) {
      setRuleError("Informe uma carga entre 1 e 80 horas.");
      return;
    }
    setRuleHours(hours);
    setEditingRule(false);
    setRuleError("");
    run(`Meta semanal atualizada para ${hours}h`);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="EFETIVO · ATIVIDADE E INATIVIDADE"
        title="Saúde operacional por ciclo"
        description="Compare carga, metas e sinais de inatividade antes que virem pendências do comando."
        actions={
          <>
            <label className="domain-select">
              <CalendarDays size={13} />
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label="Período de atividade"
              >
                <option>8 semanas</option>
                <option>4 semanas</option>
                <option>12 semanas</option>
              </select>
              <ChevronDown size={13} />
            </label>
            <ActionButton
              primary
              onClick={() => {
                setRuleDraft(String(ruleHours));
                setEditingRule(true);
              }}
            >
              <SlidersHorizontal size={13} /> Definir regra
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Meta semanal",
            value: `${ruleHours}h`,
            detail: "mínimo operacional",
            icon: <Clock3 size={14} />,
          },
          {
            label: "Média do efetivo",
            value: "34h 18m",
            detail: "+7,1% da meta",
            tone: "good",
            icon: <BarChart3 size={14} />,
          },
          {
            label: "Em atenção",
            value: "11",
            detail: "7,7% do efetivo",
            tone: "warn",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Críticos",
            value: "03",
            detail: "ação necessária",
            tone: "danger",
            icon: <ShieldAlert size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Atividade recarregada")}
        onClear={() => setViewState("ready")}
      >
        <div className="activity-layout" data-surface="chart">
          <section className="domain-panel activity-chart-panel">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">
                  TENDÊNCIA · {period.toUpperCase()}
                </span>
                <h3>Índice de atividade</h3>
              </div>
              <span className="chart-highlight">
                Semana {selectedWeek + 28}{" "}
                <strong>{weekly[selectedWeek]}%</strong>
              </span>
            </div>
            <div className="activity-line-chart">
              <div className="chart-y-labels">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>
              <svg
                viewBox="0 0 800 260"
                role="img"
                aria-label="Índice de atividade nas últimas oito semanas"
              >
                <defs>
                  <linearGradient
                    id="activity-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0" stopColor="#79c957" stopOpacity=".28" />
                    <stop offset="1" stopColor="#79c957" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[20, 80, 140, 200, 260].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    x2="780"
                    y1={y}
                    y2={y}
                    className="domain-chart-grid"
                  />
                ))}
                <path
                  d={`M 30 ${250 - weekly[0] * 2} ${weekly.map((value, index) => `L ${30 + index * 105} ${250 - value * 2}`).join(" ")} L 765 250 L 30 250 Z`}
                  fill="url(#activity-fill)"
                />
                <path
                  d={`M 30 ${250 - weekly[0] * 2} ${weekly.map((value, index) => `L ${30 + index * 105} ${250 - value * 2}`).join(" ")}`}
                  className="domain-chart-line"
                />
                {weekly.map((value, index) => (
                  <g
                    key={index}
                    className={`domain-chart-point ${selectedWeek === index ? "selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Semana ${index + 28}: ${value}%`}
                    onClick={() => setSelectedWeek(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ")
                        setSelectedWeek(index);
                    }}
                  >
                    <circle
                      cx={30 + index * 105}
                      cy={250 - value * 2}
                      r="14"
                      className="domain-chart-hit"
                    />
                    <circle
                      cx={30 + index * 105}
                      cy={250 - value * 2}
                      r="4"
                      className="domain-chart-dot"
                    />
                  </g>
                ))}
              </svg>
              <div className="chart-x-labels">
                {weekly.map((_, index) => (
                  <span key={index}>S{index + 28}</span>
                ))}
              </div>
            </div>
            <div className="activity-breakdown">
              <span>
                Horas <strong>1.024h</strong>
                <MiniBars values={[52, 65, 48, 76, 88, 72, 91, 84]} />
              </span>
              <span>
                Pontos <strong>8.482</strong>
                <MiniBars values={[45, 58, 70, 64, 82, 76, 94, 86]} />
              </span>
              <span>
                Presença <strong>91%</strong>
                <MiniBars values={[74, 80, 82, 78, 88, 90, 93, 91]} />
              </span>
            </div>
          </section>
          <section className="domain-panel risk-board">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">TRIAGEM</span>
                <h3>Risco de inatividade</h3>
              </div>
              <label className="domain-select">
                <Filter size={13} />
                <select
                  value={risk}
                  onChange={(event) => setRisk(event.target.value)}
                  aria-label="Filtrar risco"
                >
                  <option>Todos</option>
                  <option>Crítico</option>
                  <option>Atenção</option>
                  <option>Saudável</option>
                </select>
                <ChevronDown size={13} />
              </label>
            </div>
            <div className="risk-list">
              {riskPeople.map((person) => {
                const tone: Tone =
                  person.score < 60
                    ? "danger"
                    : person.score < 80
                      ? "warn"
                      : "good";
                return (
                  <button
                    type="button"
                    key={person.id}
                    onClick={() => setSelectedRiskPerson(person)}
                  >
                    <PersonAvatar person={person} />
                    <span>
                      <strong>{person.name}</strong>
                      <small>
                        {person.hours} · {person.unit}
                      </small>
                      <ProgressBar value={person.score} tone={tone} />
                    </span>
                    <span className={`status-badge ${toneClass(tone)}`}>
                      {person.score < 60
                        ? "Crítico"
                        : person.score < 80
                          ? "Atenção"
                          : "Saudável"}
                    </span>
                    <ChevronRight size={13} />
                  </button>
                );
              })}
              {riskPeople.length === 0 && (
                <div className="domain-inline-empty">
                  Nenhum membro neste nível de risco.
                </div>
              )}
            </div>
            <div className="panel-footer-action">
              <ActionButton
                disabled={alertsReviewed}
                onClick={() => {
                  setAlertsReviewed(true);
                  run("Alertas marcados como revisados");
                }}
              >
                {alertsReviewed ? "Alertas revisados" : "Revisar alertas"} <ArrowRight size={13} />
              </ActionButton>
            </div>
          </section>
        </div>
      </StateGate>
      {selectedRiskPerson && (
        <DetailDrawer
          kicker="ATIVIDADE · ANÁLISE"
          title={selectedRiskPerson.name}
          onClose={() => setSelectedRiskPerson(null)}
          actions={
            <ActionButton onClick={() => setSelectedRiskPerson(null)}>
              Fechar análise
            </ActionButton>
          }
        >
          <div className="drawer-person">
            <PersonAvatar person={selectedRiskPerson} large />
            <div>
              <span>{selectedRiskPerson.id}</span>
              <strong>{selectedRiskPerson.rank}</strong>
              <small>{selectedRiskPerson.unit}</small>
            </div>
          </div>
          <div className="fact-grid">
            <span>
              Carga atual<strong>{selectedRiskPerson.hours}</strong>
            </span>
            <span>
              Meta semanal<strong>{ruleHours}h</strong>
            </span>
            <span>
              Índice<strong>{selectedRiskPerson.score}%</strong>
            </span>
            <span>
              Situação<strong>{selectedRiskPerson.status}</strong>
            </span>
          </div>
          <ProgressBar
            value={selectedRiskPerson.score}
            tone={selectedRiskPerson.score < 60 ? "danger" : "warn"}
          />
        </DetailDrawer>
      )}
      {editingRule && (
        <DetailDrawer
          kicker="ATIVIDADE · REGRA LOCAL"
          title="Definir meta semanal"
          onClose={() => {
            setEditingRule(false);
            setRuleError("");
          }}
          actions={
            <>
              <ActionButton onClick={() => setEditingRule(false)}>
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={saveActivityRule}>
                <Check size={13} /> Salvar regra
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            A meta ajusta os indicadores somente nesta visualização local.
          </p>
          <label className="drawer-field">
            Horas mínimas por semana
            <input
              type="number"
              min="1"
              max="80"
              value={ruleDraft}
              aria-invalid={Boolean(ruleError)}
              onChange={(event) => {
                setRuleDraft(event.target.value);
                setRuleError("");
              }}
            />
          </label>
          {ruleError && (
            <p className="settings-field-error" role="alert">
              {ruleError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function MedalsSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [selected, setSelected] = useState("Honra ao Mérito");
  const [proposing, setProposing] = useState(false);
  const [recipientId, setRecipientId] = useState(people[0].id);
  const [proposalReason, setProposalReason] = useState("");
  const [proposalError, setProposalError] = useState("");
  const [proposals, setProposals] = useState<
    { id: string; medal: string; recipient: string; reason: string }[]
  >([]);
  const medals = [
    {
      name: "Honra ao Mérito",
      level: "OURO",
      grants: 12,
      description: "Contribuição extraordinária para a corporação.",
      tone: "good" as Tone,
    },
    {
      name: "Excelência Operacional",
      level: "PRATA",
      grants: 28,
      description: "Desempenho consistente em serviço e patrulha.",
      tone: "info" as Tone,
    },
    {
      name: "Instrutor Destaque",
      level: "BRONZE",
      grants: 19,
      description: "Impacto reconhecido na formação do efetivo.",
      tone: "warn" as Tone,
    },
    {
      name: "Tempo de Serviço",
      level: "DISTINÇÃO",
      grants: 42,
      description: "Marco de permanência e lealdade institucional.",
      tone: "muted" as Tone,
    },
  ];
  const active = medals.find((medal) => medal.name === selected) ?? medals[0];
  const exportCatalog = () => {
    const csv = [
      ["Honraria", "Nível", "Concessões", "Descrição"],
      ...medals.map((medal) => [
        medal.name,
        medal.level,
        medal.grants,
        medal.description,
      ]),
    ]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-honrarias.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.("Catálogo de honrarias exportado localmente");
  };
  const registerHonorProposal = () => {
    if (proposalReason.trim().length < 8) {
      setProposalError("Informe uma justificativa com pelo menos 8 caracteres.");
      return;
    }
    const recipient = people.find((person) => person.id === recipientId)!;
    setProposals((current) => [
      ...current,
      {
        id: `HON-${String(107 + current.length).padStart(3, "0")}`,
        medal: active.name,
        recipient: recipient.name,
        reason: proposalReason.trim(),
      },
    ]);
    setProposalReason("");
    setProposalError("");
    setProposing(false);
    run(`Proposta de honraria para ${recipient.name} registrada`);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="EFETIVO · RECONHECIMENTO"
        title="Medalhas e honrarias"
        description="Catálogo, concessões e trilha de reconhecimento com revisão humana obrigatória."
        actions={
          <>
            <ActionButton onClick={exportCatalog}>
              <Download size={13} /> Exportar
            </ActionButton>
            <ActionButton primary onClick={() => setProposing(true)}>
              <Award size={13} /> Propor honraria
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Honrarias ativas",
            value: "04",
            detail: "catálogo vigente",
            icon: <Award size={14} />,
          },
          {
            label: "Concessões",
            value: "101",
            detail: "+8 no ciclo",
            tone: "good",
            icon: <Users size={14} />,
          },
          {
            label: "Em revisão",
            value: String(6 + proposals.length).padStart(2, "0"),
            detail: `${proposals.length} nova(s) nesta sessão`,
            tone: "warn",
            icon: <Eye size={14} />,
          },
          {
            label: "Revogações",
            value: "01",
            detail: "últimos 90 dias",
            tone: "danger",
            icon: <History size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Honrarias recarregadas")}
        onClear={() => setViewState("ready")}
      >
        <div className="medals-layout" data-surface="catalog">
          <section className="medal-gallery">
            {medals.map((medal, index) => (
              <button
                type="button"
                className={`medal-card ${selected === medal.name ? "selected" : ""}`}
                key={medal.name}
                onClick={() => setSelected(medal.name)}
              >
                <span className={`medal-emblem medal-emblem--${index}`}>
                  <Award size={32} />
                </span>
                <em>{medal.level}</em>
                <strong>{medal.name}</strong>
                <p>{medal.description}</p>
                <small>
                  {medal.grants} concessões <ChevronRight size={12} />
                </small>
              </button>
            ))}
          </section>
          <section className="domain-panel medal-ledger">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">LEDGER · {active.level}</span>
                <h3>{active.name}</h3>
              </div>
              <span className={`status-badge ${toneClass(active.tone)}`}>
                {active.grants} concessões
              </span>
            </div>
            <p className="panel-description">{active.description}</p>
            <div className="medal-recipients">
              {people.slice(0, 4).map((person, index) => (
                <button
                  type="button"
                  key={person.id}
                  onClick={() => notify?.(`${person.name}: concessão aberta`)}
                >
                  <PersonAvatar person={person} />
                  <span>
                    <strong>{person.name}</strong>
                    <small>
                      {person.rank} · concedida em {12 + index}/08/2026
                    </small>
                  </span>
                  <ChevronRight size={13} />
                </button>
              ))}
            </div>
            <div className="decision-note">
              <ShieldAlert size={17} />
              <span>
                <strong>Concessão protegida</strong>
                <small>
                  Toda inclusão ou revogação exige confirmação do comando.
                </small>
              </span>
            </div>
            {proposals.length > 0 && (
              <div className="drawer-timeline" aria-label="Propostas locais">
                {proposals.slice(-3).map((proposal) => (
                  <span key={proposal.id}>
                    <i className={toneClass("warn")} />
                    <strong>{proposal.recipient}</strong>
                    <small>
                      {proposal.id} · {proposal.medal} · em revisão
                    </small>
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </StateGate>
      {proposing && (
        <DetailDrawer
          kicker="RECONHECIMENTO · PROPOSTA"
          title={active.name}
          onClose={() => {
            setProposing(false);
            setProposalError("");
          }}
          actions={
            <>
              <ActionButton onClick={() => setProposing(false)}>
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={registerHonorProposal}>
                <Award size={13} /> Enviar para revisão
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            A proposta entra na fila local de revisão; nenhuma concessão real é
            executada.
          </p>
          <div className="settings-form-grid">
            <label className="builder-form-wide">
              Destinatário
              <select
                value={recipientId}
                onChange={(event) => setRecipientId(event.target.value)}
              >
                {people.map((person) => (
                  <option value={person.id} key={person.id}>
                    {person.name} · {person.rank}
                  </option>
                ))}
              </select>
            </label>
            <label className="builder-form-wide">
              Justificativa
              <textarea
                value={proposalReason}
                aria-invalid={Boolean(proposalError)}
                onChange={(event) => {
                  setProposalReason(event.target.value);
                  setProposalError("");
                }}
                placeholder="Descreva o mérito e as evidências da indicação."
              />
            </label>
          </div>
          {proposalError && (
            <p className="settings-field-error" role="alert">
              {proposalError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function QueueSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<QueueRecord | null>(null);
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [decisionNote, setDecisionNote] = useState("");
  const [decisionError, setDecisionError] = useState("");
  const [records, setRecords] = useState(
    () => queueBySlug[item.slug] ?? queueBySlug.requests,
  );
  const titleBySlug: Record<string, [string, string, string]> = {
    requests: [
      "CENTRAL DE SOLICITAÇÕES",
      "Fila de solicitações",
      "Ausências, ajustes, reserva e desligamentos organizados por próximo passo.",
    ],
    "inbox-tickets": [
      "INBOX E TICKETS",
      "Atendimento e decisões",
      "Prioridade, atribuição, transcript e decisão preservados no mesmo contexto.",
    ],
    "recruits-admin": [
      "RECRUTAMENTO ADMIN",
      "Pipeline de candidaturas",
      "Triagem, analista, entrevista e decisão final em uma visão operacional.",
    ],
    "officer-candidacies": [
      "OFICIALATO",
      "Bancas e candidaturas",
      "Dossiês, pareceres e entrevistas organizados por fase da decisão.",
    ],
    registration: [
      "PORTÃO DE REGISTRO",
      "Registros e reanálises",
      "Achados, classificação, decisão e reabertura com trilha explícita.",
    ],
    "tags-identity": [
      "IDENTIDADE",
      "Tags e reconciliação",
      "Confirmações, divergências e correções de identidade em uma fila rastreável.",
    ],
    "special-units": [
      "UNIDADES ESPECIAIS",
      "Vagas, unidades e candidaturas",
      "Catálogo de unidades com vagas, nível de acesso e fluxo de atribuição.",
    ],
    "tickets-operations": [
      "CONFIGURAÇÃO DE TICKETS",
      "Operação de atendimento",
      "Canais, categorias, prioridade e automações de tickets em uma central própria.",
    ],
  };
  const [kicker, title, description] = titleBySlug[item.slug] ?? [
    "ADMINISTRAÇÃO",
    item.title,
    item.description,
  ];
  const filtered = records.filter(
    (record) =>
      `${record.id} ${record.title} ${record.owner} ${record.status}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (!showOnlyMine || /Banca|Comando|João|Ana/i.test(record.owner)),
  );
  const groups = [
    {
      label:
        item.slug === "recruits-admin"
          ? "Triagem"
          : item.slug === "tickets-operations"
            ? "Canais e categorias"
            : "Entrada",
      records: filtered.filter((_, index) => index % 3 === 0),
    },
    {
      label:
        item.slug === "recruits-admin"
          ? "Em avaliação"
          : item.slug === "tickets-operations"
            ? "Em revisão"
            : "Em andamento",
      records: filtered.filter((_, index) => index % 3 === 1),
    },
    {
      label:
        item.slug === "recruits-admin"
          ? "Decisão"
          : item.slug === "tickets-operations"
            ? "Automações"
            : "Concluídos",
      records: filtered.filter((_, index) => index % 3 === 2),
    },
  ];
  const decide = (record: QueueRecord, approved: boolean) => {
    const noteRequired =
      !approved ||
      [
        "inbox-tickets",
        "recruits-admin",
        "officer-candidacies",
        "registration",
        "tags-identity",
        "tickets-operations",
      ].includes(item.slug);
    if (noteRequired && decisionNote.trim().length < 8) {
      setDecisionError("Registre uma nota com pelo menos 8 caracteres para concluir esta decisão.");
      notify?.("Inclua a nota obrigatória antes de decidir");
      return;
    }
    const approvedStatus =
      item.slug === "tickets-operations"
        ? "Publicado"
        : item.slug === "inbox-tickets"
          ? "Resolvido"
          : "Aprovada";
    setRecords((current) =>
      current.map((candidate) =>
        candidate.id === record.id
          ? {
              ...candidate,
              status: approved ? approvedStatus : "Negada",
              tone: approved ? "good" : "danger",
              detail: `${candidate.detail} Nota local: ${decisionNote.trim() || "decisão padrão da fila"}`,
            }
          : candidate,
      ),
    );
    setSelected(null);
    setDecisionNote("");
    setDecisionError("");
    run(approved ? "Decisão aprovada" : "Decisão negada");
  };
  const assign = (record: QueueRecord) => {
    const updated = {
      ...record,
      owner: "Comando demo",
      status: item.slug === "tickets-operations" ? "Em revisão" : "Em andamento",
      tone: "warn" as Tone,
      age: "agora",
    };
    setRecords((current) =>
      current.map((candidate) =>
        candidate.id === record.id ? updated : candidate,
      ),
    );
    setSelected(updated);
    run("Atribuição atualizada");
  };
  const createRecord = () => {
    const ticketConfiguration = item.slug === "tickets-operations";
    const created: QueueRecord = {
      id: ticketConfiguration
        ? `CFG-TCK-${String(records.length + 15).padStart(2, "0")}`
        : `MOCK-${String(records.length + 1).padStart(3, "0")}`,
      title: ticketConfiguration
        ? "Nova categoria de atendimento"
        : item.actions[0] ?? "Novo registro",
      owner: ticketConfiguration ? "Configuração local" : "Comando demo",
      meta: ticketConfiguration
        ? "Categoria sem canal · revisão necessária"
        : "Registro criado nesta sessão",
      status: "Rascunho",
      tone: "info",
      age: "agora",
      detail: ticketConfiguration
        ? "Configuração de ticket criada localmente e ainda não publicada."
        : "Novo registro demonstrativo aguardando complementação.",
    };
    setRecords((current) => [created, ...current]);
    setDecisionNote("");
    setDecisionError("");
    setSelected(created);
    run(ticketConfiguration ? "Configuração de ticket criada" : "Novo registro criado");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker={`ADMINISTRAÇÃO · ${kicker}`}
        title={title}
        description={description}
        actions={
          <>
            <ActionButton onClick={() => setShowOnlyMine((value) => !value)}>
              <UserRound size={13} />{" "}
              {showOnlyMine ? "Ver todas" : "Minhas atribuições"}
            </ActionButton>
            <ActionButton
              primary
              onClick={createRecord}
            >
              <Plus size={13} /> {item.actions[0] ?? "Novo registro"}
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Em entrada",
            value: String(groups[0].records.length).padStart(2, "0"),
            detail: "fila atual",
            icon: <Archive size={14} />,
          },
          {
            label: "Em andamento",
            value: String(groups[1].records.length).padStart(2, "0"),
            detail: "requer ação",
            tone: "warn",
            icon: <Clock3 size={14} />,
          },
          {
            label: "Concluídos",
            value: String(groups[2].records.length).padStart(2, "0"),
            detail: "neste recorte",
            tone: "good",
            icon: <Check size={14} />,
          },
          {
            label: "SLA",
            value: "94%",
            detail: "dentro do prazo",
            tone: "good",
            icon: <Gauge size={14} />,
          },
        ]}
      />
      <FilterBar
        query={query}
        setQuery={setQuery}
        placeholder="Buscar ID, pessoa, status ou assunto"
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Fila recarregada")}
        onClear={() => {
          setQuery("");
          setViewState("ready");
        }}
      >
        <div className="kanban-board" data-surface="kanban">
          {groups.map((group, groupIndex) => (
            <section className="kanban-column" key={group.label}>
              <div className="kanban-heading">
                <span>
                  <i
                    className={toneClass(
                      groupIndex === 1
                        ? "warn"
                        : groupIndex === 2
                          ? "good"
                          : "muted",
                    )}
                  />
                  {group.label}
                </span>
                <b>{group.records.length}</b>
              </div>
              <div className="kanban-list">
                {group.records.map((record) => (
                  <button
                    type="button"
                    className="kanban-card"
                    key={record.id}
                    onClick={() => {
                      setSelected(record);
                      setDecisionNote("");
                      setDecisionError("");
                    }}
                  >
                    <div className="kanban-card-top">
                      <code>{record.id}</code>
                      <span
                        className={`status-badge ${toneClass(record.tone)}`}
                      >
                        {record.status}
                      </span>
                    </div>
                    <strong>{record.title}</strong>
                    <p>{record.owner}</p>
                    <small>{record.meta}</small>
                    <div className="kanban-card-footer">
                      <time>{record.age}</time>
                      <span>
                        Ver contexto <ChevronRight size={12} />
                      </span>
                    </div>
                  </button>
                ))}
                {group.records.length === 0 && (
                  <div className="kanban-empty">Nenhum item nesta etapa.</div>
                )}
              </div>
              {groupIndex === 0 && (
                <ActionButton onClick={() => run("Entrada atualizada")}>
                  <RefreshCw size={12} /> Atualizar entrada
                </ActionButton>
              )}
            </section>
          ))}
        </div>
      </StateGate>
      {selected && (
        <DetailDrawer
          kicker={`${kicker} · ${selected.id}`}
          title={selected.title}
          onClose={() => {
            setSelected(null);
            setDecisionNote("");
            setDecisionError("");
          }}
          actions={
            <>
              {!["special-units", "tickets-operations"].includes(item.slug) && (
                <ActionButton danger onClick={() => decide(selected, false)}>
                  Negar
                </ActionButton>
              )}
              <ActionButton onClick={() => assign(selected)}>
                Atribuir
              </ActionButton>
              <ActionButton primary onClick={() => decide(selected, true)}>
                {item.slug === "inbox-tickets"
                  ? "Resolver ticket"
                  : item.slug === "special-units"
                    ? "Abrir unidade"
                    : item.slug === "tickets-operations"
                      ? "Publicar configuração"
                      : "Aprovar"}
              </ActionButton>
            </>
          }
        >
          <span className={`status-badge ${toneClass(selected.tone)}`}>
            {selected.status}
          </span>
          <p className="drawer-lead">{selected.detail}</p>
          <div className="fact-grid">
            <span>
              Responsável<strong>{selected.owner}</strong>
            </span>
            <span>
              Contexto<strong>{selected.meta}</strong>
            </span>
            <span>
              Atualização<strong>{selected.age}</strong>
            </span>
            <span>
              Prioridade
              <strong>
                {selected.tone === "danger"
                  ? "Crítica"
                  : selected.tone === "warn"
                    ? "Alta"
                    : "Normal"}
              </strong>
            </span>
          </div>
          <h3>Trilha do registro</h3>
          <div className="drawer-timeline">
            {["Registro criado", "Contexto validado", selected.status].map(
              (label, index) => (
                <span key={`${label}-${index}`}>
                  <i
                    className={toneClass(index === 2 ? selected.tone : "muted")}
                  />
                  <strong>{label}</strong>
                  <small>
                    {index === 0
                      ? "sistema"
                      : index === 1
                        ? "analista demo"
                        : "estado atual"}
                  </small>
                </span>
              ),
            )}
          </div>
          <label className="drawer-note">
            Nota para decisão
            <textarea
              value={decisionNote}
              aria-invalid={Boolean(decisionError)}
              onChange={(event) => {
                setDecisionNote(event.target.value);
                setDecisionError("");
              }}
              placeholder="Registre contexto antes de decidir..."
            />
          </label>
          {decisionError && (
            <p className="settings-field-error" role="alert">
              {decisionError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function DisciplineSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [filter, setFilter] = useState("Todos");
  const [selected, setSelected] = useState<QueueRecord | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [disciplineRecords, setDisciplineRecords] =
    useState<QueueRecord[]>(caseRecords);
  const [creating, setCreating] = useState(false);
  const [occurrenceDraft, setOccurrenceDraft] = useState({
    title: "",
    owner: "",
    detail: "",
  });
  const [occurrenceError, setOccurrenceError] = useState("");
  const [revocationReason, setRevocationReason] = useState("");
  const [revocationError, setRevocationError] = useState("");
  const records = disciplineRecords.filter(
    (record) => filter === "Todos" || record.status === filter,
  );
  const exportDiscipline = () => {
    const csv = [
      ["ID", "Ocorrência", "Envolvido", "Categoria", "Situação", "Detalhe"],
      ...disciplineRecords.map((record) => [
        record.id,
        record.title,
        record.owner,
        record.meta,
        record.status,
        record.detail,
      ]),
    ]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-disciplina.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.("Relatório disciplinar exportado localmente");
  };
  const registerOccurrence = () => {
    if (
      occurrenceDraft.title.trim().length < 4 ||
      occurrenceDraft.owner.trim().length < 3 ||
      occurrenceDraft.detail.trim().length < 8
    ) {
      setOccurrenceError(
        "Preencha título, envolvido e um relato com pelo menos 8 caracteres.",
      );
      return;
    }
    const nextId = `DSP-${String(82 + disciplineRecords.length).padStart(3, "0")}`;
    setDisciplineRecords((current) => [
      {
        id: nextId,
        title: occurrenceDraft.title.trim(),
        owner: occurrenceDraft.owner.trim(),
        meta: "Ocorrência local",
        status: "Ativa",
        tone: "warn",
        age: "agora",
        detail: occurrenceDraft.detail.trim(),
      },
      ...current,
    ]);
    setOccurrenceDraft({ title: "", owner: "", detail: "" });
    setOccurrenceError("");
    setCreating(false);
    run(`Ocorrência ${nextId} registrada`);
  };
  const updateSelectedCase = (update: Partial<QueueRecord>) => {
    if (!selected) return;
    const next = { ...selected, ...update };
    setDisciplineRecords((current) =>
      current.map((record) => (record.id === next.id ? next : record)),
    );
    setSelected(next);
  };
  const revokeMeasure = () => {
    if (revocationReason.trim().length < 8) {
      setRevocationError(
        "Informe uma justificativa com pelo menos 8 caracteres.",
      );
      return;
    }
    updateSelectedCase({
      status: "Arquivada",
      tone: "muted",
      age: "agora",
      detail: `Medida revogada nesta simulação: ${revocationReason.trim()}`,
    });
    run("Medida revogada e trilha atualizada");
    setSelected(null);
    setConfirming(false);
    setRevocationReason("");
    setRevocationError("");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="ADMINISTRAÇÃO · DISCIPLINA"
        title="Casos, medidas e cumprimento"
        description="Histórico imutável do caso, calendário de medidas e ações sensíveis com confirmação explícita."
        actions={
          <>
            <ActionButton onClick={exportDiscipline}>
              <Download size={13} /> Exportar
            </ActionButton>
            <ActionButton primary onClick={() => setCreating(true)}>
              <Plus size={13} /> Registrar ocorrência
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Ocorrências abertas",
            value: String(
              disciplineRecords.filter((record) => record.status === "Ativa")
                .length,
            ).padStart(2, "0"),
            detail: `${disciplineRecords.filter((record) => record.age === "agora").length} nova(s) nesta sessão`,
            tone: "warn",
            icon: <FileText size={14} />,
          },
          {
            label: "Advertências ativas",
            value: "04",
            detail: "1 vence em 7 dias",
            tone: "danger",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Suspensões",
            value: "02",
            detail: "1 programada",
            tone: "warn",
            icon: <Pause size={14} />,
          },
          {
            label: "Cumprimento",
            value: "96%",
            detail: "últimos 90 dias",
            tone: "good",
            icon: <Check size={14} />,
          },
        ]}
      />
      <div className="discipline-toolbar">
        <div className="domain-filter-chips">
          {["Todos", "Ativa", "Programada", "Arquivada", "Concluída"].map(
            (value) => (
              <button
                type="button"
                className={filter === value ? "active" : ""}
                key={value}
                onClick={() => setFilter(value)}
              >
                {value}
              </button>
            ),
          )}
        </div>
        <ActionButton onClick={() => notify?.("Calendário disciplinar aberto")}>
          <CalendarDays size={13} /> Calendário
        </ActionButton>
      </div>
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Disciplina recarregada")}
        onClear={() => {
          setFilter("Todos");
          setViewState("ready");
        }}
      >
        <div className="discipline-layout" data-surface="timeline">
          <section className="domain-panel discipline-timeline">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">TRILHA DISCIPLINAR</span>
                <h3>Ocorrências e medidas</h3>
              </div>
              <span>{records.length} registros</span>
            </div>
            <div className="case-timeline">
              {records.map((record, index) => (
                <button
                  type="button"
                  className="case-event"
                  key={record.id}
                  onClick={() => setSelected(record)}
                >
                  <span className={`case-marker ${toneClass(record.tone)}`}>
                    <i />
                    {index < records.length - 1 && <b />}
                  </span>
                  <time>{record.age}</time>
                  <div>
                    <div>
                      <code>{record.id}</code>
                      <span
                        className={`status-badge ${toneClass(record.tone)}`}
                      >
                        {record.status}
                      </span>
                    </div>
                    <strong>{record.title}</strong>
                    <p>{record.owner}</p>
                    <small>{record.meta}</small>
                  </div>
                  <ChevronRight size={14} />
                </button>
              ))}
              {records.length === 0 && (
                <div className="domain-inline-empty">
                  Nenhum caso neste filtro.
                </div>
              )}
            </div>
          </section>
          <aside className="domain-panel discipline-calendar">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">AGENDA</span>
                <h3>Próximas medidas</h3>
              </div>
              <CalendarDays size={15} />
            </div>
            {[
              ["30 AGO", "Revisão DSP-077", "Advertência"],
              ["02 SET", "Início DSP-064", "Suspensão"],
              ["08 SET", "Parecer DSP-081", "Ocorrência"],
            ].map(([date, title, type], index) => (
              <button
                type="button"
                className="discipline-date"
                key={title}
                onClick={() => notify?.(`${title}: agenda aberta`)}
              >
                <span>
                  <strong>{date.split(" ")[0]}</strong>
                  <small>{date.split(" ")[1]}</small>
                </span>
                <div>
                  <strong>{title}</strong>
                  <small>
                    {type} ·{" "}
                    {index === 1 ? "Ação necessária" : "Revisão do comando"}
                  </small>
                </div>
                <ChevronRight size={13} />
              </button>
            ))}
            <div className="decision-note">
              <LockKeyhole size={17} />
              <span>
                <strong>Ações auditáveis</strong>
                <small>
                  Revogar, suspender ou desligar exige justificativa.
                </small>
              </span>
            </div>
          </aside>
        </div>
      </StateGate>
      {selected && (
        <DetailDrawer
          kicker={`CASO ${selected.id}`}
          title={selected.title}
          onClose={() => {
            setSelected(null);
            setConfirming(false);
            setRevocationReason("");
            setRevocationError("");
          }}
          actions={
            <>
              {confirming ? (
                <>
                  <ActionButton onClick={() => setConfirming(false)}>
                    Cancelar
                  </ActionButton>
                  <ActionButton
                    danger
                    onClick={revokeMeasure}
                  >
                    Confirmar revogação
                  </ActionButton>
                </>
              ) : (
                <>
                  <ActionButton danger onClick={() => setConfirming(true)}>
                    Revogar medida
                  </ActionButton>
                  <ActionButton
                    primary
                    onClick={() => {
                      updateSelectedCase({
                        age: "agora",
                        detail: `${selected.detail} Acompanhamento local registrado.`,
                      });
                      run("Acompanhamento registrado na trilha");
                      setSelected(null);
                    }}
                  >
                    Registrar acompanhamento
                  </ActionButton>
                </>
              )}
            </>
          }
        >
          <span className={`status-badge ${toneClass(selected.tone)}`}>
            {selected.status}
          </span>
          <p className="drawer-lead">{selected.detail}</p>
          {confirming && (
            <>
              <div className="destructive-confirm">
                <AlertTriangle size={18} />
                <div>
                  <strong>Confirmar ação sensível?</strong>
                  <p>
                    Nenhum dado real será alterado. A justificativa ficará na
                    trilha local deste caso.
                  </p>
                </div>
              </div>
              <label className="drawer-field">
                Justificativa obrigatória
                <textarea
                  value={revocationReason}
                  aria-invalid={Boolean(revocationError)}
                  onChange={(event) => {
                    setRevocationReason(event.target.value);
                    setRevocationError("");
                  }}
                  placeholder="Explique por que a medida deve ser revogada."
                />
              </label>
              {revocationError && (
                <p className="settings-field-error" role="alert">
                  {revocationError}
                </p>
              )}
            </>
          )}
          <div className="fact-grid">
            <span>
              Envolvido<strong>{selected.owner}</strong>
            </span>
            <span>
              Categoria<strong>{selected.meta}</strong>
            </span>
            <span>
              Responsável<strong>Comando demo</strong>
            </span>
            <span>
              Próxima revisão<strong>30/08/2026</strong>
            </span>
          </div>
          <h3>Histórico imutável</h3>
          <div className="drawer-timeline">
            {[
              "Ocorrência recebida",
              "Evidências revisadas",
              "Medida registrada",
            ].map((label, index) => (
              <span key={label}>
                <i
                  className={toneClass(index === 2 ? selected.tone : "muted")}
                />
                <strong>{label}</strong>
                <small>{index + 1} registro(s) de auditoria</small>
              </span>
            ))}
          </div>
        </DetailDrawer>
      )}
      {creating && (
        <DetailDrawer
          kicker="DISCIPLINA · NOVA OCORRÊNCIA"
          title="Registrar ocorrência local"
          onClose={() => {
            setCreating(false);
            setOccurrenceError("");
          }}
          actions={
            <>
              <ActionButton onClick={() => setCreating(false)}>
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={registerOccurrence}>
                <Plus size={13} /> Registrar
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            O registro será adicionado somente à linha do tempo desta sessão.
          </p>
          <div className="settings-form-grid">
            <label>
              Título
              <input
                value={occurrenceDraft.title}
                onChange={(event) => {
                  setOccurrenceDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }));
                  setOccurrenceError("");
                }}
                placeholder="Ex.: Advertência verbal"
              />
            </label>
            <label>
              Envolvido
              <input
                value={occurrenceDraft.owner}
                onChange={(event) => {
                  setOccurrenceDraft((current) => ({
                    ...current,
                    owner: event.target.value,
                  }));
                  setOccurrenceError("");
                }}
                placeholder="ID e nome do membro"
              />
            </label>
            <label className="builder-form-wide">
              Relato
              <textarea
                value={occurrenceDraft.detail}
                onChange={(event) => {
                  setOccurrenceDraft((current) => ({
                    ...current,
                    detail: event.target.value,
                  }));
                  setOccurrenceError("");
                }}
                placeholder="Descreva o contexto e a medida sugerida."
              />
            </label>
          </div>
          {occurrenceError && (
            <p className="settings-field-error" role="alert">
              {occurrenceError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function FinanceSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [period, setPeriod] = useState("Ciclo atual");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [ledgerFilter, setLedgerFilter] = useState("Todos");
  const [creatingProject, setCreatingProject] = useState(false);
  const [projectDraft, setProjectDraft] = useState({ title: "", goal: "" });
  const [projectError, setProjectError] = useState("");
  const [projects, setProjects] = useState([
    {
      id: "PRJ-021",
      title: "Fundo de equipamento",
      raised: 8420,
      goal: 12000,
      supporters: 38,
      state: "Ativo",
    },
    {
      id: "PRJ-018",
      title: "Apoio a instrução",
      raised: 3180,
      goal: 5000,
      supporters: 17,
      state: "Em captação",
    },
    {
      id: "PRJ-014",
      title: "Infraestrutura de eventos",
      raised: 7600,
      goal: 7600,
      supporters: 44,
      state: "Concluído",
    },
  ]);
  const [ledgerEntries, setLedgerEntries] = useState([
    {
      id: "LED-774",
      date: "31 AGO · 10:42",
      type: "Contribuição",
      description: "Apoio espontâneo · ID oculto",
      value: "+ R$ 250,00",
      tone: "good" as Tone,
    },
    {
      id: "LED-771",
      date: "30 AGO · 18:05",
      type: "Despesa",
      description: "Material de instrução · comprovante",
      value: "- R$ 180,00",
      tone: "danger" as Tone,
    },
    {
      id: "LED-768",
      date: "29 AGO · 21:16",
      type: "Contribuição",
      description: "Projeto PRJ-021 · confirmado",
      value: "+ R$ 420,00",
      tone: "good" as Tone,
    },
    {
      id: "LED-761",
      date: "28 AGO · 14:30",
      type: "Ajuste",
      description: "Conciliação documental",
      value: "R$ 0,00",
      tone: "muted" as Tone,
    },
  ]);
  const ledger = ledgerEntries.filter(
    (entry) => ledgerFilter === "Todos" || entry.type === ledgerFilter,
  );
  const createProject = () => {
    const goal = Number(projectDraft.goal.replace(/[^0-9.,]/g, "").replace(",", "."));
    if (projectDraft.title.trim().length < 4 || !Number.isFinite(goal) || goal < 100) {
      setProjectError("Informe um título e uma meta numérica de pelo menos R$ 100.");
      return;
    }
    const id = `PRJ-${String(22 + projects.length).padStart(3, "0")}`;
    setProjects((current) => [
      {
        id,
        title: projectDraft.title.trim(),
        raised: 0,
        goal,
        supporters: 0,
        state: "Em captação",
      },
      ...current,
    ]);
    setProjectDraft({ title: "", goal: "" });
    setProjectError("");
    setCreatingProject(false);
    run(`Projeto ${id} criado localmente`);
  };
  const exportCashflow = () => {
    downloadArtifact(
      "choque-portal-fluxo-financeiro.json",
      JSON.stringify(
        {
          source: "CHOQUE Portal",
          period,
          generatedAt: new Date().toISOString(),
          entries: [42, 68, 52, 81, 74, 90, 66, 84, 58, 76, 92, 70],
          exits: [10, 33, 17, 46, 39, 55, 31, 49, 23, 41, 57, 35],
        },
        null,
        2,
      ),
    );
    notify?.("Série do gráfico exportada localmente");
  };
  const exportLedger = () => {
    const csv = [
      ["ID", "Data", "Tipo", "Descrição", "Valor"],
      ...ledger.map((entry) => [
        entry.id,
        entry.date,
        entry.type,
        entry.description,
        entry.value,
      ]),
    ]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-transparencia.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.("Ledger filtrado exportado localmente");
  };
  const simulateContribution = (projectId: string) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              raised: Math.min(project.goal, project.raised + 250),
              supporters: project.supporters + 1,
            }
          : project,
      ),
    );
    setLedgerEntries((current) => [
      {
        id: `LED-${775 + current.length}`,
        date: "AGORA",
        type: "Contribuição",
        description: `Simulação local · ${projectId}`,
        value: "+ R$ 250,00",
        tone: "good" as Tone,
      },
      ...current,
    ]);
    run("Contribuição simulada e ledger atualizado");
  };
  const exportCertificate = (project: (typeof projects)[number]) => {
    downloadArtifact(
      `choque-portal-certificado-${project.id.toLowerCase()}.txt`,
      [
        "CHOQUE PORTAL · CERTIFICADO DEMONSTRATIVO",
        `Projeto: ${project.title} (${project.id})`,
        `Valor simulado captado: R$ ${project.raised.toLocaleString("pt-BR")}`,
        `Emitido em: ${new Date().toLocaleString("pt-BR")}`,
        "Documento local sem validade financeira.",
      ].join("\n"),
      "text/plain;charset=utf-8",
    );
    notify?.("Certificado demonstrativo preparado para download");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="ADMINISTRAÇÃO · TRANSPARÊNCIA"
        title="Projetos e fluxo financeiro"
        description="Acompanhe metas, contribuições, despesas e certificados sem executar pagamentos reais."
        status="FINANCEIRO DEMONSTRATIVO"
        actions={
          <>
            <label className="domain-select">
              <CalendarDays size={13} />
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label="Período financeiro"
              >
                <option>Ciclo atual</option>
                <option>30 dias</option>
                <option>90 dias</option>
              </select>
              <ChevronDown size={13} />
            </label>
            <ActionButton primary onClick={() => setCreatingProject(true)}>
              <Plus size={13} /> Criar projeto
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Em projetos",
            value: `R$ ${(projects.reduce((total, project) => total + project.raised, 0) / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`,
            detail: period.toLowerCase(),
            tone: "good",
            icon: <BarChart3 size={14} />,
          },
          {
            label: "Contribuições",
            value: "R$ 12,7 mil",
            detail: "99 confirmadas",
            tone: "good",
            icon: <ArrowDown size={14} />,
          },
          {
            label: "Despesas",
            value: "R$ 4,8 mil",
            detail: "31 lançamentos",
            tone: "warn",
            icon: <FileText size={14} />,
          },
          {
            label: "Conciliação",
            value: "100%",
            detail: "sem divergências",
            tone: "good",
            icon: <Shield size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Financeiro recarregado")}
        onClear={() => setViewState("ready")}
      >
        <div className="finance-layout" data-surface="financial">
          <section className="domain-panel finance-projects">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">PROJETOS</span>
                <h3>Captação e execução</h3>
              </div>
              <span className="domain-live">
                <i /> ledger íntegro
              </span>
            </div>
            <div className="project-grid">
              {projects.map((project) => {
                const progress = Math.round(
                  (project.raised / project.goal) * 100,
                );
                return (
                  <button
                    type="button"
                    className="project-card"
                    key={project.id}
                    onClick={() => setSelectedProject(project.id)}
                  >
                    <div>
                      <code>{project.id}</code>
                      <span
                        className={`status-badge ${toneClass(statusTone(project.state))}`}
                      >
                        {project.state}
                      </span>
                    </div>
                    <strong>{project.title}</strong>
                    <p>
                      <b>R$ {project.raised.toLocaleString("pt-BR")}</b> de R${" "}
                      {project.goal.toLocaleString("pt-BR")}
                    </p>
                    <ProgressBar
                      value={progress}
                      tone={progress >= 100 ? "good" : "warn"}
                    />
                    <small>
                      {project.supporters} apoiadores · {progress}%
                    </small>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="domain-panel finance-chart">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">FLUXO · 30 DIAS</span>
                <h3>Entradas e saídas</h3>
              </div>
              <ActionButton onClick={exportCashflow}>
                <Download size={12} />
              </ActionButton>
            </div>
            <div className="cashflow-bars">
              {[42, 68, 52, 81, 74, 90, 66, 84, 58, 76, 92, 70].map(
                (value, index) => (
                  <span key={index}>
                    <i style={{ height: `${value}%` }} />
                    <b style={{ height: `${Math.max(10, value - 35)}%` }} />
                  </span>
                ),
              )}
            </div>
            <div className="cashflow-legend">
              <span>
                <i className="legend-swatch legend-swatch--green" /> Entradas
              </span>
              <span>
                <i className="legend-swatch legend-swatch--red" /> Saídas
              </span>
              <strong>Saldo + R$ 7.940,00</strong>
            </div>
          </section>
          <section className="domain-panel finance-ledger">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">LEDGER</span>
                <h3>Últimos lançamentos</h3>
              </div>
              <div className="domain-filter-chips">
                {["Todos", "Contribuição", "Despesa", "Ajuste"].map(
                  (filter) => (
                    <button
                      type="button"
                      className={ledgerFilter === filter ? "active" : ""}
                      key={filter}
                      onClick={() => setLedgerFilter(filter)}
                    >
                      {filter}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="ledger-list">
              {ledger.map((entry) => (
                <button
                  type="button"
                  key={entry.id}
                  onClick={() =>
                    notify?.(`${entry.id}: comprovante visual aberto`)
                  }
                >
                  <code>{entry.id}</code>
                  <time>{entry.date}</time>
                  <span>
                    <strong>{entry.description}</strong>
                    <small>{entry.type}</small>
                  </span>
                  <b className={toneClass(entry.tone)}>{entry.value}</b>
                  <ChevronRight size={13} />
                </button>
              ))}
            </div>
            <div className="panel-footer-action">
              <ActionButton onClick={exportLedger}>
                <Download size={12} /> Exportar transparência
              </ActionButton>
            </div>
          </section>
        </div>
      </StateGate>
      {selectedProject &&
        (() => {
          const project =
            projects.find((candidate) => candidate.id === selectedProject) ??
            projects[0];
          return (
            <DetailDrawer
              kicker={`PROJETO ${project.id}`}
              title={project.title}
              onClose={() => setSelectedProject(null)}
              actions={
                <>
                  <ActionButton onClick={() => exportCertificate(project)}>
                    Emitir certificado
                  </ActionButton>
                  <ActionButton
                    primary
                    onClick={() => {
                      simulateContribution(project.id);
                    }}
                  >
                    Simular contribuição
                  </ActionButton>
                </>
              }
            >
              <span
                className={`status-badge ${toneClass(statusTone(project.state))}`}
              >
                {project.state}
              </span>
              <div className="finance-big-value">
                R$ {project.raised.toLocaleString("pt-BR")}
                <small>
                  captados de R$ {project.goal.toLocaleString("pt-BR")}
                </small>
              </div>
              <ProgressBar
                value={Math.round((project.raised / project.goal) * 100)}
              />
              <div className="fact-grid">
                <span>
                  Apoiadores<strong>{project.supporters}</strong>
                </span>
                <span>
                  Confirmado<strong>100%</strong>
                </span>
                <span>
                  Despesas<strong>12</strong>
                </span>
                <span>
                  Atualização<strong>agora</strong>
                </span>
              </div>
              <p className="drawer-lead">
                Transação apenas demonstrativa. Nenhum Pix, cobrança ou
                pagamento é criado.
              </p>
            </DetailDrawer>
          );
        })()}
      {creatingProject && (
        <DetailDrawer
          kicker="TRANSPARÊNCIA · NOVO PROJETO"
          title="Criar projeto demonstrativo"
          onClose={() => {
            setCreatingProject(false);
            setProjectError("");
          }}
          actions={
            <>
              <ActionButton onClick={() => setCreatingProject(false)}>
                Cancelar
              </ActionButton>
              <ActionButton primary onClick={createProject}>
                <Plus size={13} /> Criar projeto
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            O projeto e seus valores existirão apenas nesta sessão local.
          </p>
          <div className="settings-form-grid">
            <label className="builder-form-wide">
              Nome do projeto
              <input
                value={projectDraft.title}
                onChange={(event) => {
                  setProjectDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }));
                  setProjectError("");
                }}
                placeholder="Ex.: Renovação do centro de instrução"
              />
            </label>
            <label className="builder-form-wide">
              Meta em reais
              <input
                inputMode="decimal"
                value={projectDraft.goal}
                onChange={(event) => {
                  setProjectDraft((current) => ({
                    ...current,
                    goal: event.target.value,
                  }));
                  setProjectError("");
                }}
                placeholder="Ex.: 15000"
              />
            </label>
          </div>
          {projectError && (
            <p className="settings-field-error" role="alert">
              {projectError}
            </p>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function AuditSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Todos");
  const [selected, setSelected] = useState<string | null>(null);
  const [follow, setFollow] = useState(true);
  const [showOrigin, setShowOrigin] = useState(false);
  const [events, setEvents] = useState([
    {
      id: "EVT-9F21",
      time: "21:47:31",
      type: "Operação",
      event: "SHIFT_STARTED",
      actor: "João Silva",
      origin: "Discord",
      correlation: "corr_2b84",
      tone: "good" as Tone,
      detail: "Serviço iniciado no canal ALFA-02.",
    },
    {
      id: "EVT-9F20",
      time: "21:47:30",
      type: "Sistema",
      event: "MEMBER_ROLE_SYNCED",
      actor: "Sistema",
      origin: "Outbox",
      correlation: "corr_2b83",
      tone: "info" as Tone,
      detail: "Cargo e patente reconciliados sem divergência.",
    },
    {
      id: "EVT-9F18",
      time: "21:47:28",
      type: "Recrutamento",
      event: "FORM_ACCEPTED",
      actor: "Marina Oliveira",
      origin: "Portal",
      correlation: "corr_2b81",
      tone: "good" as Tone,
      detail: "Formulário público validado e encaminhado à triagem.",
    },
    {
      id: "EVT-9F14",
      time: "21:46:52",
      type: "Segurança",
      event: "PERMISSION_DENIED",
      actor: "Perfil Membro",
      origin: "Web",
      correlation: "corr_2b77",
      tone: "danger" as Tone,
      detail: "Acesso ao módulo de disciplina negado pelo RBAC.",
    },
    {
      id: "EVT-9F10",
      time: "21:45:08",
      type: "Sistema",
      event: "OUTBOX_RETRY",
      actor: "Worker",
      origin: "Queue",
      correlation: "corr_2b73",
      tone: "warn" as Tone,
      detail: "Segunda tentativa agendada para sincronização Discord.",
    },
    {
      id: "EVT-9F02",
      time: "21:42:11",
      type: "Administração",
      event: "REQUEST_APPROVED",
      actor: "Ana Costa",
      origin: "Central",
      correlation: "corr_2b65",
      tone: "good" as Tone,
      detail: "Solicitação SOL-0187 aprovada com nota de auditoria.",
    },
  ]);
  const filtered = events.filter(
    (event) =>
      (type === "Todos" || event.type === type) &&
      `${event.id} ${event.event} ${event.actor} ${event.correlation}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const active = events.find((event) => event.id === selected);
  const payload = active
    ? JSON.stringify(
        {
          event: active.event,
          actor: active.actor,
          delivered: true,
          mock: true,
        },
        null,
        2,
      )
    : "";
  const exportAuditTrail = () => {
    const csv = [
      ["ID", "Horário", "Tipo", "Evento", "Ator", "Origem", "Correlação"],
      ...filtered.map((event) => [
        event.id,
        event.time,
        event.type,
        event.event,
        event.actor,
        event.origin,
        event.correlation,
      ]),
    ]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    downloadArtifact(
      "choque-portal-auditoria.csv",
      `\ufeff${csv}`,
      "text/csv;charset=utf-8",
    );
    notify?.(`${filtered.length} evento(s) exportado(s) localmente`);
  };
  const reprocessEvent = () => {
    if (!active) return;
    setEvents((current) =>
      current.map((event) =>
        event.id === active.id
          ? {
              ...event,
              event: "OUTBOX_DELIVERED",
              tone: "good" as Tone,
              time: new Date().toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
              detail: "Pendência reprocessada e entrega local confirmada.",
            }
          : event,
      ),
    );
    run(`${active.id} reprocessado com sucesso`);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="INTELIGÊNCIA · AUDITORIA"
        title="Trilha de mudanças e entregas"
        description="Consulte eventos cronológicos, atores, origens e correlações sem perder rastreabilidade."
        actions={
          <>
            <ActionButton onClick={() => setFollow((value) => !value)}>
              <Activity size={13} /> {follow ? "Pausar live" : "Retomar live"}
            </ActionButton>
            <ActionButton onClick={exportAuditTrail}>
              <Download size={13} /> Exportar
            </ActionButton>
          </>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Eventos hoje",
            value: "1.284",
            detail: "+8,2% ontem",
            icon: <Activity size={14} />,
          },
          {
            label: "Entregues",
            value: "99,4%",
            detail: "outbox íntegra",
            tone: "good",
            icon: <Check size={14} />,
          },
          {
            label: "Pendentes",
            value: "02",
            detail: "retry agendado",
            tone: "warn",
            icon: <Clock3 size={14} />,
          },
          {
            label: "Falhas críticas",
            value: "00",
            detail: "últimas 24h",
            tone: "good",
            icon: <Shield size={14} />,
          },
        ]}
      />
      <FilterBar
        query={query}
        setQuery={setQuery}
        placeholder="Buscar evento, ator, ID ou correlação"
        filters={[
          "Todos",
          "Operação",
          "Sistema",
          "Recrutamento",
          "Segurança",
          "Administração",
        ]}
        activeFilter={type}
        setActiveFilter={setType}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Auditoria recarregada")}
        onClear={() => {
          setQuery("");
          setType("Todos");
          setViewState("ready");
        }}
      >
        <div className="audit-layout" data-surface="timeline">
          <section className="domain-panel audit-stream">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">EVENT STREAM</span>
                <h3>Linha do tempo</h3>
              </div>
              <span className={`domain-live ${follow ? "" : "paused"}`}>
                <i /> {follow ? "acompanhando" : "pausado"}
              </span>
            </div>
            <div className="audit-events">
              {filtered.map((event) => (
                <button
                  type="button"
                  className={`audit-event ${selected === event.id ? "selected" : ""}`}
                  key={event.id}
                  onClick={() => {
                    setSelected(event.id);
                    setShowOrigin(false);
                  }}
                >
                  <span
                    className={`audit-event-dot ${toneClass(event.tone)}`}
                  />
                  <time>{event.time}</time>
                  <span>
                    <code>{event.event}</code>
                    <strong>{event.detail}</strong>
                    <small>
                      {event.actor} · {event.origin}
                    </small>
                  </span>
                  <em>{event.correlation}</em>
                  <ChevronRight size={13} />
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="domain-inline-empty">
                  Nenhum evento corresponde aos filtros.
                </div>
              )}
            </div>
          </section>
          <aside className="domain-panel audit-inspector">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">INSPECTOR</span>
                <h3>{active ? active.id : "Selecione um evento"}</h3>
              </div>
              <FileClock size={15} />
            </div>
            {active ? (
              <>
                <span className={`status-badge ${toneClass(active.tone)}`}>
                  {active.type}
                </span>
                <p className="panel-description">{active.detail}</p>
                <div className="fact-grid">
                  <span>
                    Ator<strong>{active.actor}</strong>
                  </span>
                  <span>
                    Origem<strong>{active.origin}</strong>
                  </span>
                  <span>
                    Horário<strong>{active.time}</strong>
                  </span>
                  <span>
                    Correlação<strong>{active.correlation}</strong>
                  </span>
                </div>
                <h4>Payload resumido</h4>
                <pre className="audit-payload">{payload}</pre>
                <div className="stack-actions">
                  <ActionButton onClick={() => setShowOrigin((value) => !value)}>
                    <Eye size={13} /> Ver origem
                  </ActionButton>
                  {active.tone === "warn" && (
                    <ActionButton
                      primary
                      onClick={reprocessEvent}
                    >
                      <RefreshCw size={13} /> Reprocessar
                    </ActionButton>
                  )}
                </div>
                {showOrigin && (
                  <div className="decision-note">
                    <GitBranch size={17} />
                    <span>
                      <strong>{active.origin} · origem simulada</strong>
                      <small>
                        /mock/events/{active.correlation} · leitura local, sem
                        chamada externa
                      </small>
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="audit-placeholder">
                <FileClock size={30} />
                <strong>Contexto do evento</strong>
                <span>
                  Selecione uma linha para inspecionar ator, origem e payload.
                </span>
              </div>
            )}
          </aside>
        </div>
      </StateGate>
    </DomainIntro>
  );
}

function SettingsForms({
  item,
  notify,
  viewState,
  setViewState,
  run,
  tab,
  setTab,
  tabs,
}: Props & {
  viewState: ViewState;
  setViewState: (value: ViewState) => void;
  run: (label: string) => void;
  tab: number;
  setTab: (value: number) => void;
  tabs: string[];
}) {
  const [dirty, setDirty] = useState(false);
  const [settings, setSettings] = useState({
    organization: "CHOQUE BGR",
    timezone: "America/Sao_Paulo",
    alerts: true,
    publicRecruitment: true,
    channel: "#choque-central",
    voice: "Call Operacional 01",
    role: "@CHOQUE",
    rank: "Cabo",
  });
  const update = (key: keyof typeof settings, value: string | boolean) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setDirty(true);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="SISTEMA · CONFIGURAÇÕES"
        title="Configuração operacional"
        description="Canais, cargos, patentes, RBAC e painéis com prévia e auditoria de alteração."
        status={dirty ? "ALTERAÇÕES NÃO SALVAS" : "CONFIGURAÇÃO ÍNTEGRA"}
        actions={
          <>
            <ActionButton
              disabled={!dirty}
              onClick={() => {
                setDirty(false);
                notify?.("Alterações descartadas");
              }}
            >
              Descartar
            </ActionButton>
            <ActionButton
              primary
              disabled={!dirty}
              onClick={() => {
                setDirty(false);
                run("Configurações salvas");
              }}
            >
              <Check size={13} /> Salvar alterações
            </ActionButton>
          </>
        }
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Configurações recarregadas")}
        onClear={() => setViewState("ready")}
      >
        <div className="settings-layout" data-surface="settings">
          <aside className="settings-index">
            <span className="eyebrow">NESTA SEÇÃO</span>
            {tabs.map((label, index) => (
              <button
                type="button"
                className={tab === index ? "active" : ""}
                key={label}
                onClick={() => setTab(index)}
              >
                <span>0{index + 1}</span>
                {label}
                <ChevronRight size={12} />
              </button>
            ))}
            <div className="settings-audit-note">
              <History size={15} />
              <span>
                <strong>Última alteração</strong>
                <small>Admin demo · hoje 18:42</small>
              </span>
            </div>
          </aside>
          <section className="domain-panel settings-form-panel">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">{tabs[tab].toUpperCase()}</span>
                <h3>
                  {tab === 0
                    ? "Identidade e comportamento"
                    : tab === 1
                      ? "Destinos Discord"
                      : tab === 2
                        ? "Vínculos de acesso"
                        : tab === 3
                          ? "Estrutura de patentes"
                          : "Publicação de painéis"}
                </h3>
              </div>
              <span className="status-badge domain-tone domain-tone--good">
                Validado
              </span>
            </div>
            {tab === 0 && (
              <div className="settings-form-grid">
                <label>
                  Nome da organização
                  <input
                    value={settings.organization}
                    onChange={(event) =>
                      update("organization", event.target.value)
                    }
                  />
                </label>
                <label>
                  Fuso horário
                  <select
                    value={settings.timezone}
                    onChange={(event) => update("timezone", event.target.value)}
                  >
                    <option>America/Sao_Paulo</option>
                    <option>UTC</option>
                  </select>
                </label>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={settings.alerts}
                    onChange={(event) => update("alerts", event.target.checked)}
                  />
                  <span>
                    <strong>Alertas operacionais</strong>
                    <small>Notificar comando sobre eventos críticos.</small>
                  </span>
                </label>
                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={settings.publicRecruitment}
                    onChange={(event) =>
                      update("publicRecruitment", event.target.checked)
                    }
                  />
                  <span>
                    <strong>Recrutamento público</strong>
                    <small>Exibir fluxo público de candidatura.</small>
                  </span>
                </label>
              </div>
            )}
            {tab === 1 && (
              <div className="settings-form-grid">
                <label>
                  Canal principal
                  <input
                    value={settings.channel}
                    onChange={(event) => update("channel", event.target.value)}
                  />
                </label>
                <label>
                  Call operacional
                  <input
                    value={settings.voice}
                    onChange={(event) => update("voice", event.target.value)}
                  />
                </label>
                <SettingsPreview
                  title="Prévia de destino"
                  value={`${settings.channel} · ${settings.voice}`}
                  notify={notify}
                />
              </div>
            )}
            {tab === 2 && (
              <div className="settings-form-grid">
                <label>
                  Cargo base
                  <input
                    value={settings.role}
                    onChange={(event) => update("role", event.target.value)}
                  />
                </label>
                <label>
                  Perfil vinculado
                  <select defaultValue="Membro" onChange={() => setDirty(true)}>
                    <option>Membro</option>
                    <option>Graduado</option>
                    <option>Comando</option>
                  </select>
                </label>
                <SettingsPreview
                  title="Regra RBAC"
                  value={`${settings.role} recebe perfil Membro`}
                  notify={notify}
                />
              </div>
            )}
            {tab === 3 && (
              <div className="settings-form-grid">
                <label>
                  Patente selecionada
                  <select
                    value={settings.rank}
                    onChange={(event) => update("rank", event.target.value)}
                  >
                    <option>Soldado</option>
                    <option>Cabo</option>
                    <option>3º Sargento</option>
                  </select>
                </label>
                <label>
                  Ordem
                  <input
                    type="number"
                    defaultValue="2"
                    onChange={() => setDirty(true)}
                  />
                </label>
                <SettingsPreview
                  title="Sincronização"
                  value={`${settings.rank} · ordem 02 · cargo Discord mapeado`}
                  notify={notify}
                />
              </div>
            )}
            {tab === 4 && (
              <div className="settings-form-grid">
                <SettingsPreview
                  title="Painel de recrutamento"
                  value="Publicado · versão 12"
                  notify={notify}
                />
                <SettingsPreview
                  title="Painel de ponto"
                  value="Publicado · versão 08"
                  notify={notify}
                />
                <SettingsPreview
                  title="Painel de cursos"
                  value="Rascunho · versão 03"
                  notify={notify}
                />
              </div>
            )}
          </section>
          <aside className="domain-panel settings-preview-panel">
            <span className="eyebrow">IMPACTO</span>
            <h3>Antes de publicar</h3>
            <div className="impact-list">
              <span>
                <Check size={13} /> Validação local concluída
              </span>
              <span>
                <Check size={13} /> Permissões verificadas
              </span>
              <span>
                <AlertTriangle size={13} /> 2 consumidores afetados
              </span>
            </div>
            <p>
              O portal isolado simula edição e feedback. A integração real
              continuará pelo adapter do projeto principal.
            </p>
            <ActionButton
              onClick={() => notify?.("Histórico de configuração aberto")}
            >
              <History size={13} /> Ver histórico
            </ActionButton>
          </aside>
        </div>
      </StateGate>
    </DomainIntro>
  );
}

function SettingsPreview({
  title,
  value,
  notify,
}: {
  title: string;
  value: string;
  notify?: (message: string) => void;
}) {
  return (
    <button
      type="button"
      className="settings-preview"
      onClick={() => notify?.(`${title}: prévia aberta`)}
    >
      <span>
        <Eye size={14} />
      </span>
      <div>
        <strong>{title}</strong>
        <small>{value}</small>
      </div>
      <ChevronRight size={13} />
    </button>
  );
}

function BackupSurface({
  item,
  notify,
  viewState,
  setViewState,
  run,
}: Props & {
  viewState: ViewState;
  setViewState: (value: ViewState) => void;
  run: (label: string) => void;
}) {
  const [selected, setSelected] = useState("BKP-0901");
  const [restoring, setRestoring] = useState(false);
  const [backups, setBackups] = useState([
    {
      id: "BKP-0901",
      date: "31/08/2026 · 04:00",
      size: "248 MB",
      checksum: "sha256:c4…91",
      state: "Validado",
      tone: "good" as Tone,
    },
    {
      id: "BKP-0894",
      date: "24/08/2026 · 04:00",
      size: "241 MB",
      checksum: "sha256:a2…7f",
      state: "Validado",
      tone: "good" as Tone,
    },
    {
      id: "BKP-0887",
      date: "17/08/2026 · 04:00",
      size: "236 MB",
      checksum: "sha256:f8…42",
      state: "Expira em 2d",
      tone: "warn" as Tone,
    },
    {
      id: "BKP-0880",
      date: "10/08/2026 · 04:00",
      size: "229 MB",
      checksum: "sha256:9d…aa",
      state: "Arquivado",
      tone: "muted" as Tone,
    },
  ]);
  const createSnapshot = () => {
    const id = `BKP-${String(902 + backups.length).padStart(4, "0")}`;
    const snapshot = {
      id,
      date: `${new Date().toLocaleDateString("pt-BR")} · agora`,
      size: `${250 + backups.length} MB`,
      checksum: `sha256:mock…${String(backups.length + 1).padStart(2, "0")}`,
      state: "Validado",
      tone: "good" as Tone,
    };
    setBackups((current) => [snapshot, ...current]);
    setSelected(id);
    setRestoring(false);
    run("Snapshot criado");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="SISTEMA · CONTINUIDADE"
        title="Backups e recuperação"
        description="Snapshots, validade, retenção e ensaio de restauração sem tocar em arquivos ou bancos reais."
        status="COFRE MOCK / ÍNTEGRO"
        actions={
          <ActionButton primary onClick={createSnapshot}>
            <Plus size={13} /> Criar snapshot
          </ActionButton>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Último snapshot",
            value: backups[0]?.id === "BKP-0901" ? "há 6h" : "agora",
            detail: backups[0]?.date ?? "sem snapshots",
            tone: "good",
            icon: <Archive size={14} />,
          },
          {
            label: "Retenção",
            value: "30 dias",
            detail: `${backups.length} snapshots`,
            icon: <History size={14} />,
          },
          {
            label: "Validade",
            value: "100%",
            detail: "checksums íntegros",
            tone: "good",
            icon: <Shield size={14} />,
          },
          {
            label: "Próximo",
            value: "em 18h",
            detail: "agendado",
            icon: <Clock3 size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Backups recarregados")}
        onClear={() => setViewState("ready")}
      >
        <div className="backup-layout" data-surface="backup">
          <section className="domain-panel backup-vault">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">SNAPSHOTS</span>
                <h3>Cofre de recuperação</h3>
              </div>
              <span className="domain-live">
                <i /> checksums OK
              </span>
            </div>
            {backups.map((backup) => (
              <button
                type="button"
                className={`backup-row ${selected === backup.id ? "selected" : ""}`}
                key={backup.id}
                onClick={() => setSelected(backup.id)}
              >
                <span className="backup-icon">
                  <Archive size={17} />
                </span>
                <span>
                  <code>{backup.id}</code>
                  <strong>{backup.date}</strong>
                  <small>
                    {backup.size} · {backup.checksum}
                  </small>
                </span>
                <span className={`status-badge ${toneClass(backup.tone)}`}>
                  {backup.state}
                </span>
                <ChevronRight size={13} />
              </button>
            ))}
          </section>
          <aside className="domain-panel restore-rehearsal">
            <span className="eyebrow">ENSAIO DE RECUPERAÇÃO</span>
            <div className="restore-icon">
              <RefreshCw size={28} />
            </div>
            <h3>{selected}</h3>
            <p>
              Valide sequência e impacto em ambiente isolado. Nenhum arquivo
              real será restaurado.
            </p>
            <div className="restore-steps">
              {[
                "Validar checksum",
                "Preparar sandbox",
                "Aplicar snapshot",
                "Executar smoke",
              ].map((label, index) => (
                <span
                  className={restoring && index < 3 ? "done" : ""}
                  key={label}
                >
                  <i>
                    {restoring && index < 3 ? <Check size={12} /> : index + 1}
                  </i>
                  {label}
                </span>
              ))}
            </div>
            <ActionButton
              primary
              onClick={() => {
                setRestoring(true);
                run("Restauração simulada");
              }}
            >
              <Play size={13} /> Simular restauração
            </ActionButton>
          </aside>
        </div>
      </StateGate>
    </DomainIntro>
  );
}

function SyncSurface({
  item,
  notify,
  viewState,
  setViewState,
  run,
}: Props & {
  viewState: ViewState;
  setViewState: (value: ViewState) => void;
  run: (label: string) => void;
}) {
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [jobs, setJobs] = useState([
    {
      id: "JOB-9021",
      title: "Identidade e cargos",
      count: "18 divergências",
      state: "Pendente",
      tone: "warn" as Tone,
      attempts: 0,
    },
    {
      id: "JOB-9018",
      title: "Patentes",
      count: "0 divergências",
      state: "Concluído",
      tone: "good" as Tone,
      attempts: 1,
    },
    {
      id: "JOB-9014",
      title: "Presença de voz",
      count: "312 eventos",
      state: "Concluído",
      tone: "good" as Tone,
      attempts: 1,
    },
    {
      id: "JOB-9009",
      title: "Permissões RBAC",
      count: "2 falhas",
      state: "Revisão",
      tone: "danger" as Tone,
      attempts: 2,
    },
  ]);
  const executeMockJob = (jobId = "JOB-9021", label = "Job local iniciado") => {
    setJobs((current) =>
      current.map((job) =>
        job.id === jobId
          ? {
              ...job,
              state: "Em execução",
              tone: "info" as Tone,
              attempts: job.attempts + 1,
            }
          : job,
      ),
    );
    run(label);
    window.setTimeout(
      () =>
        setJobs((current) =>
          current.map((job) =>
            job.id === jobId
              ? {
                  ...job,
                  state: "Concluído",
                  tone: "good" as Tone,
                  count: "0 divergências",
                }
              : job,
          ),
        ),
      420,
    );
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="SISTEMA · DISCORD"
        title={
          item.slug === "identity-discord"
            ? "Identidade, cargos e permissões"
            : "Reconciliação e jobs Discord"
        }
        description="Compare estado desejado e observado, pré-visualize divergências e acompanhe cada job local."
        status="GATEWAY EXTERNO SIMULADO"
        actions={
          <>
            <ActionButton
              onClick={() => {
                setPreview(true);
                run("Prévia preparada");
              }}
            >
              <Eye size={13} /> Pré-visualizar sync
            </ActionButton>
            <ActionButton primary onClick={() => executeMockJob()}>
              <Play size={13} /> Executar mock
            </ActionButton>
          </>
        }
      />
      <Tabs
        tabs={["Jobs", "Divergências", "Mapeamentos", "Histórico"]}
        active={tab}
        onChange={setTab}
      />
      <MetricStrip
        metrics={[
          {
            label: "Jobs hoje",
            value: "14",
            detail: "12 concluídos",
            tone: "good",
            icon: <GitBranch size={14} />,
          },
          {
            label: "Divergências",
            value: "18",
            detail: "6 críticas",
            tone: "warn",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Mapeamentos",
            value: "42",
            detail: "cargos e perfis",
            icon: <KeyRound size={14} />,
          },
          {
            label: "Último sync",
            value: "há 3 min",
            detail: "sem falhas",
            tone: "good",
            icon: <Check size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Jobs recarregados")}
        onClear={() => setViewState("ready")}
      >
        <div className="sync-layout" data-surface="jobs">
          <section className="domain-panel sync-pipeline">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">PIPELINE DE JOBS</span>
                <h3>Estado de reconciliação</h3>
              </div>
              <span className="domain-live">
                <i /> worker local
              </span>
            </div>
            {jobs.map((job, index) => (
              <button
                type="button"
                className="sync-job"
                key={job.id}
                onClick={() => setSelected(job.id)}
              >
                <span className={`sync-job-marker ${toneClass(job.tone)}`}>
                  {job.state === "Concluído" ? (
                    <Check size={13} />
                  ) : job.state === "Revisão" ? (
                    <AlertTriangle size={13} />
                  ) : (
                    <Clock3 size={13} />
                  )}
                  {index < jobs.length - 1 && <i />}
                </span>
                <span>
                  <code>{job.id}</code>
                  <strong>{job.title}</strong>
                  <small>
                    {job.count} · {job.attempts} tentativa(s)
                  </small>
                </span>
                <span className={`status-badge ${toneClass(job.tone)}`}>
                  {job.state}
                </span>
                <ChevronRight size={13} />
              </button>
            ))}
          </section>
          <aside className="domain-panel divergence-board">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">DIVERGÊNCIAS</span>
                <h3>Maior impacto</h3>
              </div>
              <Filter size={14} />
            </div>
            {[
              ["Cargo ausente", "@CHOQUE", "6 membros", "danger"],
              ["Patente diferente", "Cabo ↔ Soldado", "8 membros", "warn"],
              ["Perfil sem vínculo", "@Instrutor", "4 membros", "warn"],
            ].map(([title, detail, count, tone]) => (
              <button
                type="button"
                className="divergence-row"
                key={title}
                onClick={() => notify?.(`${title}: comparação aberta`)}
              >
                <span className={toneClass(tone as Tone)}>
                  <AlertTriangle size={13} />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </span>
                <b>{count}</b>
                <ChevronRight size={12} />
              </button>
            ))}
            <div className="decision-note">
              <Eye size={17} />
              <span>
                <strong>Preview obrigatório</strong>
                <small>
                  Aplicação real exige revisão das mudanças propostas.
                </small>
              </span>
            </div>
          </aside>
        </div>
      </StateGate>
      {(selected || preview) &&
        (() => {
          const job =
            jobs.find((candidate) => candidate.id === selected) ?? jobs[0];
          return (
            <DetailDrawer
              kicker={preview ? "PRÉVIA DE RECONCILIAÇÃO" : "DETALHES DO JOB"}
              title={preview ? "18 mudanças propostas" : job.id}
              onClose={() => {
                setSelected(null);
                setPreview(false);
              }}
              actions={
                <>
                  <ActionButton
                    onClick={() => {
                      setSelected(null);
                      setPreview(false);
                    }}
                  >
                    Fechar
                  </ActionButton>
                  <ActionButton
                    primary
                    onClick={() => {
                      executeMockJob(
                        job.id,
                        preview
                          ? "Prévia aplicada no mock"
                          : "Job reprocessado",
                      );
                      setSelected(null);
                      setPreview(false);
                    }}
                  >
                    {preview ? "Aplicar no mock" : "Reprocessar job"}
                  </ActionButton>
                </>
              }
            >
              <span className={`status-badge ${toneClass(job.tone)}`}>
                {job.state}
              </span>
              <div className="sync-diff">
                <div>
                  <span>ESTADO OBSERVADO</span>
                  <strong>@Membro · Soldado</strong>
                  <small>Discord mock</small>
                </div>
                <ArrowRight size={20} />
                <div>
                  <span>ESTADO DESEJADO</span>
                  <strong>@CHOQUE · Cabo</strong>
                  <small>Cadastro mock</small>
                </div>
              </div>
              <div className="fact-grid">
                <span>
                  Divergências<strong>{job.count}</strong>
                </span>
                <span>
                  Tentativas<strong>{job.attempts}</strong>
                </span>
                <span>
                  Worker<strong>local</strong>
                </span>
                <span>
                  Correlação<strong>corr_2b84</strong>
                </span>
              </div>
              <p className="drawer-lead">
                Nenhum cargo, usuário ou servidor Discord real será alterado.
              </p>
            </DetailDrawer>
          );
        })()}
    </DomainIntro>
  );
}

type SystemModule = {
  id: string;
  title: string;
  category: string;
  state: "Ativo" | "Somente leitura" | "Desativado";
  detail: string;
  impact: string;
  tone: Tone;
};

function SystemControlSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [lockdown, setLockdown] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [lockdownReason, setLockdownReason] = useState(
    "Simulação de postura de segurança",
  );
  const [lastLockdownReason, setLastLockdownReason] = useState("");
  const [sessions, setSessions] = useState([
    {
      id: "SES-001",
      profile: "Admin",
      detail: "Agora · Chrome / Windows",
      state: "Permitida",
      origin: "Chrome / Windows",
      activity: "agora",
    },
    {
      id: "SES-002",
      profile: "Comando",
      detail: "há 14 min · Discord OAuth",
      state: "Permitida",
      origin: "Discord OAuth",
      activity: "há 14 min",
    },
    {
      id: "SES-003",
      profile: "Instrutor",
      detail: "há 42 min · Firefox",
      state: "Permitida",
      origin: "Firefox",
      activity: "há 42 min",
    },
    {
      id: "SES-004",
      profile: "Perfil desconhecido",
      detail: "há 2 h · sessão expirada",
      state: "Revogada",
      origin: "Sessão expirada",
      activity: "há 2 h",
    },
  ]);
  const [moduleReason, setModuleReason] = useState("");
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    "Manutenção programada: acompanhe os módulos afetados nesta central.",
  );
  const [maintenanceDraft, setMaintenanceDraft] = useState(
    "Manutenção programada: acompanhe os módulos afetados nesta central.",
  );
  const [maintenanceError, setMaintenanceError] = useState("");
  const [modules, setModules] = useState<SystemModule[]>([
    {
      id: "recruitment",
      title: "Recrutamento",
      category: "Público",
      state: "Ativo",
      detail: "Formulário, avaliação e candidatura.",
      impact: "Portal público e triagem",
      tone: "good",
    },
    {
      id: "courses",
      title: "Cursos e turmas",
      category: "Efetivo",
      state: "Ativo",
      detail: "Catálogo, agenda, presença e certificados.",
      impact: "Formação e progressão",
      tone: "good",
    },
    {
      id: "discord",
      title: "Reconciliação Discord",
      category: "Sistema",
      state: "Somente leitura",
      detail: "Cargos, patentes e identidade.",
      impact: "18 divergências pendentes",
      tone: "warn",
    },
    {
      id: "finance",
      title: "Transparência",
      category: "Administração",
      state: "Ativo",
      detail: "Projetos, ledger e certificados.",
      impact: "Consulta demonstrativa",
      tone: "good",
    },
    {
      id: "legacy",
      title: "Bridge legado",
      category: "Infraestrutura",
      state: "Desativado",
      detail: "Compatibilidade temporária encerrada.",
      impact: "Nenhum consumidor ativo",
      tone: "muted",
    },
  ]);
  const tabsByType: Record<string, string[]> = {
    settings: ["Geral", "Canais", "Cargos e RBAC", "Patentes", "Painéis"],
    security: ["Postura de segurança", "Sessões", "Matriz RBAC", "Eventos"],
    maintenance: ["Módulos", "Dependências", "Mensagens", "Histórico"],
    "discord-sync": ["Jobs", "Divergências", "Mapeamentos", "Histórico"],
    "identity-discord": [
      "Permissões",
      "Mapeamento de cargos",
      "Reconciliação",
      "Jobs",
    ],
    backups: ["Visão geral", "Snapshots", "Retenção", "Restauração"],
    integrity: ["Integridade", "Achados", "Correlação", "Histórico"],
  };
  const tabs = tabsByType[item.slug] ?? [
    "Visão geral",
    "Configuração",
    "Histórico",
  ];
  if (item.slug === "settings")
    return (
      <SettingsForms
        item={item}
        notify={notify}
        viewState={viewState}
        setViewState={setViewState}
        run={run}
        tab={tab}
        setTab={setTab}
        tabs={tabs}
      />
    );
  if (item.slug === "backups")
    return (
      <BackupSurface
        item={item}
        notify={notify}
        viewState={viewState}
        setViewState={setViewState}
        run={run}
      />
    );
  if (item.slug === "discord-sync" || item.slug === "identity-discord")
    return (
      <SyncSurface
        item={item}
        notify={notify}
        viewState={viewState}
        setViewState={setViewState}
        run={run}
      />
    );
  if (item.slug === "security")
    return (
      <DomainIntro item={item}>
        <SurfaceHeader
          kicker="SISTEMA · SEGURANÇA"
          title="Postura, sessões e permissões"
          description="Risco consolidado, lockdown e revogação de sessões com confirmação literal."
          status={lockdown ? "LOCKDOWN ATIVO" : "POSTURA NORMAL"}
          actions={
            <ActionButton
              danger={!lockdown}
              primary={lockdown}
              onClick={() => setSelected("lockdown")}
            >
              <LockKeyhole size={13} />{" "}
              {lockdown ? "Encerrar lockdown" : "Ativar lockdown"}
            </ActionButton>
          }
        />
        <MetricStrip
          metrics={[
            {
              label: "Postura",
              value: lockdown ? "Restrita" : "Normal",
              detail: lockdown ? "ações limitadas" : "sem incidentes",
              tone: lockdown ? "danger" : "good",
              icon: <Shield size={14} />,
            },
            {
              label: "Sessões ativas",
              value: String(
                sessions.filter((session) => session.state === "Permitida")
                  .length,
              ).padStart(2, "0"),
              detail: `${sessions.length} sessões observadas`,
              tone: "good",
              icon: <Users size={14} />,
            },
            {
              label: "Negativas RBAC",
              value: "08",
              detail: "últimas 24h",
              tone: "warn",
              icon: <LockKeyhole size={14} />,
            },
            {
              label: "Integridade",
              value: "100%",
              detail: "guild verificada",
              tone: "good",
              icon: <Check size={14} />,
            },
          ]}
        />
        <Tabs tabs={tabs} active={tab} onChange={setTab} />
        <StateToolbar state={viewState} setState={setViewState} />
        <StateGate
          state={viewState}
          onRetry={() => run("Segurança recarregada")}
          onClear={() => setViewState("ready")}
        >
          <div className="security-layout" data-surface="security">
            <section
              className={`security-posture ${lockdown ? "security-posture--danger" : ""}`}
            >
              <div className="security-shield">
                <ShieldAlert size={34} />
              </div>
              <span className="eyebrow">POSTURA ATUAL</span>
              <h2>{lockdown ? "LOCKDOWN ATIVO" : "OPERAÇÃO NORMAL"}</h2>
              <p>
                {lockdown
                  ? "Ações administrativas reduzidas enquanto o incidente é avaliado."
                  : "Controles ativos, nenhuma sessão suspeita e matriz RBAC íntegra."}
              </p>
              <div className="security-posture-line">
                <span>
                  Confiança<strong>{lockdown ? "42%" : "98%"}</strong>
                </span>
                <ProgressBar
                  value={lockdown ? 42 : 98}
                  tone={lockdown ? "danger" : "good"}
                />
              </div>
            </section>
            <section className="domain-panel security-sessions">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">SESSÕES</span>
                  <h3>Acessos ativos</h3>
                </div>
                <ActionButton onClick={() => run("Sessões atualizadas")}>
                  <RefreshCw size={12} />
                </ActionButton>
              </div>
              {sessions.map((session) => (
                <button
                  type="button"
                  className="session-row"
                  key={session.id}
                  onClick={() => setSelected(`session:${session.id}`)}
                >
                  <span className="session-icon">
                    <KeyRound size={14} />
                  </span>
                  <span>
                    <strong>{session.profile}</strong>
                    <small>{session.detail}</small>
                  </span>
                  <span
                    className={`status-badge ${toneClass(session.state === "Permitida" ? "good" : "danger")}`}
                  >
                    {session.state}
                  </span>
                  <ChevronRight size={13} />
                </button>
              ))}
            </section>
            <section className="domain-panel rbac-preview">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">RBAC</span>
                  <h3>Cobertura por perfil</h3>
                </div>
                <span>5 perfis</span>
              </div>
              {[
                ["Membro", 34],
                ["Graduado", 58],
                ["Instrutor", 67],
                ["Comando", 88],
                ["Admin", 100],
              ].map(([profile, coverage]) => (
                <button
                  type="button"
                  className="rbac-row"
                  key={profile}
                  onClick={() =>
                    notify?.(`${profile}: matriz de permissão aberta`)
                  }
                >
                  <span>{profile}</span>
                  <ProgressBar value={Number(coverage)} />
                  <strong>{coverage}%</strong>
                  <ChevronRight size={12} />
                </button>
              ))}
            </section>
          </div>
        </StateGate>
        {selected === "lockdown" && (
          <DetailDrawer
            kicker="AÇÃO DE SEGURANÇA"
            title={lockdown ? "Encerrar lockdown" : "Ativar lockdown"}
            onClose={() => {
              setSelected(null);
              setConfirmText("");
              setLockdownReason("Simulação de postura de segurança");
            }}
            actions={
              <>
                <ActionButton onClick={() => setSelected(null)}>
                  Cancelar
                </ActionButton>
                <ActionButton
                  danger={!lockdown}
                  primary={lockdown}
                  disabled={
                    confirmText !== (lockdown ? "ENCERRAR" : "LOCKDOWN") ||
                    lockdownReason.trim().length < 8
                  }
                  onClick={() => {
                    setLastLockdownReason(lockdownReason.trim());
                    setLockdown((value) => !value);
                    setSelected(null);
                    setConfirmText("");
                    setLockdownReason("Simulação de postura de segurança");
                    run(lockdown ? "Lockdown encerrado" : "Lockdown ativado");
                  }}
                >
                  Confirmar
                </ActionButton>
              </>
            }
          >
            <div className="destructive-confirm">
              <AlertTriangle size={20} />
              <div>
                <strong>Ação sensível no cenário</strong>
                <p>
                  Digite <b>{lockdown ? "ENCERRAR" : "LOCKDOWN"}</b> para
                  validar confirmação literal.
                </p>
              </div>
            </div>
            <label className="drawer-note">
              Confirmação
              <input
                value={confirmText}
                onChange={(event) =>
                  setConfirmText(event.target.value.toUpperCase())
                }
                placeholder={lockdown ? "ENCERRAR" : "LOCKDOWN"}
              />
            </label>
            <label className="drawer-note">
              Justificativa
              <textarea
                value={lockdownReason}
                aria-invalid={lockdownReason.trim().length < 8}
                onChange={(event) => setLockdownReason(event.target.value)}
                placeholder="Explique o motivo da mudança de postura..."
              />
            </label>
            {lockdownReason.trim().length < 8 && (
              <p className="settings-field-error" role="alert">
                A justificativa é obrigatória e deve ter ao menos 8 caracteres.
              </p>
            )}
          </DetailDrawer>
        )}
        {lastLockdownReason && (
          <span className="sr-only" role="status">
            Última justificativa de segurança: {lastLockdownReason}
          </span>
        )}
        {selected?.startsWith("session:") &&
          (() => {
            const session = sessions.find(
              (candidate) => candidate.id === selected.split(":")[1],
            );
            if (!session) return null;
            return (
              <DetailDrawer
                kicker="SESSÃO OBSERVADA"
                title={session.profile}
                onClose={() => setSelected(null)}
                actions={
                  <>
                    <ActionButton onClick={() => setSelected(null)}>
                      Fechar
                    </ActionButton>
                    <ActionButton
                      danger
                      disabled={session.state === "Revogada"}
                      onClick={() => {
                        setSessions((current) =>
                          current.map((candidate) =>
                            candidate.id === session.id
                              ? {
                                  ...candidate,
                                  state: "Revogada",
                                  detail: "agora · revogada nesta simulação",
                                  activity: "revogada agora",
                                }
                              : candidate,
                          ),
                        );
                        setSelected(null);
                        run(`${session.id} revogada localmente`);
                      }}
                    >
                      {session.state === "Revogada"
                        ? "Sessão revogada"
                        : "Revogar sessão"}
                    </ActionButton>
                  </>
                }
              >
                <div className="fact-grid">
                  <span>
                    Perfil<strong>{session.profile}</strong>
                  </span>
                  <span>
                    Origem<strong>{session.origin}</strong>
                  </span>
                  <span>
                    Última atividade<strong>{session.activity}</strong>
                  </span>
                  <span>
                    Situação<strong>{session.state}</strong>
                  </span>
                </div>
                <p className="drawer-lead">
                  Revogação simulada. Nenhum token real será invalidado.
                </p>
              </DetailDrawer>
            );
          })()}
      </DomainIntro>
    );
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="SISTEMA · CONTROLE DE MÓDULOS"
        title="Manutenção e dependências"
        description="Estados, impacto, motivo e relações entre módulos antes de qualquer alteração."
        actions={
          <ActionButton
            primary
            onClick={() => {
              setMaintenanceDraft(maintenanceMessage);
              setMaintenanceError("");
              setSelected("__maintenance-message");
            }}
          >
            <Edit3 size={13} /> Definir mensagem
          </ActionButton>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Ativos",
            value: String(
              modules.filter((module) => module.state === "Ativo").length,
            ).padStart(2, "0"),
            detail: "operando normalmente",
            tone: "good",
            icon: <Play size={14} />,
          },
          {
            label: "Somente leitura",
            value: String(
              modules.filter((module) => module.state === "Somente leitura")
                .length,
            ).padStart(2, "0"),
            detail: "1 dependência",
            tone: "warn",
            icon: <Eye size={14} />,
          },
          {
            label: "Desativados",
            value: String(
              modules.filter((module) => module.state === "Desativado").length,
            ).padStart(2, "0"),
            detail: "sem consumidores",
            icon: <Pause size={14} />,
          },
          {
            label: "Saúde",
            value: "97%",
            detail: "dependências OK",
            tone: "good",
            icon: <Gauge size={14} />,
          },
        ]}
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Módulos recarregados")}
        onClear={() => setViewState("ready")}
      >
        <div className="decision-note" role="status">
          <Bell size={17} />
          <span>
            <strong>Mensagem ativa de manutenção</strong>
            <small>{maintenanceMessage}</small>
          </span>
        </div>
        <div className="module-control-grid" data-surface="module-control">
          {modules.map((module) => (
            <button
              type="button"
              className="module-control-card"
              key={module.id}
              onClick={() => {
                setSelected(module.id);
                setModuleReason("");
              }}
            >
              <div>
                <span className="module-control-icon">
                  <Layers3 size={17} />
                </span>
                <span className={`status-badge ${toneClass(module.tone)}`}>
                  {module.state}
                </span>
              </div>
              <strong>{module.title}</strong>
              <em>{module.category}</em>
              <p>{module.detail}</p>
              <small>{module.impact}</small>
              <div className="module-dependency-line">
                <i />
                <i />
                <i />
                <span>3 dependências</span>
              </div>
            </button>
          ))}
        </div>
      </StateGate>
      {selected === "__maintenance-message" && (
        <DetailDrawer
          kicker="MANUTENÇÃO · COMUNICAÇÃO"
          title="Definir mensagem"
          onClose={() => {
            setSelected(null);
            setMaintenanceError("");
          }}
          actions={
            <>
              <ActionButton onClick={() => setSelected(null)}>
                Cancelar
              </ActionButton>
              <ActionButton
                primary
                onClick={() => {
                  if (maintenanceDraft.trim().length < 8) {
                    setMaintenanceError(
                      "A mensagem precisa ter ao menos 8 caracteres.",
                    );
                    return;
                  }
                  setMaintenanceMessage(maintenanceDraft.trim());
                  setMaintenanceError("");
                  setSelected(null);
                  run("Mensagem de manutenção salva");
                }}
              >
                <Check size={13} /> Salvar mensagem
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            A mensagem será exibida somente no estado local do CHOQUE Portal.
          </p>
          <label className="drawer-note">
            Mensagem para os usuários
            <textarea
              value={maintenanceDraft}
              aria-invalid={Boolean(maintenanceError)}
              onChange={(event) => {
                setMaintenanceDraft(event.target.value);
                setMaintenanceError("");
              }}
            />
          </label>
          {maintenanceError && (
            <p className="settings-field-error" role="alert">
              {maintenanceError}
            </p>
          )}
        </DetailDrawer>
      )}
      {selected !== "__maintenance-message" &&
        selected &&
        (() => {
          const module = modules.find((candidate) => candidate.id === selected);
          if (!module) return null;
          const nextState: SystemModule["state"] =
            module.state === "Ativo" ? "Somente leitura" : "Ativo";
          return (
            <DetailDrawer
              kicker={`MÓDULO · ${module.category.toUpperCase()}`}
              title={module.title}
              onClose={() => {
                setSelected(null);
                setModuleReason("");
              }}
              actions={
                <>
                  <ActionButton
                    onClick={() => {
                      setSelected(null);
                      setModuleReason("");
                    }}
                  >
                    Cancelar
                  </ActionButton>
                  <ActionButton
                    danger={module.state === "Ativo"}
                    primary={module.state !== "Ativo"}
                    disabled={moduleReason.trim().length < 8}
                    onClick={() => {
                      setModules((current) =>
                        current.map((candidate) =>
                          candidate.id === module.id
                            ? {
                                ...candidate,
                                state: nextState,
                                tone: nextState === "Ativo" ? "good" : "warn",
                              }
                            : candidate,
                        ),
                      );
                      setSelected(null);
                      setModuleReason("");
                      run(`Módulo alterado para ${nextState}`);
                    }}
                  >
                    {module.state === "Ativo"
                      ? "Definir somente leitura"
                      : "Ativar módulo"}
                  </ActionButton>
                </>
              }
            >
              <span className={`status-badge ${toneClass(module.tone)}`}>
                {module.state}
              </span>
              <p className="drawer-lead">{module.detail}</p>
              <div className="fact-grid">
                <span>
                  Categoria<strong>{module.category}</strong>
                </span>
                <span>
                  Impacto<strong>{module.impact}</strong>
                </span>
                <span>
                  Dependências<strong>03</strong>
                </span>
                <span>
                  Atualização<strong>agora</strong>
                </span>
              </div>
              <label className="drawer-note">
                Motivo da alteração
                <textarea
                  value={moduleReason}
                  aria-invalid={moduleReason.trim().length < 8}
                  onChange={(event) => setModuleReason(event.target.value)}
                  placeholder="Motivo obrigatório para a simulação..."
                />
              </label>
              {moduleReason.trim().length < 8 && (
                <p className="settings-field-error" role="alert">
                  Informe ao menos 8 caracteres para habilitar a alteração.
                </p>
              )}
            </DetailDrawer>
          );
        })()}
    </DomainIntro>
  );
}

function AccessGateSurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const navigate = useNavigate();
  const [profile, setProfile] = useState("Membro");
  const [granted, setGranted] = useState<boolean | null>(null);
  const profiles = [
    {
      name: "Visitante",
      description: "Conteúdo público e orientações",
      access: 2,
      icon: <Eye size={18} />,
    },
    {
      name: "Membro",
      description: "Perfil, ponto, cursos e solicitações",
      access: 8,
      icon: <UserRound size={18} />,
    },
    {
      name: "Comando",
      description: "Operação, efetivo e decisões",
      access: 24,
      icon: <Shield size={18} />,
    },
    {
      name: "Administrador",
      description: "Sistema, RBAC e manutenção",
      access: 37,
      icon: <KeyRound size={18} />,
    },
  ];
  const active =
    profiles.find((candidate) => candidate.name === profile) ?? profiles[0];
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="PÚBLICO · CONTROLE DE ACESSO"
        title={
          item.slug === "visitor-access"
            ? "Orientação de acesso"
            : "Entrar na Central CHOQUE"
        }
        description="Perfis demonstrativos mostram navegação, permissões e motivos de bloqueio sem autenticação real."
        status="OAUTH DESATIVADO NO LAB"
        actions={
          <ActionButton
            onClick={() => {
              setGranted(null);
              setProfile("Visitante");
            }}
          >
            Reiniciar sessão demo
          </ActionButton>
        }
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Gate recarregado")}
        onClear={() => setViewState("ready")}
      >
        <div className="access-layout" data-surface="access-gate">
          <section className="access-brand-panel">
            <img src="/choque-crest.svg" alt="Brasão CHOQUE" />
            <span className="eyebrow">CENTRAL DE COMANDO</span>
            <h2>Escolha como explorar.</h2>
            <p>Nenhuma conta real, token Discord ou dado externo será usado.</p>
            <div className="access-security-note">
              <Shield size={17} />
              <span>
                <strong>Sessão local isolada</strong>
                <small>Perfil vale apenas até atualizar a página.</small>
              </span>
            </div>
          </section>
          <section className="domain-panel access-profile-panel">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">PERFIL DEMONSTRATIVO</span>
                <h3>Permissões visíveis</h3>
              </div>
              <span>{active.access} superfícies</span>
            </div>
            <div className="profile-selector">
              {profiles.map((candidate) => (
                <button
                  type="button"
                  className={profile === candidate.name ? "selected" : ""}
                  key={candidate.name}
                  onClick={() => {
                    setProfile(candidate.name);
                    setGranted(null);
                  }}
                >
                  <span>{candidate.icon}</span>
                  <div>
                    <strong>{candidate.name}</strong>
                    <small>{candidate.description}</small>
                  </div>
                  <b>{candidate.access}</b>
                  <Check size={13} />
                </button>
              ))}
            </div>
            <div className="access-permission-preview">
              <span className="eyebrow">ACESSO DO PERFIL</span>
              {[
                "Landing pública",
                "Meu perfil",
                "Ponto e cursos",
                "Gestão do efetivo",
                "Sistema e segurança",
              ].map((label, index) => {
                const allowed =
                  index <
                  (profile === "Visitante"
                    ? 1
                    : profile === "Membro"
                      ? 3
                      : profile === "Comando"
                        ? 4
                        : 5);
                return (
                  <span key={label} className={allowed ? "allowed" : "denied"}>
                    {allowed ? <Check size={12} /> : <LockKeyhole size={12} />}
                    {label}
                    <small>{allowed ? "Permitido" : "Restrito"}</small>
                  </span>
                );
              })}
            </div>
            <ActionButton
              primary
              onClick={() => {
                const allowed = profile !== "Visitante";
                setGranted(allowed);
                run(
                  allowed
                    ? `Perfil ${profile} selecionado`
                    : "Acesso público orientado",
                );
              }}
            >
              {profile === "Visitante"
                ? "Continuar como visitante"
                : "Entrar na central demo"}{" "}
              <ArrowRight size={13} />
            </ActionButton>
            {granted !== null && (
              <>
                <div
                  className={`access-result ${granted ? "access-result--good" : "access-result--warn"}`}
                >
                  {granted ? <CircleCheck size={18} /> : <Eye size={18} />}
                  <span>
                    <strong>
                      {granted
                        ? `Acesso ${profile} concedido`
                        : "Acesso público mantido"}
                    </strong>
                    <small>
                      {granted
                        ? "A central está pronta para navegação simulada."
                        : "Áreas protegidas continuam ocultas."}
                    </small>
                  </span>
                  <ArrowRight size={13} />
                </div>
                <ActionButton
                  primary
                  onClick={() => navigate(granted ? "/admin" : "/landing")}
                >
                  {granted ? "Abrir central demo" : "Abrir portal público"}{" "}
                  <ArrowRight size={13} />
                </ActionButton>
              </>
            )}
          </section>
        </div>
      </StateGate>
    </DomainIntro>
  );
}

type RecruitmentSelectionKind =
  | "question"
  | "group"
  | "block"
  | "criterion"
  | "resource"
  | "version"
  | "policy"
  | "quality"
  | "preview";
type RecruitmentSelection = { title: string; kind: RecruitmentSelectionKind };

function CampaignEditorEnhanced({
  published,
  setPublished,
  config,
  setConfig,
  savedConfig,
  onSave,
  tab,
  notify,
  onSelect,
  drafts = {},
}: {
  published: boolean;
  setPublished: (value: boolean) => void;
  config: CampaignConfig;
  setConfig: (value: CampaignConfig) => void;
  savedConfig: CampaignConfig;
  onSave: (value: CampaignConfig) => void;
  tab: number;
  notify?: (message: string) => void;
  onSelect: (selection: RecruitmentSelection) => void;
  drafts?: Record<string, { title: string; description: string }>;
}) {
  const [saving, setSaving] = useState(false);
  const [eligibility, setEligibility] = useState({
    identity: true,
    age: true,
    availability: false,
  });
  const [savedEligibility, setSavedEligibility] = useState(eligibility);
  const dirty = JSON.stringify(config) !== JSON.stringify(savedConfig);
  const eligibilityDirty =
    JSON.stringify(eligibility) !== JSON.stringify(savedEligibility);
  const invalid =
    !config.start ||
    !config.end ||
    config.end < config.start ||
    config.capacity < 1 ||
    config.limit < config.capacity;
  const validation =
    !config.start || !config.end
      ? "Informe o período da campanha."
      : config.end < config.start
        ? "O encerramento deve ser posterior ao início."
        : config.capacity < 1
          ? "A capacidade precisa ser maior que zero."
          : config.limit < config.capacity
            ? "O limite deve ser igual ou maior que a capacidade."
            : "";
  const save = () => {
    if (invalid || saving) return;
    setSaving(true);
    window.setTimeout(() => {
      onSave({ ...config });
      setSaving(false);
      notify?.("Configuração da campanha salva localmente");
    }, 320);
  };
  const togglePublished = () => {
    if (published) {
      setPublished(false);
      notify?.("Campanha pausada localmente");
      return;
    }
    if (dirty || invalid) {
      notify?.(
        invalid
          ? "Corrija os campos inválidos antes de abrir a campanha"
          : "Salve as configurações pendentes antes de abrir a campanha",
      );
      return;
    }
    setPublished(true);
    notify?.("Campanha aberta localmente");
  };
  const endLabel = config.end
    ? config.end.split("-").reverse().join("/")
    : "data definida";
  const displayResource = (title: string) => drafts[title]?.title ?? title;
  if (tab === 1)
    return (
      <section className="domain-panel campaign-tab-panel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">RECURSOS</span>
            <h3>Estrutura de atendimento</h3>
          </div>
          <span className="status-badge domain-tone domain-tone--good">
            Configurado
          </span>
        </div>
        <div className="resource-grid">
          <button
            type="button"
            onClick={() =>
              onSelect({ title: "Canal de candidaturas", kind: "resource" })
            }
          >
            <span>
              <Users size={17} />
            </span>
            <strong>{displayResource("Canal de candidaturas")}</strong>
            <small>#recrutamento · resposta média 14 min</small>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            onClick={() =>
              onSelect({ title: "Kit do candidato", kind: "resource" })
            }
          >
            <span>
              <FileText size={17} />
            </span>
            <strong>{displayResource("Kit do candidato")}</strong>
            <small>6 documentos publicados · revisão v08</small>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            onClick={() =>
              onSelect({ title: "Banca responsável", kind: "resource" })
            }
          >
            <span>
              <Shield size={17} />
            </span>
            <strong>{displayResource("Banca responsável")}</strong>
            <small>3 avaliadores · escala confirmada</small>
            <ChevronRight size={13} />
          </button>
        </div>
      </section>
    );
  if (tab === 2)
    return (
      <section className="domain-panel campaign-tab-panel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">ELEGIBILIDADE</span>
            <h3>Critérios antes do envio</h3>
          </div>
          <span
            className={`status-badge ${eligibilityDirty ? toneClass("warn") : toneClass("good")}`}
          >
            {eligibilityDirty ? "Alterações pendentes" : "Validado"}
          </span>
        </div>
        <div className="eligibility-checks">
          <label>
            <input
              type="checkbox"
              checked={eligibility.identity}
              onChange={(event) =>
                setEligibility({
                  ...eligibility,
                  identity: event.target.checked,
                })
              }
            />
            <span>
              <strong>Identidade Discord vinculada</strong>
              <small>Exigir identificador verificável antes da análise.</small>
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={eligibility.age}
              onChange={(event) =>
                setEligibility({ ...eligibility, age: event.target.checked })
              }
            />
            <span>
              <strong>Idade mínima confirmada</strong>
              <small>Bloquear candidaturas fora do intervalo permitido.</small>
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={eligibility.availability}
              onChange={(event) =>
                setEligibility({
                  ...eligibility,
                  availability: event.target.checked,
                })
              }
            />
            <span>
              <strong>Disponibilidade para escala</strong>
              <small>Solicitar janela de serviço no formulário.</small>
            </span>
          </label>
        </div>
        <div className="panel-footer-action">
          <ActionButton
            disabled={!eligibilityDirty}
            onClick={() => setEligibility({ ...savedEligibility })}
          >
            Descartar
          </ActionButton>
          <ActionButton
            primary
            disabled={!eligibilityDirty}
            onClick={() => {
              setSavedEligibility({ ...eligibility });
              notify?.("Critérios de elegibilidade salvos no mock");
            }}
          >
            <Check size={13} /> Salvar critérios
          </ActionButton>
        </div>
      </section>
    );
  if (tab === 3)
    return (
      <section className="domain-panel campaign-tab-panel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">HISTÓRICO</span>
            <h3>Versões da campanha</h3>
          </div>
          <History size={15} />
        </div>
        <div className="event-timeline">
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({ title: "Versão v12 · janela atual", kind: "version" })
            }
          >
            <i className={toneClass("good")} />
            <time>agora</time>
            <span>
              <strong>v12 · janela atual</strong>
              <small>
                {published ? "Publicada" : "Rascunho"} · encerramento {endLabel}
              </small>
            </span>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({
                title: "Versão v11 · capacidade revisada",
                kind: "version",
              })
            }
          >
            <i />
            <time>21 ago</time>
            <span>
              <strong>v11 · capacidade revisada</strong>
              <small>48 vagas · publicada pelo comando</small>
            </span>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({
                title: "Versão v10 · período inicial",
                kind: "version",
              })
            }
          >
            <i />
            <time>04 ago</time>
            <span>
              <strong>v10 · período inicial</strong>
              <small>Rascunho arquivado</small>
            </span>
            <ChevronRight size={13} />
          </button>
        </div>
      </section>
    );
  return (
    <div className="campaign-layout" data-surface="campaign">
      <section className="domain-panel campaign-status">
        <span className="eyebrow">JANELA ATUAL</span>
        <div className={`campaign-orb ${published ? "active" : ""}`}>
          <span>{published ? <Check size={28} /> : <Pause size={28} />}</span>
        </div>
        <h3>{published ? "Campanha aberta" : "Campanha pausada"}</h3>
        <p>
          {published
            ? `Candidaturas aceitas até ${endLabel}.`
            : "Portal público mostra orientação de retorno."}
        </p>
        <ActionButton
          primary={!published}
          danger={published}
          title={
            !published && (dirty || invalid)
              ? invalid
                ? "Corrija os campos inválidos antes de abrir"
                : "Salve as configurações antes de abrir"
              : undefined
          }
          onClick={togglePublished}
        >
          {published ? (
            <>
              <Pause size={13} /> Pausar campanha
            </>
          ) : (
            <>
              <Play size={13} /> Abrir campanha
            </>
          )}
        </ActionButton>
      </section>
      <section className="domain-panel campaign-form">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">CONFIGURAÇÃO</span>
            <h3>Período e capacidade</h3>
          </div>
          <span
            className={`status-badge ${dirty ? toneClass("warn") : toneClass("good")}`}
          >
            {dirty ? "Alterações pendentes" : "Validado"}
          </span>
        </div>
        <div className="settings-form-grid">
          <label>
            Início
            <input
              type="date"
              value={config.start}
              onChange={(event) =>
                setConfig({ ...config, start: event.target.value })
              }
              aria-invalid={config.end < config.start}
            />
          </label>
          <label>
            Encerramento
            <input
              type="date"
              value={config.end}
              onChange={(event) =>
                setConfig({ ...config, end: event.target.value })
              }
              aria-invalid={config.end < config.start}
            />
          </label>
          <label>
            Vagas estimadas
            <input
              type="number"
              min="1"
              value={config.capacity}
              onChange={(event) =>
                setConfig({
                  ...config,
                  capacity: Number(event.target.value) || 0,
                })
              }
              aria-invalid={config.capacity < 1}
            />
          </label>
          <label>
            Limite de candidaturas
            <input
              type="number"
              min="1"
              value={config.limit}
              onChange={(event) =>
                setConfig({ ...config, limit: Number(event.target.value) || 0 })
              }
              aria-invalid={config.limit < config.capacity}
            />
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={config.waitlist}
              onChange={(event) =>
                setConfig({ ...config, waitlist: event.target.checked })
              }
            />
            <span>
              <strong>Lista de espera</strong>
              <small>Manter cadastro após atingir limite.</small>
            </span>
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={config.evaluation}
              onChange={(event) =>
                setConfig({ ...config, evaluation: event.target.checked })
              }
            />
            <span>
              <strong>Avaliação obrigatória</strong>
              <small>Exigir questionário antes do envio.</small>
            </span>
          </label>
        </div>
        {validation && (
          <p className="settings-field-error" role="alert">
            {validation}
          </p>
        )}
        <div className="campaign-form-actions">
          <ActionButton disabled={!dirty || invalid || saving} onClick={save}>
            {saving ? (
              <>
                <RefreshCw size={13} className="spin" /> Salvando
              </>
            ) : (
              <>
                <Check size={13} /> Salvar configurações
              </>
            )}
          </ActionButton>
          <ActionButton
            disabled={!dirty || saving}
            onClick={() => setConfig({ ...savedConfig })}
          >
            Descartar
          </ActionButton>
        </div>
      </section>
      <section className="domain-panel campaign-funnel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">FUNIL</span>
            <h3>Conversão da campanha</h3>
          </div>
          <BarChart3 size={15} />
        </div>
        {[
          ["Visitantes", 1248, 100],
          ["Iniciadas", 312, 72],
          [
            "Enviadas",
            Math.min(config.limit, 142),
            Math.min(
              100,
              Math.round(
                (Math.min(config.limit, 142) / Math.max(1, config.limit)) * 100,
              ),
            ),
          ],
          ["Em análise", 86, 31],
          [
            "Aprovadas",
            Math.min(config.capacity, 28),
            Math.min(
              100,
              Math.round(
                (Math.min(config.capacity, 28) / Math.max(1, config.capacity)) *
                  100,
              ),
            ),
          ],
        ].map(([label, value, progress]) => (
          <span className="funnel-row" key={label}>
            <strong>{label}</strong>
            <ProgressBar value={Number(progress)} />
            <b>{value}</b>
          </span>
        ))}
      </section>
    </div>
  );
}

function FormEditorEnhanced({
  tab,
  notify,
  onSelect,
  drafts = {},
}: {
  tab: number;
  notify?: (message: string) => void;
  onSelect: (selection: RecruitmentSelection) => void;
  drafts?: Record<string, { title: string; description: string }>;
}) {
  const [groups, setGroups] = useState([
    { title: "Identificação", count: 4 },
    { title: "Conduta e princípios", count: 12 },
    { title: "Procedimentos", count: 10 },
    { title: "Disponibilidade", count: 4 },
  ]);
  const [questions, setQuestions] = useState<FormQuestion[]>([
    {
      id: "Q-07",
      title: "Postura em abordagem",
      type: "Múltipla escolha",
      required: true,
      active: true,
    },
    {
      id: "Q-08",
      title: "Comunicação sob pressão",
      type: "Múltipla escolha",
      required: true,
      active: true,
    },
    {
      id: "Q-09",
      title: "Registro de ocorrência",
      type: "Múltipla escolha",
      required: true,
      active: true,
    },
    {
      id: "Q-10",
      title: "Hierarquia e responsabilidade",
      type: "Múltipla escolha",
      required: true,
      active: true,
    },
  ]);
  const [interview, setInterview] = useState({
    duration: "30 min",
    panel: "Banca Alfa",
    record: true,
    doubleValidation: false,
  });
  const [savedInterview, setSavedInterview] = useState(interview);
  const [questionQuery, setQuestionQuery] = useState("");
  const displayTitle = (title: string) => drafts[title]?.title ?? title;
  const libraryQuestions = questions.filter((question) =>
    displayTitle(question.title)
      .toLocaleLowerCase("pt-BR")
      .includes(questionQuery.toLocaleLowerCase("pt-BR")),
  );
  const addGroup = () => {
    const title = `Novo grupo ${groups.length + 1}`;
    setGroups((current) => [...current, { title, count: 0 }]);
    onSelect({ title, kind: "group" });
    notify?.(`${title} adicionado ao rascunho`);
  };
  const addQuestion = () => {
    const question: FormQuestion = {
      id: `Q-${String(questions.length + 7).padStart(2, "0")}`,
      title: `Nova pergunta ${questions.length + 1}`,
      type: "Múltipla escolha",
      required: true,
      active: true,
    };
    setQuestions((current) => [...current, question]);
    onSelect({ title: question.title, kind: "question" });
    notify?.("Pergunta adicionada ao rascunho");
  };
  if (tab === 1)
    return (
      <section
        className="domain-panel question-builder question-library"
        data-surface="form-library"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">BANCO DE PERGUNTAS</span>
            <h3>Todos os itens da avaliação</h3>
          </div>
          <ActionButton primary onClick={addQuestion}>
            <Plus size={12} /> Nova pergunta
          </ActionButton>
        </div>
        <div className="domain-filterbar">
          <label className="domain-search">
            <Search size={14} />
            <input
              value={questionQuery}
              onChange={(event) => setQuestionQuery(event.target.value)}
              placeholder="Buscar pergunta por título"
              aria-label="Buscar pergunta por título"
            />
            {questionQuery && (
              <button
                type="button"
                onClick={() => setQuestionQuery("")}
                aria-label="Limpar busca de perguntas"
              >
                <X size={13} />
              </button>
            )}
          </label>
          <span className="status-badge domain-tone domain-tone--info">
            {libraryQuestions.length} itens
          </span>
        </div>
        {libraryQuestions.map((question) => (
          <button
            type="button"
            className="question-builder-row"
            key={question.id}
            onClick={() =>
              onSelect({ title: question.title, kind: "question" })
            }
          >
            <span className="drag-handle">⋮⋮</span>
            <span>
              <code>{question.id}</code>
              <strong>{displayTitle(question.title)}</strong>
              <small>
                {question.type} ·{" "}
                {question.required ? "obrigatória" : "opcional"}
              </small>
            </span>
            <span
              className={`status-badge ${toneClass(question.active ? "good" : "muted")}`}
            >
              {question.active ? "Ativa" : "Rascunho"}
            </span>
            <Edit3 size={13} />
          </button>
        ))}
        {libraryQuestions.length === 0 && (
          <div className="domain-inline-empty">
            Nenhuma pergunta corresponde à busca.
          </div>
        )}
      </section>
    );
  if (tab === 2) {
    const interviewDirty =
      JSON.stringify(interview) !== JSON.stringify(savedInterview);
    return (
      <section
        className="domain-panel interview-panel"
        data-surface="form-interview"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">ENTREVISTA</span>
            <h3>Roteiro e banca</h3>
          </div>
          <span
            className={`status-badge ${interviewDirty ? toneClass("warn") : toneClass("good")}`}
          >
            {interviewDirty ? "Alterações pendentes" : "Pronto"}
          </span>
        </div>
        <div className="interview-grid">
          <label>
            Tempo reservado
            <select
              value={interview.duration}
              onChange={(event) =>
                setInterview({ ...interview, duration: event.target.value })
              }
            >
              <option>20 min</option>
              <option>30 min</option>
              <option>45 min</option>
            </select>
          </label>
          <label>
            Entrevistadores
            <select
              value={interview.panel}
              onChange={(event) =>
                setInterview({ ...interview, panel: event.target.value })
              }
            >
              <option>Banca Alfa</option>
              <option>Banca Bravo</option>
              <option>Comando</option>
            </select>
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={interview.record}
              onChange={(event) =>
                setInterview({ ...interview, record: event.target.checked })
              }
            />
            <span>
              <strong>Gravar parecer</strong>
              <small>Salvar notas para revisão humana.</small>
            </span>
          </label>
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={interview.doubleValidation}
              onChange={(event) =>
                setInterview({
                  ...interview,
                  doubleValidation: event.target.checked,
                })
              }
            />
            <span>
              <strong>Exigir dupla validação</strong>
              <small>Dois avaliadores devem concluir o parecer.</small>
            </span>
          </label>
        </div>
        <div className="panel-footer-action">
          <ActionButton
            disabled={!interviewDirty}
            onClick={() => setInterview({ ...savedInterview })}
          >
            Descartar
          </ActionButton>
          <ActionButton
            primary
            disabled={!interviewDirty}
            onClick={() => {
              setSavedInterview({ ...interview });
              notify?.("Roteiro de entrevista salvo no mock");
            }}
          >
            <Check size={13} /> Salvar roteiro
          </ActionButton>
        </div>
      </section>
    );
  }
  if (tab === 3)
    return (
      <section
        className="domain-panel form-preview-panel"
        data-surface="form-preview"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">PRÉVIA PUBLICÁVEL</span>
            <h3>Formulário v12</h3>
          </div>
          <span className="domain-live">
            <i /> rascunho local
          </span>
        </div>
        <div className="preview-question-list">
          {questions.slice(0, 3).map((question, index) => (
            <div key={question.id}>
              <code>{String(index + 1).padStart(2, "0")}</code>
              <span>
                <strong>{displayTitle(question.title)}</strong>
                <small>
                  {question.type} ·{" "}
                  {question.required ? "obrigatória" : "opcional"}
                </small>
              </span>
              <Check size={13} />
            </div>
          ))}
        </div>
        <div className="panel-footer-action">
          <ActionButton
            primary
            onClick={() =>
              onSelect({ title: "Prévia do formulário", kind: "preview" })
            }
          >
            <Eye size={12} /> Abrir prévia completa
          </ActionButton>
        </div>
      </section>
    );
  return (
    <div className="form-editor" data-surface="form-builder">
      <aside className="domain-panel form-groups">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">GRUPOS</span>
            <h3>Estrutura</h3>
          </div>
          <ActionButton ariaLabel="Adicionar grupo" onClick={addGroup}>
            <Plus size={12} />
          </ActionButton>
        </div>
        {groups.map((group, index) => (
          <button
            type="button"
            key={`${group.title}-${index}`}
            onClick={() => onSelect({ title: group.title, kind: "group" })}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{displayTitle(group.title)}</strong>
            <b>{group.count}</b>
            <ChevronRight size={12} />
          </button>
        ))}
      </aside>
      <section className="domain-panel question-builder">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">
              PERGUNTAS · {tab === 1 ? "TODAS" : "CONDUTA E PRINCÍPIOS"}
            </span>
            <h3>{tab === 1 ? "Banco de perguntas" : "Conduta e princípios"}</h3>
          </div>
          <ActionButton primary onClick={addQuestion}>
            <Plus size={12} /> Nova pergunta
          </ActionButton>
        </div>
        {questions.map((question) => (
          <button
            type="button"
            className="question-builder-row"
            key={question.id}
            onClick={() =>
              onSelect({ title: question.title, kind: "question" })
            }
          >
            <span className="drag-handle">⋮⋮</span>
            <span>
              <code>{question.id}</code>
              <strong>{displayTitle(question.title)}</strong>
              <small>
                {question.type} ·{" "}
                {question.required ? "obrigatória" : "opcional"}
              </small>
            </span>
            <span
              className={`status-badge ${toneClass(question.active ? "good" : "muted")}`}
            >
              {question.active ? "Ativa" : "Rascunho"}
            </span>
            <Edit3 size={13} />
          </button>
        ))}
        <div className="panel-footer-action">
          <ActionButton
            onClick={() =>
              onSelect({ title: "Prévia do formulário", kind: "preview" })
            }
          >
            Abrir prévia completa <Eye size={12} />
          </ActionButton>
        </div>
      </section>
    </div>
  );
}

function AiStudioEnhanced({
  tab,
  aiEnabled,
  setAiEnabled,
  notify,
  onSelect,
  onDirtyChange,
  drafts = {},
}: {
  tab: number;
  aiEnabled: boolean;
  setAiEnabled: (value: boolean) => void;
  notify?: (message: string) => void;
  onSelect: (selection: RecruitmentSelection) => void;
  onDirtyChange?: (dirty: boolean) => void;
  drafts?: Record<string, { title: string; description: string }>;
}) {
  const [version, setVersion] = useState(4);
  const [sources, setSources] = useState([
    { name: "Manual de conduta CHOQUE", state: true },
    { name: "Histórico de avaliações", state: true },
    { name: "Contexto de disponibilidade", state: false },
  ]);
  const [savedSources, setSavedSources] = useState(sources);
  const criteria = [
    ["Disciplina e postura", 30],
    ["Coerência das respostas", 25],
    ["Conhecimento procedural", 25],
    ["Disponibilidade e contexto", 20],
  ] as const;
  const displayTitle = (title: string) => drafts[title]?.title ?? title;
  const contextDirty = JSON.stringify(sources) !== JSON.stringify(savedSources);
  useEffect(() => onDirtyChange?.(contextDirty), [contextDirty, onDirtyChange]);
  if (tab === 1)
    return (
      <section className="domain-panel rubric-panel" data-surface="ai-rubric">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">
              RUBRICA · VERSÃO {String(version).padStart(2, "0")}
            </span>
            <h3>Dimensões de avaliação</h3>
          </div>
          <ActionButton
            onClick={() => {
              setVersion((current) => current + 1);
              notify?.(`Rascunho de rubrica v${version + 1} criado`);
            }}
          >
            <Plus size={12} /> Nova versão
          </ActionButton>
        </div>
        {criteria.map(([label, weight]) => (
          <button
            type="button"
            className="rubric-row"
            key={label}
            onClick={() => onSelect({ title: label, kind: "criterion" })}
          >
            <span>
              <strong>{displayTitle(label)}</strong>
              <small>Peso no parecer assistido</small>
            </span>
            <ProgressBar value={weight * 2.5} />
            <b>{weight}%</b>
            <Edit3 size={12} />
          </button>
        ))}
      </section>
    );
  if (tab === 2)
    return (
      <section
        className="domain-panel ai-context-panel"
        data-surface="ai-context"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">CONTEXTO PERMITIDO</span>
            <h3>Fontes usadas na leitura</h3>
          </div>
          <span
            className={`status-badge ${contextDirty ? toneClass("warn") : toneClass("good")}`}
          >
            {contextDirty
              ? "Alterações pendentes"
              : `${sources.filter((source) => source.state).length} ativas`}
          </span>
        </div>
        <div className="context-source-list">
          {sources.map((source) => (
            <label key={source.name}>
              <span>
                <FileText size={14} />
                <strong>{source.name}</strong>
                <small>
                  {source.state
                    ? "Disponível para análise"
                    : "Desativada no rascunho"}
                </small>
              </span>
              <input
                type="checkbox"
                aria-label={`Usar ${source.name}`}
                checked={source.state}
                onChange={(event) =>
                  setSources((current) =>
                    current.map((candidate) =>
                      candidate.name === source.name
                        ? { ...candidate, state: event.target.checked }
                        : candidate,
                    ),
                  )
                }
              />
            </label>
          ))}
        </div>
        <div className="panel-footer-action">
          <ActionButton
            disabled={!contextDirty}
            onClick={() => setSources([...savedSources])}
          >
            Descartar
          </ActionButton>
          <ActionButton
            primary
            disabled={!contextDirty}
            onClick={() => {
              setSavedSources([...sources]);
              notify?.("Fontes de contexto salvas no mock");
            }}
          >
            <Check size={13} /> Salvar contexto
          </ActionButton>
        </div>
      </section>
    );
  if (tab === 3)
    return (
      <section className="domain-panel quality-panel" data-surface="ai-quality">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">QUALIDADE</span>
            <h3>Amostra revisada</h3>
          </div>
          <span className="domain-live">
            <i /> 42 análises
          </span>
        </div>
        <div className="quality-gauge">
          <strong>91%</strong>
          <span>concordância humana</span>
          <svg viewBox="0 0 200 110">
            <path d="M20 100 A80 80 0 0 1 180 100" className="quality-track" />
            <path d="M20 100 A80 80 0 0 1 167 55" className="quality-value" />
          </svg>
        </div>
        <div className="quality-facts">
          <span>
            Falso positivo<strong>2,1%</strong>
          </span>
          <span>
            Reanálises<strong>06</strong>
          </span>
          <span>
            Feedbacks<strong>18</strong>
          </span>
        </div>
        <div className="panel-footer-action">
          <ActionButton
            onClick={() =>
              onSelect({ title: "Amostra de qualidade", kind: "quality" })
            }
          >
            Revisar amostra <Eye size={12} />
          </ActionButton>
        </div>
      </section>
    );
  return (
    <div className="ai-studio-layout" data-surface="ai-config">
      <section className="ai-guardrail">
        <div>
          <Zap size={25} />
          <span>
            <strong>Análise assistida</strong>
            <small>Leitura e recomendação, nunca decisão final.</small>
          </span>
          <label className="switch">
            <input
              type="checkbox"
              aria-label="Ativar análise assistida"
              checked={aiEnabled}
              onChange={(event) => setAiEnabled(event.target.checked)}
            />
            <i />
          </label>
        </div>
        <p>
          O analista humano continua responsável por confirmar, rejeitar ou
          pedir reanálise.
        </p>
      </section>
      <section className="domain-panel ai-policy-panel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">POLÍTICA</span>
            <h3>Guardrails ativos</h3>
          </div>
          <span
            className={`status-badge ${toneClass(aiEnabled ? "good" : "warn")}`}
          >
            {aiEnabled ? "Ativa" : "Pausada"}
          </span>
        </div>
        <div className="impact-list">
          <span>
            <Check size={13} /> Nenhuma decisão automática
          </span>
          <span>
            <Check size={13} /> Toda recomendação exige parecer humano
          </span>
          <span>
            <AlertTriangle size={13} /> Contexto sensível é mascarado no portal
            isolado
          </span>
        </div>
        <ActionButton
          primary
          onClick={() =>
            onSelect({ title: "Política de guardrails", kind: "policy" })
          }
        >
          Revisar política <ArrowRight size={13} />
        </ActionButton>
      </section>
      <section className="domain-panel quality-panel">
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">RESUMO</span>
            <h3>Qualidade atual</h3>
          </div>
          <span className="domain-live">
            <i /> v{String(version).padStart(2, "0")}
          </span>
        </div>
        <div className="quality-gauge">
          <strong>91%</strong>
          <span>concordância humana</span>
          <svg viewBox="0 0 200 110">
            <path d="M20 100 A80 80 0 0 1 180 100" className="quality-track" />
            <path d="M20 100 A80 80 0 0 1 167 55" className="quality-value" />
          </svg>
        </div>
        <ActionButton
          onClick={() =>
            onSelect({ title: "Relatório de qualidade", kind: "quality" })
          }
        >
          Ver detalhes <Eye size={12} />
        </ActionButton>
      </section>
    </div>
  );
}

type RecruitmentBlock = {
  id: string;
  name: string;
  reason: string;
  expires: string;
  state: "Ativo" | "Expirado";
};

function BlocksBoardEnhanced({
  tab,
  onSelect,
  notify,
  removed,
}: {
  tab: number;
  onSelect: (selection: RecruitmentSelection) => void;
  notify?: (message: string) => void;
  removed: string[];
}) {
  const [filter, setFilter] = useState("Ativos");
  const [blocks, setBlocks] = useState<RecruitmentBlock[]>([
    {
      id: "BLK-091",
      name: "Igor Martins",
      reason: "Identidade divergente",
      expires: "Sem expiração",
      state: "Ativo",
    },
    {
      id: "BLK-084",
      name: "Bruno Melo",
      reason: "Período de carência",
      expires: "12/09/2026",
      state: "Ativo",
    },
    {
      id: "BLK-077",
      name: "Carla Souza",
      reason: "Dados incompletos",
      expires: "Expirado",
      state: "Expirado",
    },
  ]);
  const [rules, setRules] = useState({
    identity: true,
    duplicate: true,
    cooling: false,
  });
  const [savedRules, setSavedRules] = useState(rules);
  const visible = blocks
    .filter((block) => !removed.includes(`${block.id} · ${block.name}`))
    .filter(
      (block) =>
        filter === "Todos" ||
        (filter === "Ativos"
          ? block.state === "Ativo"
          : block.state === "Expirado"),
    );
  const addBlock = () => {
    const block: RecruitmentBlock = {
      id: `BLK-${String(92 + blocks.length).padStart(3, "0")}`,
      name: `Candidato demonstrativo ${blocks.length + 1}`,
      reason: "Revisão manual",
      expires: "30/09/2026",
      state: "Ativo",
    };
    setBlocks((current) => [...current, block]);
    onSelect({ title: `${block.id} · ${block.name}`, kind: "block" });
    notify?.("Novo bloqueio adicionado ao mock");
  };
  if (tab === 1)
    return (
      <section
        className="domain-panel campaign-tab-panel"
        data-surface="blocks-history"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">HISTÓRICO DE ELEGIBILIDADE</span>
            <h3>Decisões recentes</h3>
          </div>
          <History size={15} />
        </div>
        <div className="event-timeline">
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({ title: "BLK-091 · Igor Martins", kind: "block" })
            }
          >
            <i className={toneClass("danger")} />
            <time>há 12 min</time>
            <span>
              <strong>Bloqueio aplicado</strong>
              <small>Identidade divergente · revisão manual solicitada</small>
            </span>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({ title: "BLK-084 · Bruno Melo", kind: "block" })
            }
          >
            <i className={toneClass("warn")} />
            <time>ontem</time>
            <span>
              <strong>Prazo estendido</strong>
              <small>Período de carência · validade até 12/09/2026</small>
            </span>
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            className="event-timeline-row"
            onClick={() =>
              onSelect({ title: "BLK-077 · Carla Souza", kind: "block" })
            }
          >
            <i className={toneClass("muted")} />
            <time>há 4 d</time>
            <span>
              <strong>Bloqueio expirado</strong>
              <small>
                Dados incompletos · candidatura liberada para revisão
              </small>
            </span>
            <ChevronRight size={13} />
          </button>
        </div>
      </section>
    );
  if (tab === 2) {
    const rulesDirty = JSON.stringify(rules) !== JSON.stringify(savedRules);
    return (
      <section
        className="domain-panel campaign-tab-panel"
        data-surface="blocks-rules"
      >
        <div className="domain-panel-heading">
          <div>
            <span className="eyebrow">POLÍTICAS DE ELEGIBILIDADE</span>
            <h3>Regras de entrada</h3>
          </div>
          <span
            className={`status-badge ${rulesDirty ? toneClass("warn") : toneClass("good")}`}
          >
            {rulesDirty ? "Alterações pendentes" : "Ativas"}
          </span>
        </div>
        <div className="eligibility-checks">
          <label>
            <input
              type="checkbox"
              checked={rules.identity}
              onChange={(event) =>
                setRules({ ...rules, identity: event.target.checked })
              }
            />
            <span>
              <strong>Identidade verificada</strong>
              <small>
                Exigir vínculo Discord antes de criar uma candidatura.
              </small>
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={rules.duplicate}
              onChange={(event) =>
                setRules({ ...rules, duplicate: event.target.checked })
              }
            />
            <span>
              <strong>Impedir duplicidade</strong>
              <small>Bloquear novo envio enquanto houver análise aberta.</small>
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={rules.cooling}
              onChange={(event) =>
                setRules({ ...rules, cooling: event.target.checked })
              }
            />
            <span>
              <strong>Período de carência</strong>
              <small>Aplicar espera após reprovação ou desistência.</small>
            </span>
          </label>
        </div>
        <div className="panel-footer-action">
          <ActionButton
            disabled={!rulesDirty}
            onClick={() => setRules({ ...savedRules })}
          >
            Descartar
          </ActionButton>
          <ActionButton
            primary
            disabled={!rulesDirty}
            onClick={() => {
              setSavedRules({ ...rules });
              notify?.("Regras de elegibilidade salvas no mock");
            }}
          >
            <Check size={13} /> Salvar regras
          </ActionButton>
        </div>
      </section>
    );
  }
  return (
    <section className="domain-panel blocks-board" data-surface="blocks">
      <div className="domain-panel-heading">
        <div>
          <span className="eyebrow">ELEGIBILIDADE</span>
          <h3>Bloqueios de candidatura</h3>
        </div>
        <div className="domain-filter-chips">
          {["Ativos", "Expirados", "Todos"].map((value) => (
            <button
              type="button"
              aria-pressed={filter === value}
              className={filter === value ? "active" : ""}
              key={value}
              onClick={() => setFilter(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div className="blocks-list">
        {visible.map((block) => (
          <button
            type="button"
            key={block.id}
            onClick={() =>
              onSelect({ title: `${block.id} · ${block.name}`, kind: "block" })
            }
          >
            <span className="block-icon">
              <LockKeyhole size={15} />
            </span>
            <span>
              <code>{block.id}</code>
              <strong>{block.name}</strong>
              <small>{block.reason}</small>
            </span>
            <span>
              <small>Validade</small>
              <strong>{block.expires}</strong>
            </span>
            <span
              className={`status-badge ${toneClass(block.state === "Ativo" ? "danger" : "muted")}`}
            >
              {block.state}
            </span>
            <ChevronRight size={13} />
          </button>
        ))}
        {visible.length === 0 && (
          <div className="domain-inline-empty">
            Nenhum bloqueio neste recorte.
          </div>
        )}
      </div>
      <div className="panel-footer-action">
        <ActionButton onClick={addBlock}>
          <Plus size={12} /> Adicionar bloqueio
        </ActionButton>
      </div>
    </section>
  );
}

function RecruitmentStudioSurfaceEnhanced({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [tab, setTab] = useState(0);
  const [selection, setSelection] = useState<RecruitmentSelection | null>(null);
  const [published, setPublished] = useState(
    item.slug === "recruitment-campaign",
  );
  const [aiEnabled, setAiEnabled] = useState(true);
  const [campaignConfig, setCampaignConfig] = useState<CampaignConfig>(
    defaultCampaignConfig,
  );
  const [savedCampaignConfig, setSavedCampaignConfig] =
    useState<CampaignConfig>(defaultCampaignConfig);
  const [aiContextDirty, setAiContextDirty] = useState(false);
  const [removedBlocks, setRemovedBlocks] = useState<string[]>([]);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [savedDrafts, setSavedDrafts] = useState<
    Record<string, { title: string; description: string }>
  >({});
  const [previewStep, setPreviewStep] = useState(1);
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const isCampaign = item.slug === "recruitment-campaign";
  const isForm = item.slug === "recruitment-form";
  const isAi = item.slug === "recruitment-ai";
  const isBlocks = item.slug === "recruitment-blocks";
  const title = isCampaign
    ? "Campanha e janela de ingresso"
    : isForm
      ? "Construtor do formulário"
      : isAi
        ? "Configuração da análise assistida"
        : "Bloqueios e elegibilidade";
  const description = isCampaign
    ? "Defina período, recursos e estado público da campanha de recrutamento."
    : isForm
      ? "Organize grupos, perguntas, entrevista e publicação do formulário."
      : isAi
        ? "Gerencie rubrica, contexto, qualidade e feedback sem automatizar a decisão final."
        : "Revise impedimentos, motivos e validade antes de liberar uma candidatura.";
  const tabs = isCampaign
    ? ["Campanha", "Recursos", "Elegibilidade", "Histórico"]
    : isForm
      ? ["Grupos", "Perguntas", "Entrevista", "Prévia"]
      : isAi
        ? ["Configuração", "Rubrica", "Contexto", "Qualidade"]
        : ["Bloqueios ativos", "Histórico", "Regras"];
  const campaignDirty =
    JSON.stringify(campaignConfig) !== JSON.stringify(savedCampaignConfig);
  const campaignInvalid =
    !campaignConfig.start ||
    !campaignConfig.end ||
    campaignConfig.end < campaignConfig.start ||
    campaignConfig.capacity < 1 ||
    campaignConfig.limit < campaignConfig.capacity;
  const canPublish = isCampaign
    ? !campaignDirty && !campaignInvalid
    : isAi
      ? !aiContextDirty
      : true;
  const previewStages = [
    "Identificação",
    "Requisitos",
    "Avaliação",
    "Revisão",
    "Envio",
  ];
  const previewTitle = isForm
    ? "Prévia do formulário"
    : isCampaign
      ? `Prévia · ${title}`
      : isAi
        ? "Prévia da análise assistida"
        : "Prévia de elegibilidade";
  const publishLabel = isCampaign
    ? "Publicar campanha"
    : isForm
      ? "Publicar formulário"
      : isAi
        ? "Publicar contexto"
        : "Revisar regras";
  const previewCopy = isCampaign
    ? [
        "Janela de ingresso",
        "Confira período, capacidade e estado público da campanha.",
      ]
    : isForm
      ? [
          "Identificação do candidato",
          "Nome completo, data de nascimento, Discord ID e e-mail.",
        ]
      : isAi
        ? [
            "Leitura assistida",
            "Veja como a rubrica e as fontes permitidas orientam a análise humana.",
          ]
        : [
            "Elegibilidade",
            "Revise critérios, bloqueios e encaminhamento antes do envio.",
          ];
  useEffect(() => {
    if (selection) {
      const saved = savedDrafts[selection.title];
      setDraftTitle(saved?.title ?? selection.title);
      setDraftDescription(
        saved?.description ??
          (selection.kind === "preview"
            ? "Prévia navegável do fluxo de candidatura antes da publicação."
            : "Configuração local para validar interface e fluxo administrativo."),
      );
      setConfirmRemoval(false);
      if (selection.kind === "preview") setPreviewStep(1);
    }
  }, [selection]);
  const openSelection = (next: RecruitmentSelection) => setSelection(next);
  const saveSelection = () => {
    if (!selection) return;
    setSavedDrafts((current) => ({
      ...current,
      [selection.title]: { title: draftTitle, description: draftDescription },
    }));
    notify?.(`${draftTitle} salvo no estado local`);
    setSelection(null);
  };
  const removeSelection = () => {
    if (!selection) return;
    if (!confirmRemoval) {
      setConfirmRemoval(true);
      notify?.(
        "Confirme novamente para remover este bloqueio do recorte local",
      );
      return;
    }
    if (selection.kind === "block")
      setRemovedBlocks((current) => [...current, selection.title]);
    notify?.(`${draftTitle} removido do recorte local`);
    setConfirmRemoval(false);
    setSelection(null);
  };
  const publish = () => {
    if (!canPublish) {
      notify?.(
        campaignInvalid
          ? "Corrija os campos inválidos antes de publicar"
          : "Salve as configurações pendentes antes de publicar",
      );
      return;
    }
    setPublished(true);
    run("Versão publicada no mock");
  };
  const advancePreview = () => {
    if (previewStep < previewStages.length) {
      setPreviewStep((current) => current + 1);
      notify?.(
        previewStep === 1
          ? "Fluxo de prévia iniciado"
          : `Etapa ${previewStep + 1} da prévia aberta`,
      );
    } else {
      notify?.("Prévia concluída sem publicar alterações");
      setSelection(null);
    }
  };
  const selectionKicker =
    selection?.kind === "preview"
      ? "PRÉVIA NAVEGÁVEL"
      : selection?.kind === "group"
        ? "GRUPO DO FORMULÁRIO"
        : selection?.kind === "block"
          ? "BLOQUEIO DE ELEGIBILIDADE"
          : selection?.kind === "criterion"
            ? "CRITÉRIO DA RUBRICA"
            : selection?.kind === "resource"
              ? "RECURSO DA CAMPANHA"
              : selection?.kind === "version"
                ? "VERSÃO ARQUIVADA"
                : selection?.kind === "policy"
                  ? "POLÍTICA DE GUARDRAILS"
                  : selection?.kind === "quality"
                    ? "REVISÃO DE QUALIDADE"
                    : "PERGUNTA DO FORMULÁRIO";
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="ADMINISTRAÇÃO · RECRUTAMENTO"
        title={title}
        description={description}
        status={
          isBlocks
            ? "REGRAS ATIVAS"
            : published
              ? "VERSÃO PUBLICADA"
              : "RASCUNHO LOCAL"
        }
        actions={
          <>
            <ActionButton
              onClick={() => {
                openSelection({ title: previewTitle, kind: "preview" });
                notify?.("Prévia aberta");
              }}
            >
              <Eye size={13} /> Prévia
            </ActionButton>
            {isBlocks ? (
              <ActionButton
                primary
                onClick={() => {
                  setTab(2);
                  notify?.("Regras de elegibilidade abertas");
                }}
              >
                <Shield size={13} /> {publishLabel}
              </ActionButton>
            ) : (
              <ActionButton
                primary
                disabled={!canPublish}
                title={
                  canPublish
                    ? "Publicar versão local"
                    : campaignInvalid
                      ? "Corrija os campos inválidos antes de publicar"
                      : "Salve as configurações pendentes antes de publicar"
                }
                onClick={publish}
              >
                <Check size={13} /> {publishLabel}
              </ActionButton>
            )}
          </>
        }
      />
      <Tabs tabs={tabs} active={tab} onChange={setTab} />
      <MetricStrip
        metrics={
          isAi
            ? [
                {
                  label: "Análises assistidas",
                  value: "42",
                  detail: "neste ciclo",
                  icon: <Zap size={14} />,
                },
                {
                  label: "Concordância humana",
                  value: "91%",
                  detail: "+3,2%",
                  tone: "good",
                  icon: <Check size={14} />,
                },
                {
                  label: "Reanálises",
                  value: "06",
                  detail: "feedback aplicado",
                  tone: "warn",
                  icon: <RefreshCw size={14} />,
                },
                {
                  label: "Decisão automática",
                  value: "0",
                  detail: "sempre humana",
                  tone: "good",
                  icon: <Shield size={14} />,
                },
              ]
            : [
                {
                  label: "Versão",
                  value: "v12",
                  detail: published ? "publicada" : "em rascunho",
                  tone: published ? "good" : "warn",
                  icon: <GitBranch size={14} />,
                },
                {
                  label: "Perguntas",
                  value: "30",
                  detail: "6 grupos",
                  icon: <FileText size={14} />,
                },
                {
                  label: "Candidaturas",
                  value: "142",
                  detail: "campanha atual",
                  tone: "good",
                  icon: <Users size={14} />,
                },
                {
                  label: "Bloqueios",
                  value: "08",
                  detail: "3 expiram em breve",
                  tone: "warn",
                  icon: <LockKeyhole size={14} />,
                },
              ]
        }
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Studio recarregado")}
        onClear={() => setViewState("ready")}
      >
        {isCampaign && (
          <CampaignEditorEnhanced
            published={published}
            setPublished={setPublished}
            config={campaignConfig}
            setConfig={setCampaignConfig}
            savedConfig={savedCampaignConfig}
            onSave={setSavedCampaignConfig}
            tab={tab}
            notify={notify}
            onSelect={openSelection}
            drafts={savedDrafts}
          />
        )}
        {isForm && (
          <FormEditorEnhanced
            tab={tab}
            notify={notify}
            onSelect={openSelection}
            drafts={savedDrafts}
          />
        )}
        {isAi && (
          <AiStudioEnhanced
            tab={tab}
            aiEnabled={aiEnabled}
            setAiEnabled={setAiEnabled}
            notify={notify}
            onSelect={openSelection}
            onDirtyChange={setAiContextDirty}
            drafts={savedDrafts}
          />
        )}
        {isBlocks && (
          <BlocksBoardEnhanced
            tab={tab}
            onSelect={openSelection}
            notify={notify}
            removed={removedBlocks}
          />
        )}
      </StateGate>
      {selection && (
        <DetailDrawer
          kicker={selectionKicker}
          title={draftTitle}
          onClose={() => {
            setConfirmRemoval(false);
            setSelection(null);
          }}
          actions={
            <>
              <ActionButton
                onClick={() => {
                  setConfirmRemoval(false);
                  setSelection(null);
                }}
              >
                Fechar
              </ActionButton>
              {selection.kind !== "preview" && (
                <ActionButton
                  danger={selection.kind === "block"}
                  primary={selection.kind !== "block"}
                  onClick={
                    selection.kind === "block" ? removeSelection : saveSelection
                  }
                >
                  {selection.kind === "block"
                    ? confirmRemoval
                      ? "Confirmar remoção"
                      : "Remover bloqueio"
                    : "Salvar alterações"}
                </ActionButton>
              )}
            </>
          }
        >
          <p className="drawer-lead">
            {selection.kind === "preview"
              ? "Revise hierarquia, textos e estados antes de publicar. Nenhuma candidatura real é afetada."
              : selection.kind === "block" && confirmRemoval
                ? "Esta ação remove o bloqueio apenas do recorte local. Confirme para continuar."
                : "Edite o conteúdo e salve no estado local do portal."}
          </p>
          {selection.kind === "preview" ? (
            <div className="preview-drawer-card">
              <span className="eyebrow">
                {previewTitle.toUpperCase()} · ETAPA {previewStep}/5
              </span>
              <h3>
                {previewStep === 1
                  ? previewCopy[0]
                  : previewStages[previewStep - 1]}
              </h3>
              <p>
                {previewStep === 1
                  ? previewCopy[1]
                  : previewStep === 2
                    ? "Confira requisitos, disponibilidade e documentos necessários."
                    : previewStep === 3
                      ? "Revise critérios e sinais antes da decisão humana."
                      : previewStep === 4
                        ? "Confira o resumo e registre observações para a equipe."
                        : "Prévia concluída sem publicar nenhuma alteração."}
              </p>
              <div
                className="preview-drawer-progress"
                role="progressbar"
                aria-valuenow={previewStep * 20}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Etapa ${previewStep} de 5`}
              >
                <i style={{ width: `${previewStep * 20}%` }} />
              </div>
              <div className="drawer-step-actions">
                <ActionButton
                  disabled={previewStep === 1}
                  onClick={() =>
                    setPreviewStep((current) => Math.max(1, current - 1))
                  }
                >
                  Anterior
                </ActionButton>
                <ActionButton primary onClick={advancePreview}>
                  {previewStep === 1
                    ? "Iniciar prévia"
                    : previewStep < previewStages.length
                      ? "Próxima etapa"
                      : "Concluir prévia"}{" "}
                  <ArrowRight size={13} />
                </ActionButton>
              </div>
            </div>
          ) : (
            <>
              <label className="drawer-note">
                Título
                <input
                  value={draftTitle}
                  onChange={(event) => setDraftTitle(event.target.value)}
                />
              </label>
              <label className="drawer-note">
                Descrição
                <textarea
                  value={draftDescription}
                  onChange={(event) => setDraftDescription(event.target.value)}
                />
              </label>
              <div className="fact-grid">
                <span>
                  Estado
                  <strong>
                    {selection.kind === "block"
                      ? confirmRemoval
                        ? "Aguardando confirmação"
                        : "Ativo"
                      : "Rascunho local"}
                  </strong>
                </span>
                <span>
                  Versão<strong>v12</strong>
                </span>
                <span>
                  Responsável<strong>Admin demo</strong>
                </span>
                <span>
                  Atualização<strong>agora</strong>
                </span>
              </div>
            </>
          )}
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

type ReportDefinition = {
  title: string;
  description: string;
  cadence: string;
  updated: string;
  icon: ReactNode;
  tone: Tone;
  values: number[];
};

function ReportsHubSurfaceEnhanced({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [period, setPeriod] = useState("Semanal");
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState("Atividade do efetivo");
  const [selectedBar, setSelectedBar] = useState<number | null>(null);
  const [fullReport, setFullReport] = useState(false);
  const [exportHistory, setExportHistory] = useState<
    Array<{
      id: string;
      report: string;
      period: string;
      format: "CSV" | "JSON";
      when: string;
    }>
  >([]);
  const reports: ReportDefinition[] = [
    {
      title: "Atividade do efetivo",
      description: "Horas, pontos, metas e alertas de inatividade.",
      cadence: "Semanal",
      updated: "agora",
      icon: <Activity size={18} />,
      tone: "good",
      values: [64, 72, 58, 81, 76, 88, 84, 92],
    },
    {
      title: "Patrulhas e cobertura",
      description: "Composição, duração, fila e relatórios pendentes.",
      cadence: "Diário",
      updated: "há 8 min",
      icon: <Shield size={18} />,
      tone: "good",
      values: [72, 68, 74, 79, 81, 77, 88, 92],
    },
    {
      title: "Formação e cursos",
      description: "Inscrições, presença, resultados e certificados.",
      cadence: "Mensal",
      updated: "há 32 min",
      icon: <BookOpen size={18} />,
      tone: "info",
      values: [51, 58, 63, 60, 71, 74, 78, 83],
    },
    {
      title: "Ausências e prontidão",
      description: "Disponibilidade, reserva e risco de cobertura.",
      cadence: "Diário",
      updated: "há 14 min",
      icon: <Gauge size={18} />,
      tone: "warn",
      values: [88, 82, 76, 71, 65, 68, 61, 58],
    },
  ];
  const active =
    reports.find((report) => report.title === selected) ?? reports[0];
  const periodFactor =
    period === "Diário" ? 0.96 : period === "Mensal" ? 1.08 : 1;
  const values = active.values.map((value) =>
    Math.min(100, Math.round(value * periodFactor)),
  );
  useEffect(() => {
    setSelectedBar(null);
  }, [period, selected]);
  const exportCsv = () => {
    const rows = [
      ["Relatório", "Período", "Recorte", "Valor"],
      ...values.map((value, index) => [
        active.title,
        period,
        `Ponto ${index + 1}`,
        `${value}%`,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(";"),
      )
      .join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `choque-relatorio-${active.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${period.toLowerCase()}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExportHistory((current) =>
      [
        {
          id: `csv-${Date.now()}`,
          report: active.title,
          period,
          format: "CSV" as const,
          when: "agora",
        },
        ...current,
      ].slice(0, 5),
    );
    notify?.(`${active.title}: pacote CSV gerado no mock`);
  };
  const exportJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      source: "CHOQUE Portal",
      report: active.title,
      period,
      values,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `choque-resumo-operacional-${period.toLowerCase()}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExportHistory((current) =>
      [
        {
          id: `json-${Date.now()}`,
          report: active.title,
          period,
          format: "JSON" as const,
          when: "agora",
        },
        ...current,
      ].slice(0, 5),
    );
    notify?.("Pacote JSON gerado no mock");
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="INTELIGÊNCIA · RELATÓRIOS"
        title="Central de relatórios"
        description="Relatórios orientados a decisão com periodicidade, recorte e exportação próprios."
        actions={
          <>
            <label className="domain-select">
              <CalendarDays size={13} />
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                aria-label="Periodicidade do relatório"
              >
                <option>Diário</option>
                <option>Semanal</option>
                <option>Mensal</option>
              </select>
              <ChevronDown size={13} />
            </label>
            <ActionButton primary onClick={exportCsv}>
              <Download size={13} /> Exportar pacote
            </ActionButton>
          </>
        }
      />
      <Tabs
        tabs={["Visão geral", "Comparativo", "Exportações"]}
        active={tab}
        onChange={setTab}
      />
      <MetricStrip
        metrics={[
          {
            label: "Relatórios ativos",
            value: "04",
            detail: "3 atualizados hoje",
            tone: "good",
            icon: <FileText size={14} />,
          },
          {
            label: "Índice consolidado",
            value: `${Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)}%`,
            detail: period.toLowerCase(),
            tone: "good",
            icon: <Gauge size={14} />,
          },
          {
            label: "Pendências",
            value: "02",
            detail: "dados aguardados",
            tone: "warn",
            icon: <Clock3 size={14} />,
          },
          {
            label: "Última geração",
            value: "agora",
            detail: "fixture local",
            icon: <RefreshCw size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Relatórios recarregados")}
        onClear={() => setViewState("ready")}
      >
        {tab === 0 && (
          <div className="reports-layout" data-surface="reports">
            <section className="report-catalog">
              {reports.map((report) => (
                <button
                  type="button"
                  key={report.title}
                  className={`report-card ${selected === report.title ? "selected" : ""}`}
                  onClick={() => {
                    setSelected(report.title);
                    setSelectedBar(null);
                  }}
                >
                  <span className={toneClass(report.tone)}>{report.icon}</span>
                  <div>
                    <em>{report.cadence}</em>
                    <strong>{report.title}</strong>
                    <p>{report.description}</p>
                    <small>Atualizado {report.updated}</small>
                  </div>
                  <ChevronRight size={14} />
                </button>
              ))}
            </section>
            <section className="domain-panel report-preview">
              <div className="domain-panel-heading">
                <div>
                  <span className="eyebrow">
                    PRÉVIA · {period.toUpperCase()}
                  </span>
                  <h3>{active.title}</h3>
                </div>
                <ActionButton
                  ariaLabel="Baixar relatório CSV"
                  onClick={exportCsv}
                >
                  <Download size={12} />
                </ActionButton>
              </div>
              <p className="panel-description">{active.description}</p>
              <div className="report-hero-metric">
                <span>Índice consolidado</span>
                <strong>
                  {Math.round(
                    values.reduce((sum, value) => sum + value, 0) /
                      values.length,
                  )}
                  %
                </strong>
                <em>+4,2% versus período anterior</em>
              </div>
              <div
                className="report-bars"
                role="group"
                aria-label={`Tendência de ${active.title}`}
              >
                {values.map((value, index) => (
                  <button
                    type="button"
                    key={`${active.title}-${index}`}
                    className={selectedBar === index ? "selected" : ""}
                    style={{ height: `${value}%` }}
                    onClick={() => setSelectedBar(index)}
                    aria-label={`Ponto ${index + 1}: ${value}%`}
                  />
                ))}
              </div>
              <div className="report-insights">
                <span>
                  <Check size={13} /> Meta atingida em 6 de 8 recortes
                </span>
                <span>
                  <AlertTriangle size={13} /> 3 membros exigem acompanhamento
                </span>
                <span>
                  <Activity size={13} /> Tendência positiva nas últimas 4
                  semanas
                </span>
              </div>
              <ActionButton primary onClick={() => setFullReport(true)}>
                Abrir relatório completo <ArrowRight size={13} />
              </ActionButton>
            </section>
          </div>
        )}
        {tab === 1 && (
          <section
            className="domain-panel report-compare-panel"
            data-surface="report-compare"
          >
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">
                  COMPARATIVO · {period.toUpperCase()}
                </span>
                <h3>Recortes lado a lado</h3>
              </div>
              <span className="domain-live">
                <i /> cálculo local
              </span>
            </div>
            <div className="compare-grid">
              {reports.slice(0, 3).map((report) => {
                const currentValue = Math.min(
                  100,
                  Math.round(
                    (report.values.reduce((sum, value) => sum + value, 0) /
                      report.values.length) *
                      periodFactor,
                  ),
                );
                return (
                  <button
                    type="button"
                    key={report.title}
                    onClick={() => {
                      setSelected(report.title);
                      setTab(0);
                    }}
                  >
                    <span>{report.icon}</span>
                    <strong>{report.title}</strong>
                    <small>Atual {currentValue}% · anterior 82%</small>
                    <ProgressBar value={currentValue} tone={report.tone} />
                    <ChevronRight size={13} />
                  </button>
                );
              })}
            </div>
          </section>
        )}
        {tab === 2 && (
          <section
            className="domain-panel export-history-panel"
            data-surface="report-exports"
          >
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">EXPORTAÇÕES</span>
                <h3>Pacotes recentes</h3>
              </div>
              <Download size={15} />
            </div>
            <div className="event-timeline">
              {exportHistory.map((entry) => (
                <div className="event-timeline-row" key={entry.id}>
                  <i
                    className={
                      entry.format === "CSV"
                        ? toneClass("good")
                        : toneClass("info")
                    }
                  />
                  <time>{entry.when}</time>
                  <span>
                    <strong>
                      {entry.report} · {entry.period}
                    </strong>
                    <small>
                      {entry.format} · fixture local · download concluído
                    </small>
                  </span>
                  <CircleCheck size={13} />
                </div>
              ))}
              {exportHistory.length === 0 && (
                <div className="domain-inline-empty">
                  Nenhum pacote foi gerado nesta sessão.
                </div>
              )}
            </div>
            <div className="panel-footer-action">
              <ActionButton onClick={exportJson}>
                <Download size={13} /> Gerar JSON
              </ActionButton>
              <ActionButton primary onClick={exportCsv}>
                <Download size={13} /> Gerar CSV
              </ActionButton>
            </div>
          </section>
        )}
      </StateGate>
      {selectedBar !== null && (
        <DetailDrawer
          kicker="PONTO DO RELATÓRIO"
          title={`Ponto ${selectedBar + 1}`}
          onClose={() => setSelectedBar(null)}
          actions={
            <ActionButton primary onClick={() => setSelectedBar(null)}>
              Fechar
            </ActionButton>
          }
        >
          <div className="report-point-detail">
            <strong>{values[selectedBar]}%</strong>
            <span>{active.title}</span>
            <small>Recorte {period.toLowerCase()} · tendência simulada</small>
            <ProgressBar value={values[selectedBar]} tone={active.tone} />
          </div>
        </DetailDrawer>
      )}
      {fullReport && (
        <DetailDrawer
          kicker="RELATÓRIO COMPLETO"
          title={active.title}
          onClose={() => setFullReport(false)}
          actions={
            <>
              <ActionButton onClick={() => setFullReport(false)}>
                Fechar
              </ActionButton>
              <ActionButton primary onClick={exportCsv}>
                <Download size={13} /> Baixar CSV
              </ActionButton>
            </>
          }
        >
          <p className="drawer-lead">
            Relatório consolidado para revisão humana. Este conteúdo usa
            exclusivamente fixtures locais do portal isolado.
          </p>
          <div className="fact-grid">
            <span>
              Período<strong>{period}</strong>
            </span>
            <span>
              Índice
              <strong>
                {Math.round(
                  values.reduce((sum, value) => sum + value, 0) / values.length,
                )}
                %
              </strong>
            </span>
            <span>
              Recortes<strong>{values.length}</strong>
            </span>
            <span>
              Atualização<strong>agora</strong>
            </span>
          </div>
          <div className="drawer-timeline">
            {values.slice(0, 4).map((value, index) => (
              <span key={index}>
                <i className={toneClass(value > 75 ? "good" : "warn")} />
                <strong>
                  Ponto {index + 1} · {value}%
                </strong>
                <small>Dados agregados do período selecionado.</small>
              </span>
            ))}
          </div>
        </DetailDrawer>
      )}
    </DomainIntro>
  );
}

function IntegritySurface({ item, notify }: Props) {
  const { viewState, setViewState, run } = useSurfaceController(notify);
  const [selected, setSelected] = useState("Identidade");
  const [lastRun, setLastRun] = useState("há 6 min");
  const [checks, setChecks] = useState([
    {
      name: "Identidade",
      score: 98,
      findings: 2,
      detail: "Discord ID, cadastro e perfil funcional.",
      tone: "good" as Tone,
    },
    {
      name: "Permissões",
      score: 100,
      findings: 0,
      detail: "RBAC, cargos e escopos administrativos.",
      tone: "good" as Tone,
    },
    {
      name: "Ponto",
      score: 96,
      findings: 3,
      detail: "Sessões, heartbeats e sobreposições.",
      tone: "warn" as Tone,
    },
    {
      name: "Recrutamento",
      score: 99,
      findings: 1,
      detail: "Candidaturas, versões e decisões.",
      tone: "good" as Tone,
    },
    {
      name: "Outbox",
      score: 94,
      findings: 2,
      detail: "Entregas, retries e correlação.",
      tone: "warn" as Tone,
    },
  ]);
  const active = checks.find((check) => check.name === selected) ?? checks[0];
  const findingsTotal = checks.reduce(
    (total, check) => total + check.findings,
    0,
  );
  const integrityAverage = (
    checks.reduce((total, check) => total + check.score, 0) / checks.length
  ).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const executeIntegrityCheck = () => {
    setChecks((current) =>
      current.map((check, index) => ({
        ...check,
        score: Math.min(100, check.score + (index % 2)),
        findings: index === 2 ? Math.max(0, check.findings - 1) : check.findings,
        tone:
          Math.min(100, check.score + (index % 2)) >= 97
            ? ("good" as Tone)
            : ("warn" as Tone),
      })),
    );
    setLastRun("agora");
    run("Verificação executada e indicadores atualizados");
  };
  const revalidateDomain = () => {
    setChecks((current) =>
      current.map((check) =>
        check.name === active.name
          ? { ...check, score: 100, findings: 0, tone: "good" as Tone }
          : check,
      ),
    );
    setLastRun("agora");
    run(`${active.name} revalidado sem achados pendentes`);
  };
  return (
    <DomainIntro item={item}>
      <SurfaceHeader
        kicker="SISTEMA · INTEGRIDADE"
        title="Coerência entre domínios"
        description="Achados, correlação e saúde dos dados do sistema representados por verificações locais."
        actions={
          <ActionButton primary onClick={executeIntegrityCheck}>
            <RefreshCw size={13} /> Executar verificação
          </ActionButton>
        }
      />
      <MetricStrip
        metrics={[
          {
            label: "Integridade geral",
            value: `${integrityAverage}%`,
            detail: "média dos domínios",
            tone: "good",
            icon: <Shield size={14} />,
          },
          {
            label: "Verificações",
            value: "05",
            detail: "todos os domínios",
            icon: <Check size={14} />,
          },
          {
            label: "Achados",
            value: String(findingsTotal).padStart(2, "0"),
            detail: "nenhum bloqueante",
            tone: "warn",
            icon: <AlertTriangle size={14} />,
          },
          {
            label: "Última execução",
            value: lastRun,
            detail: "job local",
            icon: <Clock3 size={14} />,
          },
        ]}
      />
      <StateToolbar state={viewState} setState={setViewState} />
      <StateGate
        state={viewState}
        onRetry={() => run("Integridade recarregada")}
        onClear={() => setViewState("ready")}
      >
        <div className="integrity-layout" data-surface="integrity">
          <section className="domain-panel integrity-list">
            <div className="domain-panel-heading">
              <div>
                <span className="eyebrow">VERIFICAÇÕES</span>
                <h3>Saúde por domínio</h3>
              </div>
              <span className="domain-live">
                <i /> último job OK
              </span>
            </div>
            {checks.map((check) => (
              <button
                type="button"
                key={check.name}
                className={selected === check.name ? "selected" : ""}
                onClick={() => setSelected(check.name)}
              >
                <span className={toneClass(check.tone)}>
                  <Shield size={16} />
                </span>
                <span>
                  <strong>{check.name}</strong>
                  <small>{check.detail}</small>
                  <ProgressBar value={check.score} tone={check.tone} />
                </span>
                <b>
                  {check.score}%<small>{check.findings} achado(s)</small>
                </b>
                <ChevronRight size={13} />
              </button>
            ))}
          </section>
          <aside className="domain-panel integrity-detail">
            <span className="eyebrow">
              DETALHE · {active.name.toUpperCase()}
            </span>
            <div className="integrity-score">
              <strong>{active.score}%</strong>
              <span>índice de coerência</span>
            </div>
            <p>{active.detail}</p>
            <h3>Achados do recorte</h3>
            {active.findings ? (
              Array.from({ length: active.findings }, (_, index) => (
                <button
                  type="button"
                  className="integrity-finding"
                  key={index}
                  onClick={() =>
                    notify?.(`Achado ${index + 1}: correlação aberta`)
                  }
                >
                  <AlertTriangle size={14} />
                  <span>
                    <strong>Divergência não bloqueante</strong>
                    <small>corr_integrity_{index + 1} · revisão sugerida</small>
                  </span>
                  <ChevronRight size={12} />
                </button>
              ))
            ) : (
              <div className="integrity-clean">
                <CircleCheck size={22} />
                <strong>Nenhum achado</strong>
                <span>Domínio íntegro neste recorte.</span>
              </div>
            )}
            <ActionButton onClick={revalidateDomain}>
              Revalidar domínio
            </ActionButton>
          </aside>
        </div>
      </StateGate>
    </DomainIntro>
  );
}

export function DomainSurface({ item, notify }: Props) {
  if (["readiness", "patrols", "live-personnel"].includes(item.slug))
    return <OperationsSurfaceEnhanced item={item} notify={notify} />;
  if (item.slug === "shifts")
    return <ShiftsSurface item={item} notify={notify} />;
  if (["members", "profile"].includes(item.slug))
    return <MembersSurface item={item} notify={notify} />;
  if (["career", "hierarchy"].includes(item.slug))
    return <CareerSurface item={item} notify={notify} />;
  if (item.slug === "qualifications")
    return <QualificationsSurface item={item} notify={notify} />;
  if (["training", "course-system"].includes(item.slug))
    return <TrainingSurface item={item} notify={notify} />;
  if (item.slug === "activity")
    return <ActivitySurface item={item} notify={notify} />;
  if (item.slug === "medals")
    return <MedalsSurface item={item} notify={notify} />;
  if (
    [
      "requests",
      "inbox-tickets",
      "recruits-admin",
      "officer-candidacies",
      "registration",
      "tags-identity",
      "special-units",
      "tickets-operations",
    ].includes(item.slug)
  )
    return <QueueSurface item={item} notify={notify} />;
  if (item.slug === "discipline")
    return <DisciplineSurface item={item} notify={notify} />;
  if (item.slug === "financial")
    return <FinanceSurface item={item} notify={notify} />;
  if (["changes-audit", "audit-log"].includes(item.slug))
    return <AuditSurface item={item} notify={notify} />;
  if (["reports", "analytics-reports"].includes(item.slug))
    return <ReportsHubSurfaceEnhanced item={item} notify={notify} />;
  if (item.slug === "integrity")
    return <IntegritySurface item={item} notify={notify} />;
  if (
    [
      "settings",
      "security",
      "maintenance",
      "discord-sync",
      "identity-discord",
      "backups",
    ].includes(item.slug)
  )
    return <SystemControlSurface item={item} notify={notify} />;
  if (["access", "visitor-access"].includes(item.slug))
    return <AccessGateSurface item={item} notify={notify} />;
  if (
    [
      "recruitment-campaign",
      "recruitment-form",
      "recruitment-ai",
      "recruitment-blocks",
    ].includes(item.slug)
  )
    return <RecruitmentStudioSurfaceEnhanced item={item} notify={notify} />;
  return <MockWorkspace item={item} notify={notify} />;
}

export default DomainSurface;
