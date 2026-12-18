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
  test('shows the ranking, sorts it and switches the period', async ({ page }) => {
    await page.goto('./')

    await expect(page.getByRole('heading', { level: 1, name: 'Toon Squad' })).toBeVisible()
    await expect(
      page.getByRole('table', { name: 'Ranking do grupo, 30 dias, ordenado por Vitórias' }),
    ).toBeVisible()

    await page
      .getByRole('group', { name: 'Ordenar ranking por' })
      .getByRole('button', { name: 'KDA' })
      .click()
    await expect(page.getByRole('table', { name: /ordenado por KDA$/ })).toBeVisible()

    await page
      .getByRole('group', { name: 'Período' })
      .getByRole('button', { name: '7 dias' })
      .click()
    await expect(page).toHaveURL(/periodo=7d/)

    await expectNoAccessibilityViolations(page)
  })

  test('navigates players → profile → match', async ({ page }) => {
    await page.goto('./')
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Jogadores' })
      .click()
    await expect(page.getByRole('heading', { level: 1, name: 'Jogadores' })).toBeVisible()
    await expectNoAccessibilityViolations(page)

    await page
      .getByRole('link', { name: /Kaizen/ })
      .first()
      .click()
    await expect(page.getByRole('heading', { level: 1, name: /Kaizen/ })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Resumo do jogador' })).toBeVisible()
    await expectNoAccessibilityViolations(page)

    await page
      .getByRole('link', { name: /Ver detalhes da partida/ })
      .first()
      .click()
    await expect(page.getByRole('region', { name: /^Time Azul,/ })).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })

  test('filters by queue and keeps the queue in links', async ({ page }) => {
    await page.goto('./')
    await page
      .getByRole('group', { name: 'Fila' })
      .getByRole('button', { name: 'Solo/Duo' })
      .click()
    await expect(page).toHaveURL(/fila=solo/)
    await expect(page.getByText('Grupo · Ranqueada Solo/Duo')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ver todas as formações' })).toHaveAttribute(
      'href',
      /fila=solo/,
    )
    await expectNoAccessibilityViolations(page)
  })

  test('shows augments only for matches that have them', async ({ page }) => {
    await page.goto('./matches/BR1_3051811212')
    await expect(page.getByRole('heading', { level: 1, name: 'ARAM Desordem' })).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Aumentos' }).first()).toBeVisible()

    await page.goto('./matches/BR1_3051811204')
    await expect(page.getByRole('heading', { level: 1, name: 'Ranqueada Solo/Duo' })).toBeVisible()
    await expect(page.getByText(/Summoner’s Rift/)).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'Aumentos' })).toHaveCount(0)
  })

  test('formations and champions page is accessible', async ({ page }) => {
    await page.goto('./formations')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Formações e Campeões' }),
    ).toBeVisible()
    await expect(page.getByRole('region', { name: 'Matriz de duplas' })).toBeVisible()

    await page.getByRole('searchbox', { name: 'Buscar campeão' }).fill('ahri')
    await expect(page.getByRole('row', { name: /Ahri/ })).toBeVisible()
    await expectNoAccessibilityViolations(page)
  })

  test('deep links work and unknown routes show 404', async ({ page }) => {
    await page.goto('./players/Lumi-BR1?periodo=temporada')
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
