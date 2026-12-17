import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import type { Page } from '@playwright/test'

// WCAG 2.2 AA rule set (guide §5).
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoAccessibilityViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  const summary = results.violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes
        .slice(0, 3)
        .map((node) => `${node.target.join(' ')} ${node.failureSummary ?? ''}`)
        .join(' | ')}`,
  )
  expect(summary).toEqual([])
}

test.describe('group dashboard', () => {
  test('shows the ranking and filters by queue', async ({ page }) => {
    await page.goto('./')

    await expect(page.getByRole('heading', { level: 1, name: 'Toon Squad' })).toBeVisible()
    const ranking = page.getByRole('table', { name: 'Ranking do grupo ordenado por elo' })
    await expect(ranking.getByRole('row')).toHaveCount(7)

    await page.getByRole('group', { name: 'Fila' }).getByRole('button', { name: 'ARAM' }).click()
    await expect(page.getByRole('button', { name: 'ARAM' })).toHaveAttribute('aria-pressed', 'true')

    await expectNoAccessibilityViolations(page)
  })

  test('navigates home → player → match', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('link', { name: 'Kaizen', exact: true }).first().click()

    await expect(page.getByRole('heading', { level: 1, name: /Kaizen/ })).toBeVisible()
    await expect(page.getByText('Ranqueada Solo/Duo').first()).toBeVisible()
    await expectNoAccessibilityViolations(page)

    await page
      .getByRole('link', { name: /Ver detalhes da partida/ })
      .first()
      .click()
    await expect(page.getByRole('region', { name: /^Time Azul,/ })).toBeVisible()
    await expect(page.getByText('Amigo').first()).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })

  test('champions and duos page is accessible', async ({ page }) => {
    await page.goto('./champions')

    await expect(page.getByRole('heading', { level: 1, name: 'Campeões e Duplas' })).toBeVisible()
    await page.getByRole('searchbox', { name: 'Buscar campeão' }).fill('ahri')
    await expect(page.getByRole('row', { name: /Ahri/ })).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })

  test('deep links work and unknown routes show 404', async ({ page }) => {
    await page.goto('./players/Lumi-BR1')
    await expect(page.getByRole('heading', { level: 1, name: /Lumi/ })).toBeVisible()

    await page.goto('./players/Ninguem-BR1')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeVisible()
  })

  test('ships the Riot legal notice', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByText(/isn't endorsed by Riot Games/)).toBeVisible()
  })
})
