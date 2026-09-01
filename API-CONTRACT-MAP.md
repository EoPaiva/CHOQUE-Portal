# Mapa de contrato da API

Este documento acompanha [`src/adapters/apiContract.ts`](src/adapters/apiContract.ts),
que contém o inventário tipado das rotas encontradas no `command_center/app.py`
do checkout real. O arquivo é deliberadamente estático: consultar o mapa não faz
requisições, não abre sessão Discord e não acessa banco.

## Como ler o mapa

Cada contrato registra:

- método e caminho da rota;
- superfície visual responsável;
- tipo de autenticação e permissão esperada;
- formato de entrada (`query`, `path`, `json` ou nenhum);
- resposta esperada (JSON nesta primeira versão);
- operação (`read`, `preview`, `write` ou `destructive`).

`GET + read` é a única combinação elegível para a próxima fase de staging. As
rotas `preview` usam POST por exigência do backend e continuam bloqueadas até
terem teste de idempotência e confirmação de que não persistem dados.

## Domínios cobertos

| Domínio | Principais contratos | Superfície visual |
| --- | --- | --- |
| Público | contexto, recrutamento, candidatura e oficialato | landing, recruitment, evaluation, application, access |
| Operação | dashboard, prontidão, patrulhas, turnos e membros | dashboard, readiness, patrols, shifts, live-personnel |
| Efetivo | carreira, qualificações e cursos | members, career, qualifications, training, course-system |
| Administração | solicitações, inbox, registro, tickets e recrutamento administrativo | requests, inbox-tickets, registration, recruits-admin, recruitment-* |
| Inteligência | mudanças, relatórios e auditoria | changes-audit, reports, audit-log, analytics-reports |
| Sistema | segurança, integridade, configurações, manutenção e Discord | security, integrity, settings, maintenance, identity-discord, discord-sync |

Superfícies compostas estão registradas em `surfaceLinks`. Isso diferencia uma
tela que reutiliza uma rota existente de uma tela que ainda precisa de uma ponte
HTTP. Financeiro, medalhas, unidades especiais e backups permanecem pendentes de
contrato próprio e não devem ser ligados diretamente a produção.

## Fronteira de segurança

O runtime padrão é `mock` e o `portalAdapter` ativo só conhece fixtures locais.
Mesmo que alguém defina `VITE_PORTAL_DATA_MODE=production`, a resolução cai para
mock. Para staging, todas as condições abaixo precisam ser verdadeiras:

1. `VITE_PORTAL_DATA_MODE=staging`;
2. `VITE_ENABLE_STAGING_READ=true`;
3. `VITE_STAGING_API_URL` usa HTTPS (ou localhost) e possui marcador explícito
   de `staging`, `preview`, `sandbox`, `dev` ou `test`;
4. o contrato selecionado é `GET` com operação `read`.

Caso qualquer condição falhe, `resolveRuntimeConfig` mantém o portal sem rede.
`fetchStagingJson` também bloqueia métodos e origens fora dessa fronteira. Ele é
um seam preparado para a fase 2, mas não é chamado por nenhuma tela atual.

## Próximo ciclo de implementação

Antes de habilitar uma primeira leitura em staging, registrar para o endpoint:

- schema de request/response derivado dos modelos Pydantic;
- comportamento de paginação, ordenação e filtros;
- autenticação de sessão e escopos por guilda;
- envelope de erro, `X-Correlation-ID` e limites de tempo;
- fixture equivalente e teste de contrato executado apenas no ambiente de teste.

Escritas, reconciliação, pagamentos, alterações de cargos e qualquer operação
destrutiva continuam fora do escopo desta cópia até revisão humana, backup e
plano de rollback aprovados.
