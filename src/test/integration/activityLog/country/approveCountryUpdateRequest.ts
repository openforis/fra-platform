import { CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'
import { ActivityLogMessage } from 'meta/assessment/activityLog'

import { AreaController } from 'server/controller/area'

import { ActivityLogAssertions } from 'test/integration/activityLog/activityLogAssertions'
import { testContext } from 'test/integration/testContext'

export default (): void => {
  test('Expect approve country update request to write activity log', async () => {
    const { assessment, country, cycle, user } = testContext.activityLog
    const { countryIso } = country

    // the previous request was rejected: request again
    await AreaController.requestCountryUpdate({ assessment, countryIso, cycle, message: 'Please open the country for updates', user })

    const countryUpdateRequest = await AreaController.approveCountryUpdateRequest({
      assessment,
      countryIso,
      cycle,
      message: 'Approved',
      user,
    })

    expect(countryUpdateRequest.status).toBe(CountryUpdateRequestStatus.approved)
    await ActivityLogAssertions.expectLastActivityLog({
      ...testContext.activityLog,
      message: ActivityLogMessage.countryUpdateRequestApprove,
      section: 'assessment',
      target: countryUpdateRequest,
    })
  })
}
