# CHOQUE Portal — matriz de superfícies

Este documento preserva o diagnóstico arquitetural de 31/08/2026 como histórico
de decisão e registra o estado implementado do portal isolado em 01/09/2026.

> **Estado implementado:** `functionMap` possui 46 slugs únicos. Oito usam rotas
> canônicas e 38 usam `/lab/:slug`; todos chegam a uma superfície funcional.
> `DomainSurface` distribui os módulos entre composições próprias de operação,
> efetivo, cursos, filas, disciplina, finanças, auditoria, relatórios, integridade,
> sistema, acesso e recrutamento. Nenhum slug atual alcança `MockWorkspace`.

| Cobertura atual | Quantidade | Observação |
|---|---:|---|
| Superfícies com contrato direto | 32 | Ligadas ao inventário tipado de rotas |
| Superfícies compostas | 10 | Reutilizam contratos existentes com contexto próprio |
| Pontes deliberadamente pendentes | 4 | Financeiro, medalhas, unidades especiais e backups |
| Total de capacidades navegáveis | 46 | Todas possuem rota e identidade funcional |

As quatro pontes pendentes continuam visuais e mockadas. Elas não devem receber
integração HTTP até existir contrato, staging seguro e revisão humana. O adapter
de produção permanece bloqueado e o transporte de staging aceita somente `GET`.

## 1. Diagnóstico de origem (histórico, já superado)

Os itens abaixo descrevem o commit histórico `da400c8`, antes da especialização
das 46 superfícies. Eles não representam o comportamento atual.

- `src/data/functionMap.ts:15-52` registra 37 slugs, mas o contrato só descreve
  domínio, texto, ações e estado. Não há `surfaceKind`, rota, fixture ou política
  de detalhe.
- `src/App.tsx:25-30` dá tratamento especial a apenas oito slugs:
  `landing`, `recruitment`, `evaluation`, `application`, `access`, `dashboard`,
  `analytics-reports` e `system-status`. Os outros 29 caem em
  `MappedModule` → `MockWorkspace` (`src/App.tsx:134-140`).
- O corpo de `MockWorkspace` é único para todos os fallbacks
  (`src/components/MockWorkspace.tsx:42-78`): abas, toolbar de busca, quatro
  KPIs, tabela, mini gráfico de atividade, estados de teste e diálogo central.
  Com exceção das colunas de analytics/auditoria, a tabela usa sempre
  `Identificador / Descrição / Contexto / Estado` (`:57`). Isso explica por que
  menus de natureza diferente parecem a mesma tela.
- Há 23 chaves em `recordsBySlug` e 28 em `tabsBySlug`
  (`src/components/MockWorkspace.tsx:11-40`). Nove slugs genéricos não possuem
  fixture de registros (`backups`, `course-system`, `hierarchy`,
  `live-personnel`, `medals`, `officer-candidacies`, `profile`, `registration`,
  `visitor-access`) e oito deles também não possuem abas; nesses casos entram os
  registros/abas genéricos de fallback (`:40`, `:50`).
- `dashboard` e `analytics-reports` apontam para componentes distintos no mapa de
  rotas, mas ambos renderizam `AdminOverview` (`src/App.tsx:102-103`). A matriz
  trata essa colisão como P0: um dashboard operacional e um relatório analítico
  precisam ter composições e objetivos diferentes.
- As únicas superfícies especializadas de dados hoje são `AdminOverview` e
  `SystemMap` (`src/components/AdminSurfaces.tsx:266-498`). Elas já oferecem
  gráficos, topologia e drill-down, mas não constituem primitives reutilizáveis.
  `MockDialog` (`MockWorkspace.tsx:72-75`) e `AdminDialog`
  (`AdminSurfaces.tsx:195-213`) são modais centralizados; não existe um
  `detail drawer` lateral.
- `LandingReference`, `RecruitmentReference`, `EvaluationReference` e
  `ApplicationReference` são experiências próprias (`src/App.tsx:203-324`). Já
  `/sobre`, `/requisitos`, `/processo`, `/contato` e `/login` compartilham
  `LandingSubpage` (`src/App.tsx:205-223`), outra fonte de repetição visual.

