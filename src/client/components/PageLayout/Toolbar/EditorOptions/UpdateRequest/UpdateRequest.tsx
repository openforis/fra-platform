import React from 'react'
import { useTranslation } from 'react-i18next'

import { CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'

import { useCountryUpdateRequest } from 'client/store/area/hooks/countryUpdateRequest'

const UpdateRequest: React.FC = () => {
  const { t } = useTranslation()
  const updateRequest = useCountryUpdateRequest()

  // TODO: Replaced later
  // Show only pending state for now for demo
  if (updateRequest?.status !== CountryUpdateRequestStatus.pending) return null

  return (
    <>
      <div className="toolbar__separator" />
      <div>{t('assessment.updateRequest.underReview')}</div>
    </>
  )
}

export default UpdateRequest
