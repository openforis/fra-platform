import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { Routes } from 'meta/routes/routes'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'

import { UserRepository } from 'server/db/repository/public/user'
import { ProcessEnv } from 'server/utils'
import { I18n } from 'server/utils/i18n'

import { sendMail } from './mail'

type Props = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  countryUpdateRequest: CountryUpdateRequest
  cycleName: string
  user: User
}

export const countryUpdateRequestRejectNotify = async (props: Props): Promise<void> => {
  const { assessmentName, countryIso, countryUpdateRequest, cycleName, user } = props

  const recipient = await UserRepository.getOne({ uuid: countryUpdateRequest.userUuidRequester })
  const i18n = await I18n.getInstance({ user: recipient })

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

  await sendMail({
    html: `<p ${htmlStyle} >${i18n.t('assessment.updateRequest.rejectNotification.htmlMessage', params)}</p>`,
    subject: i18n.t('assessment.updateRequest.rejectNotification.subject', params),
    text: i18n.t('assessment.updateRequest.rejectNotification.textMessage', params),
    to: recipient.email,
  })
}
