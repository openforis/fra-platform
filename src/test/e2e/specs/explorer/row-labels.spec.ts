import { SectionNames } from 'meta/assessment/section'
import { DataTestId } from 'meta/dataTestId/id'

import { nwfpValues, x05Nwfp } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryName = 'Atlantis 05'

// NWFP variables count:
// #1 rank...#10 rank, all other plant products, all other animal products
const variableCount = 12

test.describe('Explorer: row labels', () => {
  test.use({ tableSeeds: [{ ...x05Nwfp, values: nwfpValues }] })

  test('the country name is repeated on every row, not merged', async ({ page }) => {
    await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
    await ExplorerUtils.selectFilters(page, countryName)

    const grid = ExplorerUtils.grid(page)
    await expect(grid.getByTestId(DataTestId.explorerPrimaryYHeader).filter({ hasText: countryName })).toHaveCount(
      variableCount
    )
    await expect(grid.locator('.secondary-y-header')).toHaveCount(variableCount)
  })
})
