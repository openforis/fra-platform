import { type Page } from '@playwright/test'

import { SectionNames } from 'meta/assessment/section'

import { nwfpValues, otherLandWithTreeCoverValues, x09Nwfp, x09OtherLandWithTreeCover } from 'test/e2e/data/explorer'
import { expect, test } from 'test/e2e/fixtures/table'
import { ExplorerUtils } from 'test/e2e/utils/explorer'

const countryName = 'Atlantis 09'

const _removeWhitespace = (text: string): string => text.replace(/\s/g, '')

// Displaying the values in the grid can be slow
// Retry (with toPass) until the values are shown
const _expectCsvMatchesGrid = async (page: Page): Promise<void> => {
  await expect(async () => {
    const gridTexts = await ExplorerUtils.grid(page).locator(':scope > *').allInnerTexts()
    // Keep just the text
    const csvTexts = Array.from((await ExplorerUtils.downloadCsv(page)).matchAll(/"([^"]*)"/g), ([, text]) => text)
    // The CSV fills the last (copyright) row with empty cells
    expect(csvTexts.slice(0, gridTexts.length).map(_removeWhitespace)).toEqual(gridTexts.map(_removeWhitespace))
  }).toPass()
}

// Expect visualisation to match csv 1:1
test.describe('Explorer: WYSIWYG', () => {
  test.use({
    tableSeeds: [
      [
        { ...x09Nwfp, values: nwfpValues },
        { ...x09OtherLandWithTreeCover, values: otherLandWithTreeCoverValues },
      ],
      { scope: 'test' },
    ],
  })

  test('two X header rows: the CSV has the same rows and cells as the grid', async ({ page }) => {
    await page.goto(ExplorerUtils.path(x09OtherLandWithTreeCover.sectionName))
    await ExplorerUtils.selectFilters(page, countryName)
    // Wait for the grid to render before reading it
    await expect(ExplorerUtils.grid(page).locator('.secondary-x-header').first()).toBeVisible()

    await _expectCsvMatchesGrid(page)
  })

  test('two Y columns: the CSV has the same rows and cells as the grid', async ({ page }) => {
    await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
    await ExplorerUtils.selectFilters(page, countryName)
    // Wait for the grid to render before reading it
    await expect(ExplorerUtils.grid(page).locator('.secondary-y-header').first()).toBeVisible()

    await _expectCsvMatchesGrid(page)
  })

  test('country codes on X: the CSV has the same rows and cells as the grid', async ({ page }) => {
    await page.goto(ExplorerUtils.path(SectionNames.nonWoodForestProductsRemovals))
    await ExplorerUtils.selectFilters(page, countryName)

    await ExplorerUtils.openOptions(page)
    await page.getByRole('button', { name: 'Show ISO 3 code' }).click()
    await ExplorerUtils.axisButton(page, { axis: 'X', label: 'Country' }).click()
    await page.getByRole('button', { name: 'Apply' }).click()
    // Wait for the grid to render before reading it
    await expect(ExplorerUtils.grid(page).getByText('X09').first()).toBeVisible()

    await _expectCsvMatchesGrid(page)
  })
})
