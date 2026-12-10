import { mergeTests } from '@playwright/test'
import { enTranslation } from 'i18n/resources/en'

import { CountryStatus } from 'meta/area/countryStatus'
import { AssessmentNames } from 'meta/assessment/assessment'
import { CycleNames } from 'meta/assessment/cycle/names'
import { SectionNames } from 'meta/assessment/section'
import { Routes } from 'meta/routes/routes'
import { RoleName } from 'meta/user/role/name'

import { Timeouts } from 'test/e2e/config/timeouts'
import { test as countryTest } from 'test/e2e/fixtures/country'
import { expect, test as userTest } from 'test/e2e/fixtures/user'
import { CountryStatusUtils } from 'test/e2e/utils/countryStatus'
import { MailUtil } from 'test/e2e/utils/Mail'
import { SectionUtils } from 'test/e2e/utils/section'

const test = mergeTests(countryTest, userTest)

const countryIso = 'ARG'
const assessmentName = AssessmentNames.fra
const cycleName = CycleNames._2025

const adminUsersPath = Routes.AdminCollaborators.generatePath({ assessmentName, cycleName })
const sectionPath = SectionUtils.path({ countryIso, sectionName: SectionNames.extentOfForest })
const reviewMessage = `Sent to review ${Date.now()}`

test.describe('Country status: notify active users only', () => {
  test.use({
    countrySeed: { countryIso, cycleName, status: CountryStatus.editing },
    userSeed: { assessmentName, countryIso, cycleName, role: RoleName.REVIEWER },
  })

  test('Admin disables a reviewer, sends to review and only the active reviewer gets the status email', async ({
    authenticatedPage,
    country,
    otherUser,
    user,
  }) => {
    const page = authenticatedPage
    expect(country.props.status).toBe(CountryStatus.editing)

    await test.step('Admin disables the other reviewer', async () => {
      await page.goto(adminUsersPath)
      await page.getByPlaceholder(enTranslation.common.name, { exact: true }).fill(otherUser.fullName)

      const userPagePromise = page.context().waitForEvent('page')
      await page.locator('.admin-user-management__user-link', { hasText: otherUser.fullName }).click()
      const userPage = await userPagePromise

      const disabledLabel = userPage.locator('.form-cell-label').filter({
        has: userPage.getByText(enTranslation.editUser.disabled, { exact: true }),
      })
      await disabledLabel.locator('xpath=following-sibling::*[1]').locator('.button-checkbox').click()
      await userPage.getByRole('button', { name: enTranslation.common.submit, exact: true }).click()

      await expect(userPage.getByText(`${otherUser.fullName} has been updated`)).toBeVisible({
        timeout: Timeouts.medium,
      })
      await userPage.close()
    })

    await test.step('Admin sends to review', async () => {
      await page.goto(sectionPath)
      await CountryStatusUtils.sendToReview(page, reviewMessage)
    })

    await test.step('Only the active reviewer gets the status email', async () => {
      await MailUtil.getEmailWithText(user.email, reviewMessage)

      // The status change responds after all its emails are sent, so the disabled reviewer's would be here already
      const disabledUserEmail = await MailUtil.findEmailWithText(otherUser.email, reviewMessage)
      expect(disabledUserEmail).toBeUndefined()
    })
  })
})