### Prioridades

- **P0** — o modelo mental atual está errado ou o fluxo principal está ausente;
  deve ganhar uma superfície própria antes de refinamentos.
- **P1** — a rota funciona, mas falta uma composição especializada ou um
  subfluxo importante.
- **P2** — a composição principal já é adequada; falta apenas enriquecer estados,
  revisão ou consistência.

## 2. Vocabulário de superfícies

As palavras abaixo descrevem modelos de interação, não componentes visuais
idênticos. Um slug tem uma superfície **primária**; as secundárias só entram se
ajudarem a tarefa daquele domínio.

| Superfície | Assinatura visual obrigatória | Quando usar |
|---|---|---|
| `dashboard` | KPIs orientados a decisão, um recorte principal, alertas e ação prioritária | Resumo transversal ou saúde operacional |
| `profile` | Cabeçalho de identidade, patente/status, ações do sujeito e abas de dossiê | Uma pessoa, candidato, membro ou papel |
| `timeline` | Trilha vertical cronológica com data, ator, estado e evidência | Histórico imutável ou ciclo de vida |
| `kanban` | Colunas por estado, contagem por coluna e cartões movíveis/selecionáveis | Filas de trabalho e decisões pendentes |
| `calendar` | Grade dia/semana, blocos temporais, legenda e slot selecionável | Escalas, entrevistas, turmas e ausências |
| `chart` | Visualização quantitativa com eixos/legenda, filtros e leitura acessível | Tendência, distribuição, cobertura ou progresso |
| `table` | Tabela densa com colunas semânticas, ordenação/filtros e paginação | Diretórios, ledger, matriz e inventários |
| `detail drawer` | Painel lateral ancorado à seleção, mantendo a lista visível | Contexto e ações de uma linha/cartão sem perder o lugar |
| `wizard / questionnaire` | Etapas ou pergunta única, progresso e validação contextual | Recrutamento público e avaliação |
| `topology / tree` | Grafo ou árvore navegável com nó selecionado | Dependências de serviços e hierarquia |
| `access gate` | Estados explícitos de perfil, permissão, motivo e próximo passo | Entrada, visitante e autorização |
| `settings form` | Registro de configuração, edição contextual e prévia | Canais, cargos, regras e flags |

## 3. Matriz por slug

`GEN` significa que a rota atual usa `MockWorkspace`; `GEN*` também não tem
fixture/abas próprias. `ADMIN` identifica `AdminOverview` ou `SystemMap`; `REF`
identifica uma tela de referência dedicada; `SUB` é `LandingSubpage`.

### Público

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `landing` | `landing / hero` | — | `REF · LandingReference` em `/landing` | **P2** — a composição pública já é distinta. Manter o shell editorial e evitar transformá-lo em tabela; diferenciar as páginas públicas irmãs (ver seção 4). |
| `recruitment` | `wizard / form` | `timeline`, `profile`, `detail drawer` | `REF · RecruitmentReference` em `/recrutamento`; stepper e validação existem | **P1** — falta um dossiê/revisão lateral reutilizável. Os botões do stepper podem saltar para uma etapa sem executar a validação do passo anterior (`App.tsx:233-249`, `:266`). |
| `evaluation` | `questionnaire` | `chart` (progresso), `detail drawer` (contexto da questão) | `REF · EvaluationReference` em `/avaliacao` | **P2** — a tela é própria e tem barra de progresso; falta uma revisão final de respostas/estados para não depender apenas da pergunta atual. |
| `application` | `timeline` | `profile`, `detail drawer` | `REF · ApplicationReference` em `/recrutamento/enviado`; timeline inline | **P1** — detalhes de estágio são inline, não drawer. A ação “Consultar candidatura” leva a `/lab/application`, que volta ao workspace genérico (`App.tsx:324`). |
| `access` | `access gate` | `profile`, `detail drawer` | `SUB · LandingSubpage(login)` em `/login` | **P0** — seleção de Membro/Comando/Admin é apresentada como lista editorial; faltam cartões de perfil, estado concedido/negado, sessão e motivo de permissão. |
| `visitor-access` | `access gate` | `profile`, `detail drawer` | `GEN* · /lab/visitor-access` | **P0** — não há `recordsBySlug` nem `tabsBySlug`; o fallback de três linhas não representa visitante, membro, acesso negado e encaminhamento. |

