import { ActivityLogMessage } from 'meta/assessment/activityLog'

import { AreaController } from 'server/controller/area'

import { ActivityLogAssertions } from 'test/integration/activityLog/activityLogAssertions'
import { testContext } from 'test/integration/testContext'

export default (): void => {
  test('Expect request country update to write activity log', async () => {
    const { assessment, country, cycle, user } = testContext.activityLog
    const { countryIso } = country

    const countryUpdateRequest = await AreaController.requestCountryUpdate({
      assessment,
      countryIso,
      cycle,
      message: 'Please open the country for an update',
      user,
    })

    await ActivityLogAssertions.expectLastActivityLog({
      ...testContext.activityLog,
      message: ActivityLogMessage.countryUpdateRequestCreate,
      section: 'assessment',
      target: countryUpdateRequest,
    })

    expect(await AreaController.getCountryUpdateRequest({ countryIso, cycle })).toEqual(countryUpdateRequest)
  })
}
