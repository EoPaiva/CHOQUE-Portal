# CHOQUE UI Lab — Contrato de comportamento

- A sidebar agrupa capacidades por domínio: Público, Operação, Efetivo,
  Administração, Inteligência e Sistema.
- O mapa inicial mostra todas as capacidades mapeadas e permite filtrar por domínio.
- Cada card abre uma superfície funcional própria com fontes do sistema, ações mockadas e
  estados `loading`, `empty`, `error`, `success` e `permission` documentados.
- Feedback de ação aparece em uma região de status acessível; não são usados
  `alert`, `confirm` ou diálogos nativos do navegador.
- Navegação entre telas usa links reais e ações usam `button` semânticos.
- Integrações externas são representadas por fixtures locais e jamais executadas.
- O laboratório não substitui autorização, validação ou regra de negócio do sistema
  real; ele documenta e exercita a experiência de frontend.

## Canonical UI Map

| Capability | Canonical owner | Source of truth | Allowed variants | Verification |
|---|---|---|---|---|
| Table Selection | `DomainSurface` directory/matrix adapters | This contract | single-row local selection | Playwright smoke |
| Select/Listbox | Native `select` in `AdminOverview` | This contract | platform-owned period popup | Playwright interaction |
| Date | Text field owned by recruitment form | This contract | typed mock date | Validation smoke |
| Form | `RecruitmentReference` + `Field` adapter | This contract | create/review mock flow | Playwright validation |
| Scrollbar | Global `src/styles.css` baseline | `DESIGN.md` | stable table gutter | Computed-style review |
| Toast | `LabShell` status region | This contract | success/info/warning mock feedback | `role=status` smoke |
| Detail Context | `DetailDrawer` in `DomainSurfaces` | This contract | non-destructive read/edit context | Drawer smoke |
| Destructive Action | literal or two-step confirmation | This contract | local-only state mutation | Action-state smoke |
| Domain Surface | `DomainSurface` registry | `functionMap.ts` | one semantic archetype per capability | route matrix smoke |

The native period selector is intentional: the lab accepts the browser-owned popup
because it contains only three non-sensitive fixture ranges. No external data is
loaded, and a future production adapter may replace it without changing the route
contract.
