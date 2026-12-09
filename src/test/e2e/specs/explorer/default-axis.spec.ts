import { SectionNames } from 'meta/assessment/section'

import { nwfpValues, otherLandWithTreeCoverValues, x04Nwfp, x04OtherLandWithTreeCover } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryName = 'Atlantis 04'

test.describe('Explorer: default axis selection', () => {
  test.describe('NWFP (long format default)', () => {
    test.use({ tableSeeds: [{ ...x04Nwfp, values: nwfpValues }] })

    test.beforeEach(async ({ page }) => {
      await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
      await ExplorerUtils.selectFilters(page, countryName)
    })

    test('opens in long format: y = country, variable; x = column', async ({ page }) => {
      const grid = ExplorerUtils.grid(page)

      await expect(grid.locator('.primary-x-header', { hasText: 'Key species' })).toBeVisible()
      await expect(grid.locator('.secondary-x-header')).toHaveCount(0)
      await expect(grid.locator('.secondary-y-header', { hasText: '#1 rank' })).toBeVisible()
      await expect(grid.getByText('Mushrooms')).toBeVisible()

      await ExplorerUtils.openOptions(page)
      await expect(ExplorerUtils.axisButton(page, { axis: 'Y', label: 'Country' })).toBeDisabled()
      await expect(ExplorerUtils.axisButton(page, { axis: 'Y', label: 'FRA Variable' })).toBeDisabled()
      await expect(ExplorerUtils.axisButton(page, { axis: 'X', label: 'Column' })).toBeDisabled()
    })

    test('an applied axis selection overrides the default', async ({ page }) => {
      await ExplorerUtils.openOptions(page)
      await ExplorerUtils.axisButton(page, { axis: 'X', label: 'FRA Variable' }).click()
      await page.getByRole('button', { name: 'Apply' }).click()

      // x = variable, column (static axis order)
      const grid = ExplorerUtils.grid(page)
      await expect(grid.locator('.primary-x-header', { hasText: '#1 rank' }).first()).toBeVisible()
      await expect(grid.locator('.secondary-x-header', { hasText: 'Key species' }).first()).toBeVisible()
      await expect(grid.locator('.secondary-y-header')).toHaveCount(0)
    })
  })

  test.describe('Other land with tree cover', () => {
    test.use({ tableSeeds: [{ ...x04OtherLandWithTreeCover, values: otherLandWithTreeCoverValues }] })

    test('keeps the default: y = country; x = variable, column', async ({ page }) => {
      await page.goto(ExplorerUtils.path(x04OtherLandWithTreeCover.sectionName))
      await ExplorerUtils.selectFilters(page, countryName)

      const grid = ExplorerUtils.grid(page)
      await expect(grid.locator('.secondary-x-header', { hasText: '2020' }).first()).toBeVisible()
      await expect(grid.locator('.secondary-y-header')).toHaveCount(0)
    })
  })
})
