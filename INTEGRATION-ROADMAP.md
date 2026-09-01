# CHOQUE Portal — roteiro de integração segura

O portal novo evolui em paralelo ao site e ao bot atuais. Até a conclusão da
migração, `CHOQUE-BGR` continua sendo a operação oficial.

## Fases

### 0. Fundação isolada — atual

- Repositório e projeto Vercel separados.
- `main` mantém o último frontend aprovado.
- Branches de trabalho geram previews.
- Adapter ativo: `mock`, somente leitura, sem chamadas externas.
- Build e E2E executados antes de cada publicação.

### 1. Contrato de API

- [x] Inventariar rotas, domínios, permissões e tipo de operação em
  `src/adapters/apiContract.ts`.
- [x] Registrar superfícies compostas e pontes ainda pendentes em
  `surfaceLinks`.
- [ ] Documentar request/response por domínio a partir dos modelos Pydantic.
- Definir autenticação, escopos, paginação, erros e idempotência.
- Criar testes de contrato contra staging, nunca contra produção.
- Não alterar schema do banco nesta fase.

### 2. Leitura em staging

- Implementar adapters de leitura atrás de feature flags.
- Usar dados sanitizados ou réplica controlada.
- Validar permissões e observabilidade.
- Comparar respostas reais com fixtures sem habilitar escrita.

### 3. Escrita controlada

- Liberar uma capacidade por vez.
- Exigir confirmação e idempotency key nas ações sensíveis.
- Fazer backup e registrar auditoria antes de qualquer migração.
- Manter rollback do adapter e do deploy anterior.

### 4. Migração gradual

- Promover módulos aprovados via preview validado.
- Monitorar erros, latência, autorização e divergências.
- Manter o site antigo disponível durante o período de coexistência.
- Trocar o tráfego somente após aprovação explícita.

## Bloqueios obrigatórios

Não avançar para staging ou produção se houver credencial exposta, contrato sem
teste, permissão indefinida, migração sem backup, ausência de rollback ou falha
no smoke test. O factory do adapter falha fechado para impedir conexão acidental.
