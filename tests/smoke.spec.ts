import { expect, test } from '@playwright/test'

test('mapa funcional abre e filtra capacidades', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Mapa do produto/i })).toBeVisible()
  await page.getByRole('button', { name: 'Sistema' }).click()
  await expect(page.getByRole('heading', { name: /Mapa do produto/i })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Configurações operacionais', exact: true }).first()).toBeVisible()
})

test('telas de referência mantêm ações mockadas', async ({ page }) => {
  await page.goto('/recrutamento/avaliacao')
  await expect(page.getByRole('heading', { name: /Durante uma abordagem policial/i })).toBeVisible()
  await page.getByRole('button', { name: 'Próxima' }).click()
  await expect(page.getByRole('status')).toContainText(/confirmada no mock/i)
})
