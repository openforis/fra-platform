import React from 'react'
import { useTranslation } from 'react-i18next'

import { useIsCountryUpdateRequestPending } from 'client/store/area/hooks/countryUpdateRequest'
import { useCanHandleCountryUpdateRequest } from 'client/store/user/hooks/auth'

const UnderReview: React.FC = () => {
  const { t } = useTranslation()
  const canHandleRequest = useCanHandleCountryUpdateRequest()
  const pending = useIsCountryUpdateRequestPending()

  if (!pending) return null
  if (canHandleRequest) return null

  return <div>{t('assessment.updateRequest.underReview')}</div>
}

export default UnderReview
