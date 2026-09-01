import { expect, test } from '@playwright/test'

async function settle(page: import('@playwright/test').Page) {
  await page.addStyleTag({ content: '* { animation: none !important; transition: none !important; }' })
  await page.evaluate(async () => { await document.fonts?.ready; await Promise.all([...document.images].map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener('load', () => resolve(), { once: true }); image.addEventListener('error', () => resolve(), { once: true }) }))) })
}

test('rotas do prompt carregam superfícies distintas', async ({ page }) => {
  const routes: Array<[string, RegExp]> = [
    ['/landing', /Landing Page/i], ['/recrutamento', /Processo de recrutamento/i],
    ['/avaliacao', /Avaliação/i], ['/recrutamento/enviado', /Candidatura enviada/i],
    ['/admin', /Visão geral/i], ['/admin/analytics', /Visão geral/i],
    ['/admin/system-map', /System Map/i], ['/system-map', /System Map/i],
  ]
  for (const [route, heading] of routes) {
    await page.goto(route)
    await settle(page)
    const headingLocator = ['/landing', '/recrutamento', '/avaliacao', '/recrutamento/enviado'].includes(route)
      ? page.locator('.reference-toolbar strong').filter({ hasText: heading }).first()
      : page.getByRole('heading', { name: heading }).first()
    await expect(headingLocator).toBeVisible()
    await expect(page).toHaveTitle(/CHOQUE (UI Lab|Portal)/)
  }
})

test('navegação pública percorre todos os destinos', async ({ page }) => {
  await page.goto('/landing')
  for (const [label, destination] of [['SOBRE', '/sobre'], ['REQUISITOS', '/requisitos'], ['PROCESSO', '/processo'], ['CONTATO', '/contato'], ['ENTRAR', '/login']] as const) {
    await page.goto('/landing')
    await page.locator('.landing-nav').getByRole('link', { name: label }).click()
    await expect(page).toHaveURL(new RegExp(`${destination}$`))
  }
  await page.goto('/landing')
  await page.getByRole('link', { name: /INICIAR CANDIDATURA/i }).click()
  await expect(page).toHaveURL(/\/recrutamento$/)
})

test('recrutamento possui validação, rascunho e avanço de etapas', async ({ page }) => {
  await page.goto('/recrutamento')
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  await expect(page.getByRole('status')).toContainText(/Revise os campos/i)
  await page.getByLabel('Nome Completo').fill('Marina Oliveira')
  await page.getByLabel('Data de Nascimento').fill('25/05/2000')
  await page.getByLabel('Discord ID').fill('marina#0142')
  await page.getByLabel('E-mail').fill('marina@example.com')
  await page.getByRole('button', { name: /SALVAR RASCUNHO/i }).click()
  await expect(page.locator('.draft-status')).toContainText('Rascunho salvo')
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  await expect(page.getByRole('heading', { name: 'REQUISITOS' })).toBeVisible()
  await expect(page.locator('.requirement-row')).toHaveCount(3)
})

test('avaliação altera questão, progresso e encerra a sessão', async ({ page }) => {
  await page.goto('/avaliacao')
  await expect(page.getByText('12').first()).toBeVisible()
  await page.getByRole('button', { name: /^A / }).click()
  await page.getByRole('button', { name: /Próxima/i }).click()
  await expect(page.getByText('13').first()).toBeVisible()
  await page.getByRole('button', { name: /Anterior/i }).click()
  await expect(page.getByText('12').first()).toBeVisible()
  await page.keyboard.press('r')
  await expect(page.locator('.reference-overlay')).toBeVisible()
  await page.keyboard.press('r')
  await expect(page.locator('.reference-overlay')).toHaveCount(0)
})

