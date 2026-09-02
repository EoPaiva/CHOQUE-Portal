import { expect, test } from '@playwright/test'
import { functionMap } from '../src/data/functionMap'

async function settle(page: import('@playwright/test').Page) {
  await page.addStyleTag({ content: '* { animation: none !important; transition: none !important; }' })
  await page.evaluate(async () => { await document.fonts?.ready; await Promise.all([...document.images].map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener('load', () => resolve(), { once: true }); image.addEventListener('error', () => resolve(), { once: true }) }))) })
}

test('rotas do prompt carregam superfícies distintas', async ({ page }) => {
  const routes: Array<[string, RegExp]> = [
    ['/landing', /Landing Page/i], ['/recrutamento', /Processo de recrutamento/i],
    ['/avaliacao', /Avaliação/i], ['/recrutamento/enviado', /Candidatura enviada/i],
    ['/admin', /Visão geral/i], ['/admin/analytics', /Analytics e relatórios/i],
    ['/admin/system-map', /System Map/i], ['/system-map', /System Map/i],
    ['/admin/integration', /Ponte segura para o site principal/i],
  ]
  for (const [route, heading] of routes) {
    await page.goto(route)
    await settle(page)
    const headingLocator = ['/landing', '/recrutamento', '/avaliacao', '/recrutamento/enviado'].includes(route)
      ? page.locator('.reference-toolbar strong').filter({ hasText: heading }).first()
      : page.getByRole('heading', { name: heading }).first()
    await expect(headingLocator).toBeVisible()
    if (route === '/admin/analytics') await expect(page.getByRole('tab', { name: 'Atividade' })).toHaveAttribute('aria-selected', 'true')
    await expect(page).toHaveTitle(/CHOQUE (UI Lab|Portal)/)
  }
})

test('atalhos legados /lab preservam a rota canônica da superfície', async ({ page }) => {
  for (const [legacy, canonical] of [['/lab/dashboard', '/admin'], ['/lab/analytics-reports', '/admin/analytics'], ['/lab/system-status', '/admin/system-map'], ['/lab/recruitment', '/recrutamento']] as const) {
    await page.goto(legacy)
    await expect(page).toHaveURL(new RegExp(`${canonical.replace('/', '\\/')}$`))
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
  await page.reload()
  await expect(page.getByLabel('Nome Completo')).toHaveValue('Marina Oliveira')
  await expect(page.getByLabel('E-mail')).toHaveValue('marina@example.com')
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  await expect(page.getByRole('heading', { name: 'REQUISITOS' })).toBeVisible()
  await expect(page.locator('.requirement-row')).toHaveCount(3)
})

test('recrutamento bloqueia saltos e integra avaliação, revisão e envio', async ({ page }) => {
  await page.goto('/recrutamento')
  const steps = page.locator('.stepper button')
  await expect(steps.nth(0)).toBeEnabled()
  await expect(steps.nth(1)).toBeDisabled()
  await expect(steps.nth(4)).toBeDisabled()

  await page.getByLabel('Nome Completo').fill('Marina Oliveira')
  await page.getByLabel('Data de Nascimento').fill('25/05/2000')
  await page.getByLabel('Discord ID').fill('marina#0142')
  await page.getByLabel('E-mail').fill('marina@example.com')
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  for (const requirement of await page.locator('.requirement-row input').all()) await requirement.check()
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  await expect(page.getByRole('heading', { name: 'AVALIAÇÃO' })).toBeVisible()
  await expect(steps.nth(3)).toBeDisabled()
  await page.getByRole('link', { name: /Abrir avaliação simulada/i }).click()

  for (let question = 12; question <= 30; question += 1) {
    await page.getByRole('button', { name: /^A / }).click()
    await page.getByRole('button', { name: question === 30 ? /Concluir/i : /Próxima/i }).click()
  }

  await expect(page).toHaveURL(/\/recrutamento$/)
  await expect(page.getByRole('heading', { name: 'REVISÃO' })).toBeVisible()
  await expect(page.getByText('30 questões · concluída')).toBeVisible()
  await page.getByLabel('Confirmo que revisei as informações acima.').check()
  await page.getByRole('button', { name: 'PRÓXIMA ETAPA' }).click()
  await expect(page.getByRole('heading', { name: 'ENVIO' })).toBeVisible()
  await page.getByRole('button', { name: /ENVIAR CANDIDATURA/i }).click()
  await expect(page).toHaveURL(/\/recrutamento\/enviado$/)
})

test('checklist público só libera candidatura depois da revisão completa', async ({ page }) => {
  await page.goto('/requisitos')
  await expect(page.getByRole('button', { name: /INICIAR CANDIDATURA/i })).toBeDisabled()
  for (const requirement of await page.locator('.requirements-checklist button').all()) await requirement.click()
  await expect(page.getByRole('link', { name: /INICIAR CANDIDATURA/i })).toBeVisible()
})

test('acesso demonstrativo encaminha cada perfil ao destino permitido', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: /Comando/ }).click()
  await page.getByRole('button', { name: /Entrar na central demo/i }).click()
  await expect(page.getByText('Acesso Comando concedido')).toBeVisible()
  await page.getByRole('button', { name: /Abrir central demo/i }).click()
  await expect(page).toHaveURL(/\/admin$/)

  await page.goto('/login')
  await page.getByRole('button', { name: /Visitante/ }).click()
  await page.getByRole('button', { name: /Continuar como visitante/i }).click()
  await page.getByRole('button', { name: /Abrir portal público/i }).click()
  await expect(page).toHaveURL(/\/landing$/)
})

