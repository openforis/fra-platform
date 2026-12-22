import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { Cycle } from 'meta/assessment/cycle'
import { Routes } from 'meta/routes/routes'
import { RoleName } from 'meta/user/role/name'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'

import { UserRepository } from 'server/db/repository/public/user'
import { ProcessEnv } from 'server/utils'
import { I18n } from 'server/utils/i18n'

import { MailServiceEmail, sendMail } from './mail'

type CreateMailProps = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  countryUpdateRequest: CountryUpdateRequest
  cycle: Cycle
  recipient: User
  user: User
}

const _createMail = async (props: CreateMailProps): Promise<MailServiceEmail> => {
  const { assessmentName, countryIso, countryUpdateRequest, cycle, recipient, user } = props
  const cycleName = cycle.name

  const i18n = await I18n.getInstance({ user: recipient })

  // TODO: Link to {cycle}_new_update once the country is copied there
  const serverUrl = `${ProcessEnv.appUri}${Routes.Country.generatePath({ assessmentName, countryIso, cycleName })}`
  const cycleLabel = i18n.t(Assessments.getCycleTranslationKey({ cycleName }))
  const params = {
    assessment: i18n.t('common.cycleLabel', { assessmentName, cycleName: cycleLabel }),
    country: i18n.t(`area.${countryIso}.listName`),
    handler: Users.getFullName(user),
    message: countryUpdateRequest.messageHandler,
    recipientName: Users.getFullName(recipient),
    serverUrl,
  }

  const htmlStyle = `style="white-space: pre-line; max-width: 100%"`

  return {
    html: `<p ${htmlStyle} >${i18n.t('assessment.updateRequest.approveNotification.htmlMessage', params)}</p>`,
    subject: i18n.t('assessment.updateRequest.approveNotification.subject', params),
    text: i18n.t('assessment.updateRequest.approveNotification.textMessage', params),
    to: recipient.email,
  }
}

type Props = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  countryUpdateRequest: CountryUpdateRequest
  cycle: Cycle
  user: User
}

export const countryUpdateRequestApproveNotify = async (props: Props): Promise<void> => {
  const { countryIso, cycle } = props

  const roles = [RoleName.NATIONAL_CORRESPONDENT, RoleName.ALTERNATE_NATIONAL_CORRESPONDENT, RoleName.COLLABORATOR]
  const recipients = await UserRepository.readCountryUsersByRole({ countryISOs: [countryIso], cycle, roles })

  const emails = await Promise.all(recipients.map((recipient) => _createMail({ ...props, recipient })))

  await Promise.all(emails.map(sendMail))
}
