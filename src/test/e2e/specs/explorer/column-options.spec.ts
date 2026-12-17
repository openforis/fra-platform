import { expect, test } from '@playwright/test'

import { CycleNames } from 'meta/assessment/cycle/names'

import { ExplorerUtils } from 'test/e2e/utils/explorer'

test.describe('Explorer: column options', () => {
  test('3b Forest area within protected areas (2025): only the reporting years can be selected', async ({ page }) => {
    await page.goto(ExplorerUtils.path('forestAreaWithinProtectedAreas', CycleNames._2025))
    await ExplorerUtils.openColumns(page)

    await expect(page.getByRole('option')).toHaveText(['Select all', '1990', '2000', '2010', '2015', '2020', '2025'])
  })
})
