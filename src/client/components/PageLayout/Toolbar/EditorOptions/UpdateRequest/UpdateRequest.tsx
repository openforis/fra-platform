import React from 'react'

import { CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'

import { useCountryUpdateRequest } from 'client/store/area/hooks/countryUpdateRequest'
import { useCanRequestCountryUpdate } from 'client/store/user/hooks/auth'
import RequestButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/RequestButton'
import UnderReview from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/UnderReview'

const UpdateRequest: React.FC = () => {
  const updateRequest = useCountryUpdateRequest()
  const canRequestUpdate = useCanRequestCountryUpdate()
  const pending = updateRequest?.status === CountryUpdateRequestStatus.pending

  if (!pending && !canRequestUpdate) return null

  return (
    <>
      <div className="toolbar__separator" />
      {pending ? <UnderReview /> : <RequestButton />}
    </>
  )
}

export default UpdateRequest