### Operação

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `dashboard` | `dashboard` operacional | `chart`, `timeline`, `table`, `detail drawer` | `ADMIN · AdminOverview` em `/admin` | **P0** — `/admin` compartilha a mesma tela de analytics. Deve priorizar prontidão, patrulhas ativas, fila, inbox e alertas, com links para os módulos. |
| `readiness` | `calendar` de disponibilidade | `kanban`, `table`, `detail drawer` | `GEN · /lab/readiness` | **P0** — estados Disponível/Indisponível/Em serviço e formações precisam de leitura temporal e distribuição por equipe, não de tabela genérica. |
| `patrols` | `kanban` operacional | `calendar`, `timeline`, `detail drawer` | `GEN · /lab/patrols` | **P0** — fila, ativas, aguardando relatório e finalizadas devem ser colunas; composição, comandante e evidências devem abrir no drawer. |
| `shifts` | `calendar` de sessões | `chart`, `timeline`, `table`, `detail drawer` | `GEN · /lab/shifts` | **P0** — `ACTIVE`, `GRACE`, `REVIEW_REQUIRED` e `CLOSED` são ciclo de vida e duração; a tabela fixa não mostra sobreposição nem jornada. |
| `live-personnel` | `dashboard` / roster ao vivo | `table`, `profile`, `detail drawer` | `GEN* · /lab/live-personnel` | **P0** — não há fixture própria. A tela precisa destacar presença por call, duração e atualização, com perfil rápido do membro. |

### Efetivo

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `members` | `table` de diretório | `profile`, `timeline`, `detail drawer` | `GEN · /lab/members` | **P0** — `simulatedState` promete “detalhe lateral”, mas só existe modal central; o diretório precisa abrir ficha funcional sem sair da lista. |
| `career` | `dashboard` com ladder de patentes | `kanban`, `profile`, `timeline`, `chart`, `detail drawer` | `GEN · /lab/career` | **P0** — elegibilidade e decisões de promoção/rebaixamento pedem ladder/rank roster e fila de decisão; quatro colunas genéricas escondem a hierarquia. |
| `qualifications` | `table` matricial (membro × função) | `profile`, `chart`, `detail drawer` | `GEN · /lab/qualifications` | **P1** — a matriz e a cobertura por papel não cabem no esquema `Identificador/Descrição/Contexto/Estado`; conceder/revogar precisa de contexto do membro. |
| `training` | `calendar` de turmas | `kanban`, `table`, `detail drawer` | `GEN · /lab/training` | **P0** — vagas, inscrições, presença e resultado são estados de turma e datas; o catálogo não deve parecer uma fila de registros. |
| `activity` | `chart` de atividade semanal | `dashboard`, `timeline`, `table`, `detail drawer` | `GEN · /lab/activity` | **P1** — as metas, pontos e alertas de inatividade precisam de série temporal e comparação de semanas; o mini gráfico atual é decorativo e igual em todos os módulos. |
| `profile` | `profile` operacional | `timeline`, `chart`, `table`, `detail drawer` | `GEN* · /lab/profile` | **P0** — sem fixture nem abas próprias; faltam identidade, patente, acesso, presença, qualificações e histórico em um cabeçalho de sujeito. |
| `medals` | `table` / catálogo de honrarias | `profile`, `timeline`, `detail drawer` | `GEN* · /lab/medals` | **P1** — não há catálogo, distintivos, concessões ou histórico; usar cartão de medalha e timeline de reconhecimento, além da tabela administrativa. |
| `course-system` | `calendar` + agenda de cursos | `dashboard`, `kanban`, `chart`, `table`, `detail drawer` | `GEN* · /lab/course-system` | **P0** — módulo, prova, certificado, instrutor e agenda não têm fixture/abas; é um construtor/agenda, não um CRUD de quatro colunas. |
| `hierarchy` | `topology / tree` hierárquica | `profile`, `chart`, `table`, `detail drawer` | `GEN* · /lab/hierarchy` | **P0** — a estrutura de patentes e regras de progressão exige árvore/ladder navegável e nó selecionado; tabela plana perde relações. |