test('disciplina usa timeline, drawer e confirmação sensível', async ({ page }) => {
  await page.goto('/lab/discipline')
  await expect(page.locator('[data-surface="timeline"]')).toBeVisible()
  await page.locator('.case-event').first().click()
  const drawer = page.getByRole('dialog')
  await expect(drawer).toContainText('Histórico imutável')
  await drawer.getByRole('button', { name: 'Revogar medida' }).click()
  await expect(drawer).toContainText('Confirmar ação sensível')
  await drawer.getByRole('button', { name: 'Confirmar revogação' }).click()
  await expect(page.getByRole('status')).toContainText('Medida revogada')
})

test('módulos mapeados usam superfícies próprias em vez do workspace genérico', async ({ page }) => {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  const failedRequests: string[] = []
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('requestfailed', (request) => {
    const url = request.url()
    if (!url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')) failedRequests.push(`${request.method()} ${url}: ${request.failure()?.errorText ?? 'falha'}`)
  })
  const slugs = [
    'readiness', 'patrols', 'shifts', 'live-personnel', 'members', 'career', 'qualifications',
    'training', 'activity', 'profile', 'medals', 'course-system', 'hierarchy', 'requests',
    'inbox-tickets', 'discipline', 'recruits-admin', 'tags-identity', 'special-units', 'financial',
    'officer-candidacies', 'registration', 'changes-audit', 'settings', 'security', 'maintenance',
    'discord-sync', 'backups', 'visitor-access', 'reports', 'audit-log', 'integrity',
    'tickets-operations', 'identity-discord', 'recruitment-campaign', 'recruitment-form',
    'recruitment-ai', 'recruitment-blocks',
  ]
  for (const slug of slugs) {
    await page.goto(`/lab/${slug}`)
    await expect(page.locator('.domain-surface'), `superfície ausente para ${slug}`).toBeVisible()
    await expect(page.locator('.mock-workspace')).toHaveCount(0)
    await expect(page.locator('.domain-source-line')).toContainText('ADAPTER MOCK LOCAL')
  }
  expect(consoleErrors, 'erros de console nas superfícies mapeadas').toEqual([])
  expect(pageErrors, 'exceções não tratadas nas superfícies mapeadas').toEqual([])
  expect(failedRequests, 'requisições inesperadamente falhas nas superfícies mapeadas').toEqual([])
})

test('diretório, fila e segurança executam fluxos completos', async ({ page }) => {
  await page.goto('/lab/members')
  await page.getByLabel(/Buscar por nome/i).fill('Ana')
  await expect(page.locator('.member-row')).toHaveCount(1)
  await page.locator('.member-row').click()
  await expect(page.getByRole('dialog')).toContainText('Ana Costa')
  await page.getByRole('button', { name: 'Fechar painel de detalhes' }).click()

  await page.goto('/lab/requests')
  await page.locator('.kanban-card').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Aprovar' }).click()
  await expect(page.getByRole('status')).toContainText('Decisão aprovada')

  await page.goto('/lab/security')
  await page.getByRole('button', { name: 'Ativar lockdown' }).click()
  const securityDrawer = page.getByRole('dialog')
  await expect(securityDrawer.getByRole('button', { name: 'Confirmar' })).toBeDisabled()
  await securityDrawer.getByPlaceholder('LOCKDOWN').fill('LOCKDOWN')
  await securityDrawer.getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByText('LOCKDOWN ATIVO').first()).toBeVisible()
})

test('abas mudam o recorte funcional e explicam o conteúdo ativo', async ({ page }) => {
  for (const [route, tab, expected] of [
    ['/lab/patrols', 'Relatórios', 'Entregas, evidências e prazos'],
    ['/lab/training', 'Catálogo', 'Cursos publicados e turmas abertas'],
    ['/lab/security', 'Sessões', 'Acessos recentes, origem'],
    ['/lab/discord-sync', 'Divergências', 'Diferenças entre estado observado'],
    ['/lab/recruitment-form', 'Entrevista', 'Roteiro, banca e disponibilidade'],
  ] as const) {
    await page.goto(route)
    await page.getByRole('tab', { name: tab }).click()
    await expect(page.locator('.domain-tab-context')).toContainText(tab)
    await expect(page.locator('.domain-tab-context')).toContainText(expected)
  }
})

