import { CountryIso } from 'meta/area/countryIso'
import { AssessmentName } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { Cycle, CycleName } from 'meta/assessment/cycle'
import { Routes } from 'meta/routes/routes'
import { RoleName } from 'meta/user/role/name'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'
import { Arrays } from 'utils/arrays'

import { UserRepository } from 'server/db/repository/public/user'
import { ProcessEnv } from 'server/utils'
import { I18n } from 'server/utils/i18n'

import { MailServiceEmail, sendMail } from './mail'

type CreateMailProps = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  cycleName: CycleName
  message: string
  recipient: User
  user: User
}

const _createMail = async (props: CreateMailProps): Promise<MailServiceEmail> => {
  const { assessmentName, countryIso, cycleName, message, recipient, user } = props

  const i18n = await I18n.getInstance({ user: recipient })

  const serverUrl = `${ProcessEnv.appUri}${Routes.Country.generatePath({ assessmentName, countryIso, cycleName })}`
  const cycleLabel = i18n.t(Assessments.getCycleTranslationKey({ cycleName }))
  const params = {
    assessment: i18n.t('common.cycleLabel', { assessmentName, cycleName: cycleLabel }),
    country: i18n.t(`area.${countryIso}.listName`),
    message,
    recipientName: Users.getFullName(recipient),
    requester: Users.getFullName(user),
    serverUrl,
  }

  const htmlStyle = `style="white-space: pre-line; max-width: 100%"`

  return {
    html: `<p ${htmlStyle} >${i18n.t('assessment.updateRequest.notification.htmlMessage', params)}</p>`,
    subject: i18n.t('assessment.updateRequest.notification.subject', params),
    text: i18n.t('assessment.updateRequest.notification.textMessage', params),
    to: recipient.email,
  }
}

type Props = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  cycle: Cycle
  message: string
  user: User
}

export const countryUpdateRequestNotify = async (props: Props): Promise<void> => {
  const { assessmentName, countryIso, cycle, message, user } = props

  const [regionalFocalPoints, admins] = await Promise.all([
    UserRepository.readCountryUsersByRole({ countryISOs: [countryIso], cycle, roles: [RoleName.REGIONAL_FOCAL_POINT] }),
    UserRepository.getAdmins(),
  ])
  const recipients = Arrays.uniqueBy([...regionalFocalPoints, ...admins], 'id')

  const emails = await Promise.all(
    recipients.map((recipient) => _createMail({ assessmentName, countryIso, cycleName: cycle.name, message, recipient, user }))
  )

  await Promise.all(emails.map(sendMail))
}