test('central do candidato acompanha e confirma retirada local', async ({ page }) => {
  await page.goto('/recrutamento/enviado')
  await page.getByRole('link', { name: 'IR PARA MINHAS CANDIDATURAS' }).click()
  await expect(page).toHaveURL(/\/minhas-candidaturas$/)
  await expect(page.getByRole('heading', { name: 'MINHAS CANDIDATURAS' })).toBeVisible()
  await page.getByRole('button', { name: 'ATUALIZAR STATUS' }).click()
  await expect(page.getByRole('status')).toContainText('Status atualizado')
  await page.getByRole('button', { name: 'RETIRAR CANDIDATURA' }).click()
  await expect(page.getByRole('alert')).toContainText('Confirmar retirada')
  await page.getByRole('button', { name: 'CONFIRMAR RETIRADA' }).click()
  await expect(page.locator('.candidate-application-detail')).toContainText('Retirada registrada no mock')
  await expect(page.locator('.candidate-application-list')).toContainText('Retirada')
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
  await drawer.getByLabel('Justificativa obrigatória').fill('Medida revisada pelo comando local')
  await drawer.getByRole('button', { name: 'Confirmar revogação' }).click()
  await expect(page.getByRole('status')).toContainText('Medida revogada')
  await expect(page.locator('.case-timeline')).toContainText('Arquivada')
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
  const requestDrawer = page.getByRole('dialog')
  await expect(requestDrawer).toBeVisible()
  await requestDrawer.getByLabel('Nota para decisão').fill('Critérios conferidos no mock')
  await requestDrawer.getByRole('button', { name: 'Aprovar' }).click()
  await expect(page.getByRole('status')).toContainText('Decisão aprovada')

  await page.goto('/lab/security')
  await page.getByRole('button', { name: 'Ativar lockdown' }).click()
  const securityDrawer = page.getByRole('dialog')
  await expect(securityDrawer.getByRole('button', { name: 'Confirmar' })).toBeDisabled()
  await securityDrawer.getByPlaceholder('LOCKDOWN').fill('LOCKDOWN')
  await securityDrawer.getByRole('button', { name: 'Confirmar' }).click()
  await expect(page.getByText('LOCKDOWN ATIVO').first()).toBeVisible()
})

