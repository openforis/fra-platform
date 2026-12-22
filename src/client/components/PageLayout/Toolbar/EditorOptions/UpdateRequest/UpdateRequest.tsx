import React from 'react'

import { useIsCountryUpdateRequestApproved, useIsCountryUpdateRequestPending } from 'client/store/area/hooks/countryUpdateRequest'
import { useCanRequestCountryUpdate } from 'client/store/user/hooks/auth'
import HandleButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/HandleButton'
import InProgress from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/InProgress'
import RequestButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/RequestButton'
import UnderReview from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/UnderReview'

const UpdateRequest: React.FC = () => {
  const approved = useIsCountryUpdateRequestApproved()
  const canRequestUpdate = useCanRequestCountryUpdate()
  const pending = useIsCountryUpdateRequestPending()

  if (!pending && !approved && !canRequestUpdate) return null

  return (
    <>
      <div className="toolbar__separator" />
      <RequestButton />
      <HandleButton />
      <UnderReview />
      <InProgress />
    </>
  )
}

export default UpdateRequest
