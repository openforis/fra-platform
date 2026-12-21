import { CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'
import { ActivityLogMessage } from 'meta/assessment/activityLog'

import { AreaController } from 'server/controller/area'

import { ActivityLogAssertions } from 'test/integration/activityLog/activityLogAssertions'
import { testContext } from 'test/integration/testContext'

export default (): void => {
  test('Expect reject country update request to write activity log', async () => {
    const { assessment, country, cycle, user } = testContext.activityLog
    const { countryIso } = country

    const countryUpdateRequest = await AreaController.rejectCountryUpdateRequest({
      assessment,
      countryIso,
      cycle,
      message: 'No update needed for now',
      user,
    })

    expect(countryUpdateRequest.status).toBe(CountryUpdateRequestStatus.rejected)
    await ActivityLogAssertions.expectLastActivityLog({
      ...testContext.activityLog,
      message: ActivityLogMessage.countryUpdateRequestReject,
      section: 'assessment',
      target: countryUpdateRequest,
    })
  })
}
