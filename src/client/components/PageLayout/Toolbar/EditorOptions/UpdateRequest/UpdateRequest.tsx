import React from 'react'

import { useIsCountryUpdateRequestPending } from 'client/store/area/hooks/countryUpdateRequest'
import { useCanRequestCountryUpdate } from 'client/store/user/hooks/auth'
import HandleButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/HandleButton'
import RequestButton from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/RequestButton'
import UnderReview from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/UnderReview'

const UpdateRequest: React.FC = () => {
  const canRequestUpdate = useCanRequestCountryUpdate()
  const pending = useIsCountryUpdateRequestPending()

  if (!pending && !canRequestUpdate) return null

  return (
    <>
      <div className="toolbar__separator" />
      <RequestButton />
      <HandleButton />
      <UnderReview />
    </>
  )
}

export default UpdateRequest