### Administração

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `requests` | `kanban` de solicitações | `calendar`, `table`, `timeline`, `detail drawer` | `GEN · /lab/requests` | **P0** — pendente/aprovada/negada e tipos de ausência/reserva devem ser colunas e datas; aprovação/negação requer drawer com histórico. |
| `inbox-tickets` | `kanban` de atendimento | `timeline`, `table`, `detail drawer` | `GEN · /lab/inbox-tickets` | **P0** — prioridade, atribuição, decisão, reabertura e arquivamento formam uma fila; o transcript e as denúncias precisam ocupar o drawer, não uma linha truncada. |
| `discipline` | `timeline` disciplinar | `profile`, `calendar`, `table`, `detail drawer` | `GEN · /lab/discipline` | **P0** — ocorrência/medida tem histórico imutável e sujeito afetado; suspensão agendada também pede calendário. |
| `recruits-admin` | `kanban` de candidaturas | `calendar`, `profile`, `timeline`, `detail drawer` | `GEN · /lab/recruits-admin` | **P0** — fases, analista, entrevista e decisão final são uma pipeline; o dossiê do candidato deve permanecer ao lado da fila. |
| `tags-identity` | `kanban` de reconciliação | `profile`, `timeline`, `table`, `detail drawer` | `GEN · /lab/tags-identity` | **P0** — pendências de tag/ID têm estados e evidências; sem colunas e drawer não é possível distinguir confirmação, divergência e reconciliação. |
| `special-units` | `kanban` de vagas/candidaturas | `profile`, `calendar`, `table`, `detail drawer` | `GEN · /lab/special-units` | **P1** — unidades, níveis e vagas precisam de cartões e roster; a tabela pode continuar como visão de inventário. |
| `financial` | `dashboard` financeiro | `chart`, `table`, `timeline`, `detail drawer` | `GEN · /lab/financial` | **P0** — projetos, contribuições, despesas e transparência exigem totais, fluxo e ledger; uma tabela genérica não comunica saldo nem trilha. |
| `officer-candidacies` | `kanban` de oficialato | `calendar`, `profile`, `timeline`, `detail drawer` | `GEN* · /lab/officer-candidacies` | **P0** — triagem, banca, parecer e decisão são pipeline com agenda; não há fixture/abas para o dossiê do candidato. |
| `registration` | `kanban` do portão de registro | `timeline`, `table`, `detail drawer` | `GEN* · /lab/registration` | **P0** — aberto/em revisão/encerrado e reabertura de análise são estados de workflow; requer motivo, pendências e histórico no drawer. |

### Inteligência

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `analytics-reports` | `chart` analítico | `dashboard`, `table`, `detail drawer` | `ADMIN · AdminOverview` em `/admin/analytics` | **P0** — há um bom SVG de série temporal e donut (`AdminSurfaces.tsx:220-264`), mas a rota é visualmente a mesma de `dashboard`; separar relatório, filtros, exportação e drill-down. |
| `changes-audit` | `timeline` de eventos | `table`, `chart`, `detail drawer` | `GEN · /lab/changes-audit` | **P0** — append-only, origem e entrega pendente pedem ordem cronológica e filtros; o evento não deve ser apenas uma célula de tabela. |
| `system-status` | `topology / graph` | `dashboard`, `chart`, `timeline`, `detail drawer` | `ADMIN · SystemMap` em `/admin/system-map` | **P1** — é a exceção mais bem diferenciada. O detalhe aparece inline e em modal; consolidar em drawer e acrescentar leitura de latência/erro por nó. |

### Sistema

