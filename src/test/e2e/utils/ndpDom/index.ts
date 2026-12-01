import { expect, Locator, Page } from '@playwright/test'
import { enTranslation } from 'i18n/resources/en'

import { ApiEndPoint } from 'meta/api/endpoint'
import { DataTestId } from 'meta/dataTestId/id'

import { DescriptionUtils } from '../description'
import { DOMUtils } from '../dom'
import { NdpPathProps, SectionUtils } from '../section'

const nationalDataPointApi = '/api/cycle-data/national-data-points/national-data-point'

const _nationalClassesGrid = (page: Page): Locator =>
  page.locator('.data-grid', { has: page.getByText('Definition', { exact: true }) })

const _nationalClassesSection = (page: Page): Locator =>
  page.locator('.odp__section', { has: _nationalClassesGrid(page) })

const getNationalClassNameInputs = (page: Page): Locator =>
  _nationalClassesGrid(page).locator('.data-cell.firstCol input.input-text')

const _commentsBlock = (page: Page): Locator => page.locator('.data-grid.odp__section.description')

const _commentsEditor = (page: Page): Locator => _commentsBlock(page).locator('.jodit-wysiwyg')

const openYearSelection = async (page: Page): Promise<void> => {
  await page.locator('.odp__year-selection .select__wrapper').click()
}

const fillYear = async (page: Page, year: string): Promise<void> => {
  // New odp year defaults to -1 before selecting a year.
  // When selecting a year, the ODP gets created via POST request
  // Wait for that response so the editor becomes editable
  const created = DOMUtils.waitForResponse(page, nationalDataPointApi, 'POST')
  await openYearSelection(page)
  await page.getByRole('option', { name: year }).click()
  await created
}

// Changing the year of an existing point sends a debounced PUT and replaces the url in place
const changeYear = async (page: Page, year: string): Promise<void> => {
  const updated = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/year`, 'PUT')
  await openYearSelection(page)
  await page.getByRole('option', { name: year }).click()
  await updated
}

const fillDataSourcesV1Reference = async (page: Page, html: string): Promise<void> => {
  const editor = page.locator('.editor-wysiwyg-links .jodit-wysiwyg[contenteditable="true"]').first()

  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/data-sources`, 'PUT')
  await DescriptionUtils.pasteIntoEditorWysiwygLinksOnly(page, editor, html)
  await saved
}

const getDataSourcesV1ReferenceValidationError = (page: Page): Locator =>
  page.locator('.editorWYSIWYG.editor-wysiwyg-links.validation-error')

const fillDataSourcesV1MethodsUsed = async (page: Page, methodLabel: string): Promise<void> => {
  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/data-sources`, 'PUT')
  await page.getByTestId(DataTestId.ndpDataSourcesV1MethodsUsed).locator('.select__wrapper').click()
  await page.getByRole('option', { name: methodLabel }).click()
  await saved
}

const fillDataSourcesV1AdditionalComments = async (page: Page, text: string): Promise<void> => {
  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/data-sources`, 'PUT')
  await page.getByTestId(DataTestId.ndpDataSourcesV1AdditionalComments).locator('textarea').fill(text)
  await saved
}

// Comments of the active ODP tab (1a extentOfForest / 1b forestCharacteristics)
const fillComments = async (page: Page, html: string): Promise<void> => {
  const commentsBlock = _commentsBlock(page)
  await commentsBlock.getByRole('button', { name: 'Edit', exact: true }).click()

  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/description`, 'PUT')
  await DescriptionUtils.pasteIntoEditorWysiwyg(page, _commentsEditor(page), html)
  await commentsBlock.getByRole('button', { name: 'Done', exact: true }).click()
  await saved
}

const getCommentsValidationError = (page: Page): Locator =>
  _commentsBlock(page).locator('.editorWYSIWYG.validation-error')

const createNewNationalClassification = async (page: Page, name: string): Promise<void> => {
  const inputs = getNationalClassNameInputs(page)
  const inputCount = await inputs.count()

  await _nationalClassesSection(page).getByRole('button', { name: 'Add', exact: true }).click()
  await expect(inputs).toHaveCount(inputCount + 1)

  const input = inputs.nth(inputCount)

  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/national-classes`, 'PUT')
  await input.fill(name)
  await saved

  await expect(input).toHaveValue(name)
}

const editNationalClassification = async (page: Page, name: string, index = 0): Promise<void> => {
  const input = getNationalClassNameInputs(page).nth(index)
  await input.waitFor()

  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/national-classes`, 'PUT')
  await input.fill(name)
  await saved

  await expect(input).toHaveValue(name)
}

const deleteNationalClass = async (page: Page, index: number): Promise<void> => {
  const inputs = getNationalClassNameInputs(page)
  const inputCount = await inputs.count()

  const deleted = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/national-class`, 'DELETE')
  await _nationalClassesGrid(page).locator('button:has(svg.icon_trash-simple)').nth(index).click()
  await deleted

  await expect(inputs).toHaveCount(inputCount - 1)
}

const getNationalClassReviewButton = (page: Page, index = 0): Locator =>
  _nationalClassesGrid(page).locator('button.review-indicator').nth(index)

const _fillOriginalData = async (page: Page, input: Locator, value: string): Promise<void> => {
  await input.fill('')

  const saved = DOMUtils.waitForResponse(page, `${nationalDataPointApi}/original-data`, 'PUT')
  await input.fill(value)
  await input.press('Tab')
  await saved
}

const _tableRow = (page: Page, className: string): Locator =>
  page.locator('tr', { has: page.locator('.fra-table__category-cell', { hasText: className }) })

