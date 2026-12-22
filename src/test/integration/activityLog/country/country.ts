import { AreaController } from 'server/controller/area'
import { AssessmentController } from 'server/controller/assessment'
import { UserController } from 'server/controller/user'

import approveCountryUpdateRequest from 'test/integration/activityLog/country/approveCountryUpdateRequest'
import publishCycle from 'test/integration/activityLog/country/publishCycle'
import rejectCountryUpdateRequest from 'test/integration/activityLog/country/rejectCountryUpdateRequest'
import requestCountryUpdate from 'test/integration/activityLog/country/requestCountryUpdate'
import updateStatus from 'test/integration/activityLog/country/updateStatus'
import { assessmentCycleName, assessmentParams } from 'test/integration/mock/assessment'
import { nationalDataPointCountryIso } from 'test/integration/mock/nationalDataPoint'
import { userMockTest } from 'test/integration/mock/user'
import { testContext } from 'test/integration/testContext'

export default (): void => {
  describe('Country', () => {
    beforeAll(async () => {
      const user = await UserController.getOne({ email: userMockTest.email })
      const { assessment, cycle } = await AssessmentController.getOneWithCycle({
        assessmentName: assessmentParams.props.name,
        cycleName: assessmentCycleName,
      })
      const country = await AreaController.getCountry({ assessment, countryIso: nationalDataPointCountryIso, cycle })

      testContext.activityLog = { assessment, country, cycle, user }
    })

    updateStatus()
    publishCycle()
    requestCountryUpdate()
    rejectCountryUpdateRequest()
    approveCountryUpdateRequest()
  })
}