| Slug | Superfície primária | Secundárias recomendadas | Situação observada | Lacuna e prioridade |
|---|---|---|---|---|
| `settings` | `settings form` | `table`, `detail drawer` | `GEN · /lab/settings` | **P0** — canais, calls, cargos, RBAC e patentes são registros editáveis com prévia/auditoria; o workspace atual oferece apenas “Editar” genérico. |
| `security` | `dashboard` de risco/saúde | `table`, `timeline`, `detail drawer` | `GEN · /lab/security` | **P0** — lockdown, sessões, matriz RBAC e eventos precisam de resumo de risco e trilha; não devem dividir a mesma tabela de solicitações. |
| `maintenance` | `kanban` de módulos | `dashboard`, `timeline`, `detail drawer` | `GEN · /lab/maintenance` | **P1** — ativo/desativado/somente leitura funciona naturalmente em colunas e dependências; incluir impacto e motivo no drawer. |
| `discord-sync` | `kanban` de jobs de reconciliação | `table`, `timeline`, `chart`, `detail drawer` | `GEN · /lab/discord-sync` | **P0** — prévia, execução, divergência e retry são estados de job; a fila precisa de contagem, tentativa, erro e payload resumido. |
| `backups` | `dashboard` de snapshots/retenção | `timeline`, `table`, `detail drawer` | `GEN* · /lab/backups` | **P0** — não há fixture nem abas. Último snapshot, validade, retenção e restauração simulada devem ser visíveis sem parecer uma entidade comum. |

## 4. Rotas públicas fora dos 37 slugs

Estas rotas aparecem no router (`src/App.tsx:93-97`), mas não estão em
`functionMap`. Hoje todas passam pelo mesmo `LandingSubpage`; a recomendação é
manter a navegação compartilhada, mas variar a composição central:

| Rota | Modelo recomendado | Evidência/gap |
|---|---|---|
| `/sobre` | editorial + feature cards + mini `detail drawer` opcional | `LandingSubpage` hoje só troca texto e três botões (`App.tsx:207-222`). |
| `/requisitos` | checklist de elegibilidade + `profile`/form preview | O conteúdo é uma lista de critérios, mas não há checklist visual dedicado. |
| `/processo` | `timeline` de recrutamento | É semanticamente uma jornada; não deve ter o mesmo bloco de opções de `/sobre`. |
| `/contato` | cartões de canais + ticket `detail drawer` | O destino “Central de atendimento” hoje navega direto para o módulo genérico. |
| `/login` | `access gate` + seletor de `profile` | É o destino de `access`, mas ainda usa a mesma composição editorial. |

## 5. Arquitetura alvo do diagnóstico

A arquitetura abaixo foi a base da implementação atual. Registro tipado,
superfícies especializadas, drawers, estados de interface e rotas distintas já
existem no protótipo; os trechos permanecem como critérios para regressão.

### 5.1 Registro tipado de superfície

Adicionar, em uma futura mudança de código, um registro separado do texto de
`functionMap` (ou ampliar seu tipo) com contrato semelhante a:

```ts
type SurfaceSpec = {
  slug: string
  route: string
  primary: 'dashboard' | 'profile' | 'timeline' | 'kanban' | 'calendar'
    | 'chart' | 'table' | 'access-gate' | 'wizard' | 'topology' | 'settings'
  secondary: Array<'dashboard' | 'profile' | 'timeline' | 'kanban' | 'calendar'
    | 'chart' | 'table' | 'detail-drawer'>
  fixtureKey: string
  detailMode: 'drawer' | 'modal' | 'inline' | 'none'
}
```

O router e `MappedModule` devem consultar esse registro, em vez de decidir por
um mapa parcial em `routeForSlug`. Isso torna impossível adicionar um slug sem
declarar sua assinatura visual e seu fixture.

### 5.2 Separação de responsabilidades

1. Manter `LabShell` para sidebar, busca global, toast e viewport.
2. Transformar `MockWorkspace` em fallback explícito de laboratório, não em
   template padrão de produto.
3. Extrair primitives pequenas e estáveis: `SurfaceHeader`, `KpiStrip`,
   `DataTableSurface`, `ProfileSurface`, `TimelineSurface`, `KanbanSurface`,
   `CalendarSurface`, `ChartSurface` e `DetailDrawer`.