test('perfil, carreira e honrarias persistem ações no mock local', async ({ page }) => {
  await page.goto('/lab/profile')
  await page.getByRole('button', { name: 'Editar perfil' }).click()
  const profileDrawer = page.getByRole('dialog')
  await profileDrawer.getByLabel('Unidade').selectOption('Reserva')
  await profileDrawer.getByLabel('Call operacional').fill('RESERVA-07')
  await profileDrawer.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.locator('.profile-identity-card')).toContainText('Reserva')
  await expect(page.locator('.profile-identity-card')).toContainText('RESERVA-07')

  await page.goto('/lab/career')
  await page.getByRole('button', { name: 'Propor promoção' }).first().click()
  const careerDrawer = page.getByRole('dialog')
  await careerDrawer.getByLabel('Justificativa da proposta').fill('Mérito e critérios conferidos no mock')
  await careerDrawer.getByRole('button', { name: 'Propor progressão' }).click()
  await expect(page.locator('.eligibility-list')).toContainText('Em revisão')

  await page.goto('/lab/medals')
  const medalDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar' }).click()
  expect((await medalDownload).suggestedFilename()).toBe('choque-portal-honrarias.csv')
  await page.getByRole('button', { name: 'Propor honraria' }).click()
  const medalDrawer = page.getByRole('dialog')
  await medalDrawer.getByLabel('Destinatário').selectOption('BGR-0188')
  await medalDrawer.getByLabel('Justificativa').fill('Atuação excepcional em instrução operacional')
  await medalDrawer.getByRole('button', { name: 'Enviar para revisão' }).click()
  await expect(page.getByLabel('Propostas locais')).toContainText('Ana Costa')
})

