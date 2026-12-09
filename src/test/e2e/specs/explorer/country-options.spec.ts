import { type Page } from '@playwright/test'

import { SectionNames } from 'meta/assessment/section'
import { DataTestId } from 'meta/dataTestId/id'

import { nwfpValues, x07Nwfp } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryIso = 'X07'
const countryName = 'Atlantis 07'

// NWFP: 12 variables
const variableCount = 12

const _showIso3 = async (page: Page): Promise<void> => {
  await ExplorerUtils.openOptions(page)
  await page.getByRole('button', { name: 'Show ISO 3 code' }).click()
  await page.getByRole('button', { name: 'Apply' }).click()
}

test.describe('Explorer: country options on the Y axis', () => {
  test.use({ tableSeeds: [{ ...x07Nwfp, values: nwfpValues }] })

  test.beforeEach(async ({ page }) => {
    await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
    await ExplorerUtils.selectFilters(page, countryName)
  })

  test('y = country, variable: the ISO3 column comes right after the country, on every row', async ({ page }) => {
    await _showIso3(page)

    const grid = ExplorerUtils.grid(page)
    await expect(grid.getByTestId(DataTestId.explorerYTitleHeader)).toHaveText([
      'Countries / Areas',
      'ISO3 Code',
      'FRA Variable',
    ])
    const countryOptions = grid.getByTestId(DataTestId.explorerCountryOption)
    await expect(countryOptions).toHaveCount(variableCount)
    await expect(countryOptions.first()).toHaveText(countryIso)
  })
})