const _main1bRow = (page: Page, className: string): Locator =>
  page.locator('.fra-table:not(.odp__sub-table) tr', {
    has: page.locator('.fra-table__category-cell', { hasText: className }),
  })

// 1a area
const getNationalClassAreaCell = (page: Page, className: string): Locator =>
  _tableRow(page, className).locator('td.fra-table__cell.fra-table__divider')

const fillNationalClassArea = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(page, getNationalClassAreaCell(page, className).locator('input'), value)

// 1a forest%
const fillNationalClassForestPercent = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(
    page,
    _tableRow(page, className).locator('td.fra-table__cell:not(.fra-table__divider) input').nth(0),
    value
  )

// 1a owl%
const fillNationalClassOWLPercent = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(
    page,
    _tableRow(page, className).locator('td.fra-table__cell:not(.fra-table__divider) input').nth(1),
    value
  )

// 1b natural forest%
const fillNationalClassNaturalForestPercent = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(page, _main1bRow(page, className).locator('td.fra-table__cell input').nth(0), value)

// 1b plantation forest%
const fillNationalClassPlantationForestPercent = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(page, _main1bRow(page, className).locator('td.fra-table__cell input').nth(1), value)

// 1b other planted%
const fillNationalClassOtherPlantedForestPercent = async (
  page: Page,
  className: string,
  value: string
): Promise<void> =>
  _fillOriginalData(page, _main1bRow(page, className).locator('td.fra-table__cell input').nth(2), value)

// 1b sub-tables - rendered conditionally
const getNaturallyRegeneratingTable = (page: Page): Locator =>
  page.getByTestId(DataTestId.ndpSubTableNaturallyRegenerating)

const getPlantationTable = (page: Page): Locator => page.getByTestId(DataTestId.ndpSubTablePlantation)

const _subTableRow = (page: Page, table: Locator, className: string): Locator =>
  table.locator('tr', { has: page.locator('.fra-table__category-cell', { hasText: className }) })

// 1b naturally regenerating sub-table: primary forest%
const fillNationalClassPrimaryForestPercent = async (page: Page, className: string, value: string): Promise<void> =>
  _fillOriginalData(
    page,
    _subTableRow(page, getNaturallyRegeneratingTable(page), className).locator('td.fra-table__cell input'),
    value
  )

// 1b plantation sub-table: introduced%
const fillNationalClassPlantationIntroducedPercent = async (
  page: Page,
  className: string,
  value: string
): Promise<void> =>
  _fillOriginalData(
    page,
    _subTableRow(page, getPlantationTable(page), className).locator('td.fra-table__cell input'),
    value
  )

const deleteNationalDataPoint = async (page: Page): Promise<void> => {
  const deleted = DOMUtils.waitForResponse(page, ApiEndPoint.CycleData.NationalDataPoint.one(), 'DELETE')
  await page.getByRole('button', { name: enTranslation.common.delete }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: enTranslation.common.delete }).click()
  await deleted
}

const doneEditing = async (page: Page): Promise<void> => {
  await page.getByRole('link', { name: 'Done editing' }).first().click()
}

// Error indicator on the 1a / 1b tab, which only reflects the open national data point
const getSectionTabErrorIndicator = (page: Page, anchor: '1a' | '1b'): Locator =>
  page.locator('.odp__tab-item', { hasText: anchor }).locator('.validation-error-indicator')

const switchSection = async (page: Page, props: NdpPathProps): Promise<void> => {
  const path = SectionUtils.ndpPath(props)

  const tab = page.locator(`.odp__tab-item[href="${path}"]`)
  await tab.click()
  await page.waitForURL(path)
  await expect(tab).toHaveClass(/active/)
}

// Copy national classes from another year via the "Prefill with" select
const prefillFromYear = async (page: Page, year: string): Promise<void> => {
  await page.locator('.odp__previous-year-selection .select__wrapper').click()
  await page.getByRole('option', { name: year }).click()

  const saved = DOMUtils.waitForResponse(page, ApiEndPoint.CycleData.NationalDataPoint.copyNationalClasses(), 'PUT')
  await page.getByRole('button', { name: enTranslation.nationalDataPoint.prefill, exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: enTranslation.nationalDataPoint.prefill }).click()
  await saved
}

// Toggle ndp usage in section 1b
const clickToggleNDPUsage = async (page: Page): Promise<void> => {
  const saved = DOMUtils.waitForResponse(page, ApiEndPoint.Area.countryProp(), 'PATCH')
  await page.getByRole('button', { name: /Don.t use national data points|Use national data points/i }).click()
  await saved
}

export const NDPDomUtils = {
  changeYear,
  createNewNationalClassification,
  deleteNationalClass,
  deleteNationalDataPoint,
  doneEditing,
  editNationalClassification,
  fillComments,
  fillDataSourcesV1AdditionalComments,
  fillDataSourcesV1MethodsUsed,
  fillDataSourcesV1Reference,
  fillNationalClassArea,
  fillNationalClassForestPercent,
  fillNationalClassNaturalForestPercent,
  fillNationalClassOtherPlantedForestPercent,
  fillNationalClassOWLPercent,
  fillNationalClassPlantationForestPercent,
  fillNationalClassPlantationIntroducedPercent,
  fillNationalClassPrimaryForestPercent,
  fillYear,
  getCommentsValidationError,
  getDataSourcesV1ReferenceValidationError,
  getNationalClassAreaCell,
  getNationalClassNameInputs,
  getNationalClassReviewButton,
  clickToggleNDPUsage,
  getNaturallyRegeneratingTable,
  getPlantationTable,
  getSectionTabErrorIndicator,
  openYearSelection,
  prefillFromYear,
  switchSection,
}
