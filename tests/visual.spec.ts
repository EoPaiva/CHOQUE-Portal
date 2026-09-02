import { test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('captura renders de referência para comparação manual', async ({ page }) => {
  mkdirSync('screenshots/renders', { recursive: true })
  for (const route of [
    '/landing', '/sobre', '/requisitos', '/processo', '/contato', '/login',
    '/recrutamento', '/avaliacao', '/recrutamento/enviado', '/admin/analytics', '/admin/system-map',
    '/lab/patrols', '/lab/shifts', '/lab/members', '/lab/training', '/lab/discipline',
    '/lab/financial', '/lab/changes-audit', '/lab/security', '/lab/recruitment-form',
  ]) {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(route)
    await page.locator('.route-loading').waitFor({ state: 'detached', timeout: 10_000 })
    await page.waitForLoadState('networkidle')
    await page.addStyleTag({ content: '* { animation: none !important; transition: none !important; }' })
    await page.evaluate(async () => { await document.fonts?.ready; await Promise.all([...document.images].map((image) => image.complete ? Promise.resolve() : new Promise<void>((resolve) => { image.addEventListener('load', () => resolve(), { once: true }); image.addEventListener('error', () => resolve(), { once: true }) }))) })
    await page.screenshot({ path: `screenshots/renders/${route.slice(1).replaceAll('/', '-') || 'home'}.png`, fullPage: true })
  }
})
