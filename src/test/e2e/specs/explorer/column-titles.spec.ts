import { SectionNames } from 'meta/assessment/section'
import { DataTestId } from 'meta/dataTestId/id'

import { nwfpValues, otherLandWithTreeCoverValues, x06Nwfp, x06OtherLandWithTreeCover } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryName = 'Atlantis 06'

test.describe('Explorer: column titles', () => {
  test.describe('NWFP (one X header row)', () => {
    test.use({ tableSeeds: [{ ...x06Nwfp, values: nwfpValues }] })

    test('every Y column has a title', async ({ page }) => {
      await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
      await ExplorerUtils.selectFilters(page, countryName)

      const grid = ExplorerUtils.grid(page)
      await expect(grid.getByTestId(DataTestId.explorerYTitleHeader)).toHaveText(['Countries / Areas', 'FRA Variable'])
    })
  })

  test.describe('Other land with tree cover (two X header rows)', () => {
    test.use({ tableSeeds: [{ ...x06OtherLandWithTreeCover, values: otherLandWithTreeCoverValues }] })

    test('the Y column has a title', async ({ page }) => {
      await page.goto(ExplorerUtils.path(x06OtherLandWithTreeCover.sectionName))
      await ExplorerUtils.selectFilters(page, countryName)

      const grid = ExplorerUtils.grid(page)
      await expect(grid.getByTestId(DataTestId.explorerYTitleHeader)).toHaveText(['Countries / Areas'])
    })
  })
})
