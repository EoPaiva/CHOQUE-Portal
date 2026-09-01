import { expect, test } from '@playwright/test'

test('contrato de integração apresenta cobertura e guardrail fail-closed', async ({ page }) => {
  const externalRequests: string[] = []
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (!['127.0.0.1', 'localhost'].includes(url.hostname)) externalRequests.push(request.url())
  })

  await page.goto('/admin/integration')
  await expect(page.getByRole('heading', { name: /Ponte segura para o site principal/i })).toBeVisible()
  await expect(page.getByText('FAIL-CLOSED')).toBeVisible()
  await expect(page.getByText('MOCK LOCAL', { exact: true })).toBeVisible()
  await expect(page.getByText(/rotas do backend/i)).toBeVisible()
  await expect(page.locator('.integration-table-wrap tbody tr')).toHaveCount(158)
  expect(externalRequests).toEqual([])
})

test('explorador filtra somente leituras e abre detalhe do contrato', async ({ page }) => {
  await page.goto('/admin/integration')
  await page.getByRole('button', { name: /Somente leituras/i }).click()
  await expect(page.getByRole('button', { name: /Somente leituras/i })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.integration-operation--write')).toHaveCount(0)
  await expect(page.locator('.integration-operation--destructive')).toHaveCount(0)
  await page.locator('.integration-table-wrap tbody tr').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByText(/Leitura elegível para staging/i)).toBeVisible()
  await page.getByRole('button', { name: 'Fechar detalhe do endpoint' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('explorador suporta teclado e registra revisão no recorte selecionado', async ({ page }) => {
  await page.goto('/admin/integration')
  const firstRow = page.locator('.integration-table-wrap tbody tr').first()
  await firstRow.focus()
  await firstRow.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Fechar detalhe do endpoint' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: /Marcar para revisão/i })).toBeFocused()
  await page.getByRole('button', { name: /Marcar para revisão/i }).click()
  await expect(page.getByRole('button', { name: /Revisão registrada/i })).toBeVisible()
  await page.getByRole('button', { name: 'Fechar detalhe do endpoint' }).click()
  await expect(firstRow).toContainText('Revisado')
  await expect(firstRow).toBeFocused()
})

test('adapter rejeita produção e fixa transporte somente leitura', async ({ page }) => {
  await page.goto('/admin/integration')
  const result = await page.evaluate(async () => {
    const runtime = await import('/src/adapters/runtimeConfig.ts')
    const adapter = await import('/src/adapters/readOnlyStagingAdapter.ts')
    const contracts = await import('/src/adapters/apiContract.ts')
    const readContract = contracts.apiContracts.find((candidate) => candidate.path === '/health')!
    const production = runtime.resolveRuntimeConfig({ VITE_PORTAL_DATA_MODE: 'staging', VITE_ENABLE_STAGING_READ: 'true', VITE_STAGING_API_URL: 'https://choquebgr.online' })
    let productionRejected = false
    try { await adapter.fetchStagingJson(readContract, { fetchImpl: async () => new Response('{}') }, { ...production, mode: 'staging', stagingReadEnabled: true, stagingApiUrl: 'https://choquebgr.online', stagingHost: 'choquebgr.online' }) } catch { productionRejected = true }
    const safe = runtime.resolveRuntimeConfig({ VITE_PORTAL_DATA_MODE: 'staging', VITE_ENABLE_STAGING_READ: 'true', VITE_STAGING_API_URL: 'https://staging.example.test' })
    let requestInit: RequestInit | null = null
    await adapter.fetchStagingJson(readContract, { fetchImpl: async (_input, init) => { requestInit = init ?? null; return new Response('{"ok":true}', { status: 200, headers: { 'content-type': 'application/json' } }) } }, safe)
    return { productionRejected, mode: safe.mode, redirect: requestInit?.redirect, credentials: requestInit?.credentials, method: requestInit?.method }
  })
  expect(result.productionRejected).toBe(true)
  expect(result.mode).toBe('staging')
  expect(result.redirect).toBe('error')
  expect(result.credentials).toBe('omit')
  expect(result.method).toBe('GET')
})