4. Compor uma tela por domínio a partir dessas primitives. Compartilhar tokens,
   estados (`loading`, `empty`, `error`, `permission`) e adaptadores de fixture,
   mas não o mesmo corpo/ordem de blocos.
5. Reservar modal para confirmação destrutiva. Seleção de linha/cartão e leitura
   contextual devem usar drawer lateral para preservar a lista.

### 5.3 Assinaturas mínimas por archetype

| Archetype | Não pode faltar | Não reutilizar como atalho |
|---|---|---|
| Dashboard | decisão principal acima da dobra, KPIs contextualizados, alertas e atualização | tabela genérica como conteúdo dominante |
| Profile | sujeito identificável, status/patente, ações e histórico | quatro KPIs anônimos |
| Timeline | ordem e timestamps, ator/origem, filtros e estado | lista “Atividade recente” decorativa |
| Kanban | colunas semânticas, contagem, cartão com próximo passo | abas que só trocam o título de uma tabela |
| Calendar | escala temporal, densidade, conflito/slot e legenda | coluna textual com horário |
| Chart | eixos, unidade, período, seleção e tabela acessível | oito barras fixas de `activity-chart` |
| Table | colunas do domínio, ordenação/filtro, paginação e seleção | `Identificador/Descrição/Contexto/Estado` para tudo |
| Detail drawer | seleção persistente, fatos, histórico e ações no contexto | `MockDialog` central para qualquer clique |

### 5.4 Ordem de execução registrada no diagnóstico

1. **P0 — roteamento e fundação:** separar `/admin` (dashboard operacional) de
   `/admin/analytics`; criar registro tipado; implementar `DetailDrawer`; dar
   fixtures próprias aos nove slugs `GEN*`.
2. **P0 — filas e identidades:** `readiness`, `patrols`, `shifts`,
   `live-personnel`, `members`, `profile`, `training`, `requests`,
   `inbox-tickets`, `discipline`, `recruits-admin`, `tags-identity`,
   `officer-candidacies`, `registration`, `financial`, `security`,
   `discord-sync`, `backups`.
3. **P1 — superfícies especializadas:** `career`, `qualifications`, `activity`,
   `medals`, `course-system`, `hierarchy`, `special-units`, `maintenance`,
   `changes-audit`, `system-status` e as cinco rotas públicas editoriais.
4. **P2 — refinamento:** revisão final de `evaluation`, `application` e estados
   de `recruitment`; alinhar detalhes de referência e responsividade.

### 5.5 Gatilhos de aceitação contínua

- Cada slug resolve para um `surfaceKind` verificável no DOM (por exemplo,
  `data-surface="kanban"`), e nenhum slug de fila renderiza o corpo padrão de
  `MockWorkspace`.
- Um teste de rota percorre os 37 slugs e verifica título, assinatura primária,
  fixture não vazio e ação de detalhe correspondente.
- Testes específicos cobrem pelo menos um fluxo de cada archetype: mover cartão,
  selecionar slot de calendário, abrir drawer, navegar timeline, selecionar ponto
  de gráfico, filtrar tabela e alternar perfil de acesso.
- O teste visual compara grupos de archetype, não apenas as oito rotas atuais
  (`tests/ui-lab.spec.ts:3-25`); o teste genérico de disciplina
  (`:56-75`) deve permanecer apenas como cobertura de fallback/estado.
- Estados locais continuam explícitos e nenhuma superfície introduz API, OAuth,
  Discord, banco ou persistência, conforme `DESIGN.md` e `UX-CONTRACT.md`.

## 6. Limites e fronteira atual

O diagnóstico original foi produzido por inspeção estática do antigo UI Lab. A
atualização de estado foi conferida contra `functionMap`, `App`, `DomainSurface`,
os contratos tipados e os testes E2E. Ainda não existe autorização para integrar
regras, credenciais, banco, Discord ou escrita do sistema real; toda operação
visível permanece local até a aprovação explícita de uma fase de staging.
