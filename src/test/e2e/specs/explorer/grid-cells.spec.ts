import { otherLandWithTreeCoverValues, x08OtherLandWithTreeCover } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryName = 'Atlantis 08'

test.describe('Explorer: grid cells', () => {
  test.use({ tableSeeds: [{ ...x08OtherLandWithTreeCover, values: otherLandWithTreeCoverValues }] })

  test.beforeEach(async ({ page }) => {
    await page.goto(ExplorerUtils.path(x08OtherLandWithTreeCover.sectionName))
    await ExplorerUtils.selectFilters(page, countryName)
  })

  test('every column has its variable header', async ({ page }) => {
    const grid = ExplorerUtils.grid(page)
    const variableHeaders = grid.locator('.primary-x-header:not(.corner-cell)')
    const columnHeaders = grid.locator('.secondary-x-header:not(.corner-cell)')
    await expect(columnHeaders.first()).toBeVisible()

    // Header counts match between primary and secondary
    await expect(variableHeaders).toHaveCount(await columnHeaders.count())
  })
})
