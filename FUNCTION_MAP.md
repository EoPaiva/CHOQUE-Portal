# Mapa funcional — CHOQUE UI Lab

Este mapa cruza as capacidades verificadas no repositório
`HumanReply AI/BotDiscordOasisCustom` com superfícies simuladas no frontend de teste.
O mapa não transforma documentação em instruções de execução: ele registra apenas
quais experiências devem ser visualizadas.

## Cobertura

| Domínio | Superfícies | Fontes principais |
|---|---:|---|
| Público | 6 | recrutamento, login, candidatura, avaliação e acesso visitante |
| Operação | 5 | dashboard, prontidão, patrulhas, ponto e efetivo |
| Efetivo | 9 | membros, perfil, carreira, qualificações, cursos, honrarias, hierarquia e atividade |
| Administração | 14 | solicitações, tickets, disciplina, recrutas, oficialato, campanha, formulário, IA, bloqueios, registro, identidade, unidades e finanças |
| Inteligência | 5 | analytics, relatórios, auditoria, mudanças e status/system map |
| Sistema | 7 | configurações, segurança, integridade, manutenção, backups, permissões e sync Discord |

## Capacidades representadas (46 superfícies)

- Recrutamento: candidatura, requisitos, questionário, autosave, análise, entrevista,
  bloqueios, decisão e acompanhamento.
- Operação: prontidão, fila de patrulha, comandante, composição, evidências,
  feedback, bate-ponto, sessões inválidas, presença e efetivo ativo.
- Efetivo: diretório, perfil, dossiê, status, carreira, promoção/rebaixamento,
  qualificações, cursos, turmas, instrutores, presença, resultados e atividade semanal.
- Administração: ausências, retorno, reserva, correção de horas, desligamento,
  inbox, tickets, denúncias, transferências, disciplina, advertências, suspensões,
  recrutas, tags, identidade, unidades especiais e transparência financeira.
- Inteligência: métricas, gráficos, relatórios, eventos, auditoria, origem da ação,
  outbox e saúde dos componentes.
- Sistema: canais, calls, cargos, RBAC, patentes, regras, flags de módulos,
  manutenção, backups, lockdown, retenção, sessões e reconciliação Discord.

Além das rotas principais do portal, o mapa inclui portão de registro, acesso de
visitante, candidaturas a oficial, perfil operacional, honrarias, sistema avançado
de cursos, hierarquia, relatórios, auditoria, integridade, operação de tickets,
identidade Discord e as quatro superfícies administrativas do recrutamento:
campanha, formulário, análise assistida e bloqueios. Todas usam fixtures e estados
locais; nenhuma dependência do backend é carregada pelo UI Lab.

## Assinaturas de interface

O laboratório não aplica um template único às 46 capacidades. As superfícies usam
o componente adequado ao trabalho: dashboard, roster operacional, timeline de
ponto, diretório com drawer, ladder hierárquico, matriz de qualificações, calendário
de cursos, gráficos de atividade, kanban administrativo, histórico disciplinar,
ledger financeiro, log cronológico, formulários de configuração, jobs de sync,
gate de acesso e builders de recrutamento. Modal central fica reservado para
confirmações; leitura contextual usa drawer lateral.

## Rotas do laboratório

As telas de referência usam `/landing`, `/recrutamento`, `/avaliacao`,
`/recrutamento/avaliacao` e
`/recrutamento/enviado`. As demais capacidades usam `/lab/:slug`, com ações e estados
mockados. A página `/` é o índice navegável de todo o mapa.

## Limites deliberados

Não há FastAPI, SQLite, Supabase, Discord OAuth, gateway, Pix real, chamadas de API,
jobs, filas externas ou persistência de dados. O objetivo é validar composição visual,
arquitetura de navegação e comportamento de frontend antes de qualquer integração.