test('seções públicas possuem composição e interação próprias', async ({ page }) => {
  await page.goto('/sobre')
  await expect(page.locator('.about-surface')).toBeVisible()
  await page.getByRole('button', { name: /Honra/ }).click()
  await expect(page.locator('.about-values-copy').getByRole('heading', { name: 'Honra' })).toBeVisible()

  await page.goto('/requisitos')
  await expect(page.locator('.requirements-surface')).toBeVisible()
  for (const row of await page.locator('.requirements-checklist button').all()) await row.click()
  await expect(page.getByRole('heading', { name: 'Checklist concluído' })).toBeVisible()

  await page.goto('/processo')
  await expect(page.locator('.process-surface')).toBeVisible()
  await page.getByRole('button', { name: /Avaliação/ }).click()
  await expect(page.locator('.process-detail').getByRole('heading', { name: 'Avaliação' })).toBeVisible()

  await page.goto('/contato')
  await expect(page.locator('.contact-surface')).toBeVisible()
  await page.getByRole('button', { name: /ENVIAR MENSAGEM/ }).click()
  await expect(page.getByText('Informe seu nome.')).toBeVisible()
})

test('analytics e system map têm drill-down interativo', async ({ page }) => {
  await page.goto('/admin/analytics')
  await page.getByRole('button', { name: /Abrir detalhes de HORAS TOTAIS/i }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Fechar painel de detalhes' }).click()
  await page.locator('.admin-period-select select').selectOption('7d')
  await page.getByRole('button', { name: 'COMPARAR' }).click()
  await expect(page.getByText(/período anterior incluído/i)).toBeVisible()
  await page.goto('/admin/system-map')
  await page.locator('.system-node').first().click()
  await expect(page.locator('.system-node-detail .eyebrow')).toContainText('NÓ SELECIONADO')
  await page.getByRole('button', { name: 'DRILL DOWN' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('sidebar mobile abre sem ocupar o fluxo nem criar overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await expect(page.locator('.sidebar-backdrop')).toHaveCount(0)
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await expect(page.locator('.sidebar-backdrop')).toBeVisible()
  await page.locator('.sidebar-backdrop').dispatchEvent('click')
  await expect(page.locator('.sidebar-backdrop')).toHaveCount(0)
  const widths = await page.evaluate(() => ({ viewport: window.innerWidth, document: document.documentElement.scrollWidth }))
  expect(widths.document).toBe(widths.viewport)
})

test('superfícies principais ocupam o viewport e preservam rolagem interna no mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  for (const route of [
    '/sobre', '/requisitos', '/processo', '/contato', '/login',
    '/lab/patrols', '/lab/members', '/lab/training', '/lab/discipline', '/lab/security',
  ]) {
    await page.goto(route)
    const geometry = await page.evaluate(() => {
      const app = document.querySelector<HTMLElement>('.lab-app')
      const content = document.querySelector<HTMLElement>('.content')
      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        appHeight: Math.round(app?.getBoundingClientRect().height ?? 0),
        contentClientHeight: content?.clientHeight ?? 0,
        contentScrollHeight: content?.scrollHeight ?? 0,
      }
    })
    expect(geometry.documentWidth, `${route} ultrapassou o viewport`).toBe(geometry.viewportWidth)
    expect(geometry.bodyWidth, `${route} criou overflow no body`).toBe(geometry.viewportWidth)
    expect(geometry.appHeight, `${route} não ocupou a altura disponível`).toBe(geometry.viewportHeight)
    expect(geometry.contentClientHeight).toBeLessThanOrEqual(geometry.viewportHeight)
    expect(geometry.contentScrollHeight).toBeGreaterThanOrEqual(geometry.contentClientHeight)
  }
})
