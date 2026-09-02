# CHOQUE Portal

Novo frontend principal da CHOQUE em construção isolada. A versão atual é uma
cópia funcional da UXLAB, com fixtures locais, transições, estados e confirmações
simulados em React. O site atual e o bot em produção permanecem independentes.

Leia [MIGRATION-SAFETY.md](MIGRATION-SAFETY.md) antes de qualquer integração.
O roteiro por fases está em [INTEGRATION-ROADMAP.md](INTEGRATION-ROADMAP.md).

## Executar

```bash
npm install
npm run dev
npm run build
npm run test:e2e
```

## Rotas principais

- `/` — mapa navegável das 46 capacidades descobertas no checkout real;
- `/landing` — landing visual e navegação pública;
- `/recrutamento`, `/avaliacao`, `/recrutamento/enviado`, `/minhas-candidaturas` — jornada completa, acompanhamento e retirada local da candidatura;
- `/admin`, `/admin/analytics` — analytics com período, comparação, gráfico, donut e drill-down;
- `/admin/system-map` — grafo de serviços, telemetria, filtros e auto-rotate;
- `/admin/integration` — explorador do contrato de API, cobertura por superfície e guardrails;
- `/lab/:slug` — superfície especializada para cada capacidade mapeada.

Cada módulo possui assinatura própria. Operação usa roster, mapa, timeline e
calendário; efetivo usa diretório, perfil, matriz, ladder e catálogo; administração
usa kanban, drawers, disciplina e ledger; inteligência usa gráficos e timelines;
sistema usa formulários, postura de segurança, jobs, integridade e recuperação.
As superfícies administrativas, públicas e de domínio são carregadas por rota,
mantendo o bundle inicial menor sem alterar a navegação.

## Fronteira mock → real

`src/data/functionMap.ts` documenta a origem de cada superfície. Componentes
consomem apenas fixtures locais e callbacks de notificação; não há OAuth, Discord,
API, banco, fila ou pagamentos. O rascunho de recrutamento usa somente
`sessionStorage`, limitado à aba do navegador, e as demais mutações vivem no estado
local da interface. Para migrar ao site principal, a camada de dados pode ser
substituída por adapters sem alterar os contratos visuais e de navegação.

O inventário de rotas e permissões está em [API-CONTRACT-MAP.md](API-CONTRACT-MAP.md).
O cliente `fetchStagingJson` é somente leitura e permanece inativo por padrão;
produção é bloqueada pelo runtime desta cópia isolada.

## Revisão visual

Nas telas de referência, o toolbar oferece Reference Mode (25/50/75/100%), grid,
outlines e spacing. Atalhos: `R` referência, `G` grid, `O` outlines, `P` spacing e
`D` ocultar/mostrar ferramentas. O Playwright captura renders em
`screenshots/renders/` quando o teste visual é executado.