test('curso, disciplina e financeiro criam registros observáveis', async ({ page }) => {
  await page.goto('/lab/course-system')
  await page.getByLabel('Título do curso').fill('Condução tática avançada')
  await page.getByLabel('Categoria').selectOption('Operacional')
  await page.getByLabel('Descrição').fill('Turma demonstrativa com controle completo de agenda e vagas.')
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByLabel('Data').fill('2026-09-18')
  await page.getByLabel('Horário').fill('19:45')
  await page.getByLabel('Vagas').fill('20')
  await page.getByLabel('Instrutor').selectOption('Ana Costa')
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByRole('button', { name: /Continuar/ }).click()
  await page.getByRole('button', { name: 'Publicar curso' }).click()
  await page.getByRole('tab', { name: 'Catálogo' }).click()
  await expect(page.locator('.course-catalog')).toContainText('Condução tática avançada')

  await page.goto('/lab/discipline')
  await page.getByRole('button', { name: 'Registrar ocorrência' }).click()
  const disciplineDrawer = page.getByRole('dialog')
  await disciplineDrawer.getByLabel('Título').fill('Registro de acompanhamento')
  await disciplineDrawer.getByLabel('Envolvido').fill('BGR-0188 · Ana Costa')
  await disciplineDrawer.getByLabel('Relato').fill('Ocorrência demonstrativa revisada pelo comando.')
  await disciplineDrawer.getByRole('button', { name: 'Registrar' }).click()
  await expect(page.locator('.case-timeline')).toContainText('Registro de acompanhamento')

  await page.goto('/lab/financial')
  await page.getByRole('button', { name: 'Criar projeto' }).click()
  const financeDrawer = page.getByRole('dialog')
  await financeDrawer.getByLabel('Nome do projeto').fill('Centro de instrução')
  await financeDrawer.getByLabel('Meta em reais').fill('15000')
  await financeDrawer.getByRole('button', { name: 'Criar projeto' }).click()
  await expect(page.locator('.project-grid')).toContainText('Centro de instrução')
  await page.locator('.project-card').filter({ hasText: 'Centro de instrução' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Simular contribuição' }).click()
  await expect(page.getByRole('dialog')).toContainText('R$ 250')
  await page.getByRole('button', { name: 'Fechar painel de detalhes' }).click()
  await expect(page.locator('.ledger-list')).toContainText('Simulação local')
})

test('auditoria, integridade, backups e sessões refletem o resultado das ações', async ({ page }) => {
  await page.goto('/lab/audit-log')
  await page.locator('.audit-event').filter({ hasText: 'OUTBOX_RETRY' }).click()
  await page.getByRole('button', { name: 'Reprocessar' }).click()
  await expect(page.locator('.audit-events')).toContainText('OUTBOX_DELIVERED')
  const auditDownload = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar' }).click()
  expect((await auditDownload).suggestedFilename()).toBe('choque-portal-auditoria.csv')

  await page.goto('/lab/integrity')
  await page.getByRole('button', { name: 'Ponto' }).click()
  await page.getByRole('button', { name: 'Revalidar domínio' }).click()
  await expect(page.locator('.integrity-detail')).toContainText('100%')
  await expect(page.locator('.integrity-detail')).toContainText('Nenhum achado')

  await page.goto('/lab/backups')
  await expect(page.locator('.backup-row').first()).toBeVisible()
  const snapshotsBefore = await page.locator('.backup-row').count()
  await page.getByRole('button', { name: 'Criar snapshot' }).click()
  await expect(page.locator('.backup-row')).toHaveCount(snapshotsBefore + 1)

  await page.goto('/lab/security')
  await page.locator('.session-row').filter({ hasText: 'Comando' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Revogar sessão' }).click()
  await expect(page.locator('.session-row').filter({ hasText: 'Comando' })).toContainText('Revogada')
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

test('campanha valida e salva alterações locais antes de publicar', async ({ page }) => {
  await page.goto('/lab/recruitment-campaign')
  await page.getByRole('button', { name: 'Pausar campanha' }).click()
  await page.getByLabel('Vagas estimadas').fill('64')
  await expect(page.getByText('Alterações pendentes')).toBeVisible()
  await page.getByRole('button', { name: 'Abrir campanha' }).click()
  await expect(page.getByRole('heading', { name: 'Campanha pausada' })).toBeVisible()
  await expect(page.getByRole('status')).toContainText(/Salve as configurações pendentes/i)
  await page.getByRole('button', { name: 'Salvar configurações' }).click()
  await expect(page.getByRole('button', { name: 'Salvando' })).toBeVisible()
  await expect(page.getByText('Validado')).toBeVisible()
  await expect(page.getByRole('status')).toContainText(/Configuração da campanha salva/i)
  await expect(page.getByLabel('Vagas estimadas')).toHaveValue('64')
  await page.getByRole('button', { name: 'Abrir campanha' }).click()
  await expect(page.getByRole('heading', { name: 'Campanha aberta' })).toBeVisible()
})

test('construtor de recrutamento cria pergunta e abre prévia navegável', async ({ page }) => {
  await page.goto('/lab/recruitment-form')
  await expect(page.locator('.question-builder-row')).toHaveCount(4)
  await page.getByRole('button', { name: 'Nova pergunta' }).click()
  await expect(page.locator('.question-builder-row')).toHaveCount(5)
  await expect(page.getByRole('dialog')).toContainText('Nova pergunta 5')
  await page.getByRole('button', { name: 'Fechar', exact: true }).click()
  await page.getByRole('button', { name: 'Prévia', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText(/PRÉVIA NAVEGÁVEL/i)
  await page.getByRole('button', { name: 'Iniciar prévia' }).click()
  await expect(page.getByRole('status')).toContainText(/Fluxo de prévia iniciado/i)
})

test('operação abre contexto de patrulha, formação e efetivo', async ({ page }) => {
  await page.goto('/lab/patrols')
  await page.locator('.patrol-card').first().click()
  await expect(page.getByRole('dialog')).toContainText('PTR-2405')
  await page.getByRole('button', { name: 'Fechar', exact: true }).click()
  await page.getByRole('button', { name: 'Ver fila completa' }).click()
  await expect(page.getByRole('tab', { name: 'Fila de equipes' })).toHaveAttribute('aria-selected', 'true')

  await page.goto('/lab/readiness')
  await page.locator('.formation-row').first().click()
  await expect(page.getByRole('dialog')).toContainText('Formação ALFA')
  await page.getByRole('button', { name: 'Cancelar' }).click()
  await page.locator('.roster-row').first().click()
  await expect(page.getByRole('dialog')).toContainText('João Silva')
})

test('operação persiste entrada na fila, reserva e disponibilidade local', async ({ page }) => {
  await page.goto('/lab/patrols')
  await page.getByRole('button', { name: 'Entrar na fila' }).click()
  await expect(page.getByText('Você está na fila operacional')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sair da fila' })).toBeVisible()
  const queuedBefore = await page.locator('.queue-panel .patrol-card').count()
  await page.getByRole('button', { name: 'Reservar próxima equipe' }).click()
  await expect(page.getByText('Patrulha Alfa reservada')).toBeVisible()
  await expect(page.locator('.queue-panel .patrol-card')).toHaveCount(queuedBefore - 1)
  await expect(page.locator('.domain-metric').filter({ hasText: 'Na fila' })).toContainText('13')

  await page.goto('/lab/readiness')
  await page.getByRole('button', { name: 'Definir disponibilidade' }).click()
  const drawer = page.getByRole('dialog')
  await expect(drawer).toContainText('João Silva')
  await drawer.getByRole('button', { name: 'Atualizar disponibilidade' }).click()
  await drawer.getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(page.locator('.roster-row').first()).toContainText('Disponível')
})

test('recrutamento persiste edições, separa abas e confirma remoção', async ({ page }) => {
  await page.goto('/lab/recruitment-form')
  await page.locator('.question-builder-row').first().click()
  const editor = page.getByRole('dialog')
  await editor.getByLabel('Título').fill('Postura revisada em abordagem')
  await editor.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.locator('.question-builder-row').first()).toContainText('Postura revisada em abordagem')
  await page.getByRole('tab', { name: 'Perguntas' }).click()
  await expect(page.locator('[data-surface="form-library"]')).toBeVisible()
  await page.getByLabel('Buscar pergunta por título').fill('revisada')
  await expect(page.locator('[data-surface="form-library"] .question-builder-row')).toHaveCount(1)
  await page.getByRole('tab', { name: 'Entrevista' }).click()
  await page.getByLabel('Tempo reservado').selectOption('45 min')
  await expect(page.getByText('Alterações pendentes')).toBeVisible()
  await page.getByRole('button', { name: 'Salvar roteiro' }).click()
  await expect(page.locator('[data-surface="form-interview"]')).toContainText('Pronto')
  await page.getByRole('tab', { name: 'Prévia' }).click()
  await expect(page.locator('[data-surface="form-preview"]')).toContainText('Postura revisada em abordagem')

  await page.goto('/lab/recruitment-blocks')
  await page.getByRole('tab', { name: 'Histórico' }).click()
  await expect(page.locator('[data-surface="blocks-history"]')).toBeVisible()
  await page.getByRole('tab', { name: 'Regras' }).click()
  await expect(page.locator('[data-surface="blocks-rules"]')).toBeVisible()
  await page.getByLabel('Período de carência').check()
  await page.getByRole('button', { name: 'Salvar regras' }).click()
  await page.getByRole('tab', { name: 'Bloqueios ativos' }).click()
  await page.locator('.blocks-list > button').first().click()
  const blockDrawer = page.getByRole('dialog')
  await blockDrawer.getByRole('button', { name: 'Remover bloqueio' }).click()
  await expect(blockDrawer.getByRole('button', { name: 'Confirmar remoção' })).toBeVisible()
  await blockDrawer.getByRole('button', { name: 'Confirmar remoção' }).click()
  await expect(page.locator('.blocks-list > button')).toHaveCount(1)
})

test('contexto da IA exige salvamento e abre revisões especializadas', async ({ page }) => {
  await page.goto('/lab/recruitment-ai')
  const publish = page.getByRole('button', { name: 'Publicar contexto' })
  await expect(publish).toBeEnabled()

  await page.getByRole('tab', { name: 'Contexto' }).click()
  await page.getByLabel('Usar Contexto de disponibilidade').check()
  await expect(page.getByText('Alterações pendentes')).toBeVisible()
  await expect(publish).toBeDisabled()
  await page.getByRole('button', { name: 'Salvar contexto' }).click()
  await expect(publish).toBeEnabled()

  await page.getByRole('tab', { name: 'Qualidade' }).click()
  await page.getByRole('button', { name: 'Revisar amostra' }).click()
  await expect(page.getByRole('dialog')).toContainText('Amostra de qualidade')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('abas respondem ao teclado e drawer preserva o foco', async ({ page }) => {
  await page.goto('/lab/recruitment-form')
  const groupsTab = page.getByRole('tab', { name: 'Grupos' })
  await groupsTab.focus()
  await page.keyboard.press('ArrowRight')
  const questionsTab = page.getByRole('tab', { name: 'Perguntas' })
  await expect(questionsTab).toBeFocused()
  await expect(questionsTab).toHaveAttribute('aria-selected', 'true')

  const firstQuestion = page.locator('[data-surface="form-library"] .question-builder-row').first()
  await firstQuestion.click()
  await expect(page.getByRole('button', { name: 'Fechar painel de detalhes' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(firstQuestion).toBeFocused()
})

test('relatórios recalculam período, detalham gráfico e registram download', async ({ page }) => {
  await page.goto('/lab/reports')
  await page.getByLabel('Periodicidade do relatório').selectOption('Diário')
  const firstBar = page.getByRole('button', { name: /Ponto 1:/ }).first()
  await expect(firstBar).toHaveAttribute('aria-label', 'Ponto 1: 61%')
  await firstBar.click()
  await expect(page.getByRole('dialog')).toContainText('61%')
  await page.getByRole('button', { name: 'Fechar painel de detalhes' }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar relatório CSV' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/choque-relatorio-atividade-do-efetivo-diário\.csv/i)
  await page.getByRole('tab', { name: 'Exportações' }).click()
  await expect(page.locator('[data-surface="report-exports"]')).toContainText('Atividade do efetivo · Diário')
  await expect(page.locator('[data-surface="report-exports"]')).toContainText('download concluído')
})

test('revisão operacional sincroniza painel e métrica superior', async ({ page }) => {
  await page.goto('/lab/patrols')
  await page.getByRole('tab', { name: 'Relatórios' }).click()
  await page.getByRole('button', { name: /Revisar pendência/i }).click()
  const drawer = page.getByRole('dialog')
  await expect(drawer).toContainText('PTR-2404')
  await drawer.getByRole('button', { name: 'Revisar relatório' }).click()
  await drawer.getByRole('button', { name: 'Fechar', exact: true }).click()
  await expect(page.locator('.domain-metric').filter({ hasText: 'Relatórios' })).toContainText('100%')
  await expect(page.locator('[data-surface="operations"]')).toContainText('Todas as pendências revisadas')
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

test('todos os módulos mapeados preservam o viewport mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  const canonical = new Set(['landing', 'recruitment', 'evaluation', 'application', 'access', 'dashboard', 'analytics-reports', 'system-status'])
  for (const item of functionMap.filter((entry) => !canonical.has(entry.slug))) {
    await page.goto(`/lab/${item.slug}`)
    await expect(page.locator('.domain-surface'), `superfície ausente em ${item.slug}`).toBeVisible()
    const geometry = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }))
    expect(geometry.document, `${item.slug} ultrapassou o viewport`).toBe(geometry.viewport)
    expect(geometry.body, `${item.slug} criou overflow no body`).toBe(geometry.viewport)
  }
})

test('superfícies principais ocupam o viewport e preservam rolagem interna no mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  for (const route of [
    '/sobre', '/requisitos', '/processo', '/contato', '/login', '/minhas-candidaturas',
    '/lab/patrols', '/lab/members', '/lab/training', '/lab/discipline', '/lab/security',
    '/admin/integration',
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
