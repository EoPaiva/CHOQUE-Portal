# CHOQUE Portal — Regra de segurança de migração

Este repositório é o novo portal em construção. Ele é independente do site e do
bot atualmente em produção.

## Regra inviolável

Nenhuma alteração neste projeto pode interromper, modificar ou depender
diretamente da produção existente. O site atual, o bot Discord e suas operações
continuam sendo a fonte oficial até a migração formal.

## Guardrails

- Este projeto começa com fixtures locais e sem chamadas externas (inclusive sem
  dependência de fontes/CDN externas).
- Nenhuma credencial de produção deve ser commitada ou exposta no navegador.
- O frontend nunca acessa o banco diretamente; a integração futura será feita
  exclusivamente por adapters e APIs autorizadas.
- Integrações começam em modo somente leitura, em ambiente de staging isolado.
- Escritas e migrações de schema exigem backup, revisão, teste e plano de rollback.
- Cada módulo é migrado separadamente, com feature flag quando aplicável.
- Deploys iniciais são preview/staging. Produção só recebe uma versão promovida
  após smoke tests e aprovação explícita.
- O repositório CHOQUE-BGR e seu deploy atual não devem ser usados como destino
  de comandos deste projeto.
- `choque-portal.vercel.app` pertence ao projeto Vercel isolado deste repositório;
  não é o domínio oficial e não deve receber tráfego de produção automaticamente.

## Ordem de promoção

1. Validar localmente.
2. Publicar preview na Vercel.
3. Validar em staging com dados controlados.
4. Integrar um domínio por vez.
5. Executar smoke test, observabilidade e revisão de permissões.
6. Promover somente o artefato aprovado.
7. Manter rollback para o site anterior até a estabilização.

Até a conclusão desses passos, este portal não é a operação oficial.
