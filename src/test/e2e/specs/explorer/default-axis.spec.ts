import { type CountryIso } from 'meta/area/countryIso'
import { type Cycle } from 'meta/assessment/cycle'
import { CycleNames } from 'meta/assessment/cycle/names'
import { SectionNames } from 'meta/assessment/section'
import { TableNames } from 'meta/assessment/table'
import { Years } from 'meta/assessment/years'

import { buildSeedValues, type TableLocation, type TableSeedValue } from 'test/e2e/api/table'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryIso: CountryIso = 'X03'
const countryName = 'Atlantis 03'

const nwfpLocation: TableLocation = {
  countryIso,
  sectionName: SectionNames.nonWoodForestProductsRemovals,
  tableName: TableNames.nonWoodForestProductsRemovals,
}

const nwfpValues: Array<TableSeedValue> = [
  { colName: 'key_species', value: 'Chanterelle', variableName: 'product_1' },
  { colName: 'product_name', value: 'Mushrooms', variableName: 'product_1' },
  { colName: 'quantity', value: '250', variableName: 'product_1' },
]

const extentOfForestLocation: TableLocation = {
  countryIso,
  sectionName: SectionNames.extentOfForest,
  tableName: TableNames.extentOfForest,
}

const extentOfForestValues = buildSeedValues(Years.fraYears({ name: CycleNames._2025 } as Cycle), {
  forestArea: '500',
})

test.describe('Explorer: default axis selection', () => {
  test.describe('NWFP (long format default)', () => {
    test.use({ tableSeeds: [{ ...nwfpLocation, values: nwfpValues }] })

    test.beforeEach(async ({ page }) => {
      await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
      await ExplorerUtils.selectFilters(page, countryName)
    })

    test('opens in long format: y = country, variable; x = column', async ({ page }) => {
      const grid = ExplorerUtils.grid(page)

      await expect(grid.locator('.primary-x-header', { hasText: 'Key species' })).toBeVisible()
      await expect(grid.locator('.secondary-x-header')).toHaveCount(0)
      await expect(grid.locator('.secondary-y-header', { hasText: '#1 rank' })).toBeVisible()

      await ExplorerUtils.openOptions(page)
      await expect(ExplorerUtils.axisButton(page, { axis: 'Y', label: 'Country' })).toBeDisabled()
      await expect(ExplorerUtils.axisButton(page, { axis: 'Y', label: 'FRA Variable' })).toBeDisabled()
      await expect(ExplorerUtils.axisButton(page, { axis: 'X', label: 'Column' })).toBeDisabled()
    })

    test('an applied axis selection overrides the default', async ({ page }) => {
      await ExplorerUtils.openOptions(page)
      await ExplorerUtils.axisButton(page, { axis: 'X', label: 'FRA Variable' }).click()
      await page.getByRole('button', { name: 'Apply' }).click()

      // x = column, variable
      const grid = ExplorerUtils.grid(page)
      await expect(grid.locator('.primary-x-header', { hasText: 'Key species' })).toBeVisible()
      await expect(grid.locator('.secondary-x-header', { hasText: '#1 rank' }).first()).toBeVisible()
      await expect(grid.locator('.secondary-y-header')).toHaveCount(0)
    })
  })

  test.describe('Extent of forest', () => {
    test.use({ tableSeeds: [{ ...extentOfForestLocation, values: extentOfForestValues }] })

    test('keeps the default: y = country; x = variable, column', async ({ page }) => {
      await page.goto(ExplorerUtils.path(SectionNames.extentOfForest))
      await ExplorerUtils.selectFilters(page, countryName)

      const grid = ExplorerUtils.grid(page)
      await expect(grid.locator('.secondary-x-header', { hasText: '2020' }).first()).toBeVisible()
      await expect(grid.locator('.secondary-y-header')).toHaveCount(0)
    })
  })
})
