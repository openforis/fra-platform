import { Page } from '@playwright/test'
import { enTranslation } from 'i18n/resources/en'

import { ApiEndPoint } from 'meta/api/endpoint'

import { DOMUtils } from 'test/e2e/utils/dom'

import { tableContainer } from './tableContainer'

export const clearTable = async (page: Page, tableName: string): Promise<void> => {
  const cleared = DOMUtils.waitForResponse(page, ApiEndPoint.CycleData.Table.tableClear(), 'POST')
  await tableContainer(page, tableName).getByRole('button', { name: enTranslation.common.clearTable }).click()
  await page.getByRole('dialog').getByRole('button', { name: enTranslation.common.clearTable }).click()
  await cleared
}
