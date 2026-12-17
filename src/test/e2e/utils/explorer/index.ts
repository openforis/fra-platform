import { readFile } from 'node:fs/promises'
import { expect, type Locator, type Page } from '@playwright/test'

import { Global } from 'meta/area/global'
import { AssessmentNames } from 'meta/assessment/assessment'
import { CycleNames } from 'meta/assessment/cycle/names'
import { type SectionName } from 'meta/assessment/section'

import { Timeouts } from 'test/e2e/config/timeouts'

// e.g. /assessments/fra/latest/WO/sections/nonWoodForestProductsRemovals
const path = (sectionName: SectionName, cycleName: CycleNames = CycleNames.latest): string =>
  `/assessments/${AssessmentNames.fra}/${cycleName}/${Global.WO}/sections/${sectionName}`

const _openMenu = async (page: Page, select: Locator): Promise<void> => {
  const input = select.locator('input')
  // The variable and column selects are disabled until the metadata is loaded
  await expect(input).toBeEnabled({ timeout: Timeouts.medium })
  await input.focus()
  await page.keyboard.press('ArrowDown')
}

// With a typed search, the first Escape only clears the input and the menu stays open
const _closeMenu = async (page: Page): Promise<void> => {
  await expect(async () => {
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toBeHidden({ timeout: 1_000 })
  }).toPass()
}

// measures first, then dimensions
const _multiSelects = (page: Page): Locator => page.locator('.explorer-filters__multiselect')

const _selectAll = async (page: Page, multiSelect: Locator): Promise<void> => {
  await _openMenu(page, multiSelect)
  await page.getByRole('option', { name: 'Select all', exact: true }).click()
  await _closeMenu(page)
}

// Picks one country and every variable and column
// Note: Explorer data grid renders after selections
const selectFilters = async (page: Page, countryName: string): Promise<void> => {
  await _openMenu(page, page.locator('.country-multiselect__container'))
  await page.keyboard.type(countryName)
  await page.getByRole('option', { name: countryName, exact: true }).click()
  await _closeMenu(page)

  const multiSelects = _multiSelects(page)
  await _selectAll(page, multiSelects.nth(0))
  await _selectAll(page, multiSelects.nth(1))
}

const openColumns = async (page: Page): Promise<void> => {
  await _openMenu(page, _multiSelects(page).nth(1))
}

const grid = (page: Page): Locator => page.locator('.explorer-result-grid')

const openOptions = async (page: Page): Promise<void> => {
  await page.locator('.options-container > button').click()
}

// The selected axis button is the disabled one
const axisButton = (page: Page, props: { axis: 'X' | 'Y'; label: string }): Locator => {
  const { axis, label } = props
  return page
    .locator(`.axis-selection span:text-is("${label}:") + .axis-selection-buttons`)
    .getByRole('button', { name: axis, exact: true })
}

const downloadCsv = async (page: Page): Promise<string> => {
  const downloadPromise = page.waitForEvent('download')
  await page.locator('.btn-csv-download').click()
  const download = await downloadPromise
  return readFile(await download.path(), 'utf8')
}

export const ExplorerUtils = {
  axisButton,
  downloadCsv,
  grid,
  openColumns,
  openOptions,
  path,
  selectFilters,
}
