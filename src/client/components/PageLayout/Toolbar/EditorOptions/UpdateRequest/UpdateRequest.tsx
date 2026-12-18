import React from 'react'

import { CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'

import { useCountryUpdateRequest } from 'client/store/area/hooks/countryUpdateRequest'
import RequestButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/RequestButton'
import UnderReview from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/UnderReview'

const UpdateRequest: React.FC = () => {
  const updateRequest = useCountryUpdateRequest()
  const pending = updateRequest?.status === CountryUpdateRequestStatus.pending

  // TODO: show the button only to NC, ANC and collaborators in published cycles (add authorizer and hook)
  return (
    <>
      <div className="toolbar__separator" />
      {pending ? <UnderReview /> : <RequestButton />}
    </>
  )
}

export default UpdateRequest
