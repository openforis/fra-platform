import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest, CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'
import { ActivityLogMessage } from 'meta/assessment/activityLog'
import { ActivityLogCountryUpdateRequestApprove } from 'meta/assessment/activityLog/assessment'
import { Assessment } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'
import { User } from 'meta/user/user'

import { BaseProtocol, DB } from 'server/db/db'
import { ActivityLogRepository } from 'server/db/repository/public/activityLog'
import { CountryUpdateRequestRepository } from 'server/db/repository/public/countryUpdateRequest'
import { MailService } from 'server/service'

type Props = {
  assessment: Assessment
  countryIso: CountryIso
  cycle: Cycle
  message: string
  user: User
}

export const approveCountryUpdateRequest = async (props: Props, client: BaseProtocol = DB): Promise<CountryUpdateRequest> => {
  const { assessment, countryIso, cycle, message, user } = props

  return client.tx(async (t) => {
    const status = CountryUpdateRequestStatus.approved
    const countryUpdateRequest = await CountryUpdateRequestRepository.updatePending({ countryIso, cycle, message, status, user }, t)

    const activityLog: ActivityLogCountryUpdateRequestApprove = {
      countryIso,
      message: ActivityLogMessage.countryUpdateRequestApprove,
      section: 'assessment',
      target: countryUpdateRequest,
      user,
    }
    await ActivityLogRepository.insertActivityLog({ activityLog, assessment, cycle }, t)

    // TODO: Copy country from {cycle} to {cycle}_new_update
    await MailService.countryUpdateRequestApproveNotify({
      assessmentName: assessment.props.name,
      countryIso,
      countryUpdateRequest,
      cycle,
      user,
    })

    return countryUpdateRequest
  })
}
