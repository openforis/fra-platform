import React from 'react'
import { useTranslation } from 'react-i18next'

import { useIsCountryUpdateRequestApproved } from 'client/store/area/hooks/countryUpdateRequest'

const InProgress: React.FC = () => {
  const { t } = useTranslation()
  const approved = useIsCountryUpdateRequestApproved()

  if (!approved) return null

  // TODO: Link to {cycle}_new_update once the country is copied there
  return <div>{t('assessment.updateRequest.inProgress')}</div>
}

export default InProgress
