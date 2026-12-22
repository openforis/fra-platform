import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useIsCountryUpdateRequestApproved, useIsCountryUpdateRequestPending } from 'client/store/area/hooks/countryUpdateRequest'
import Button, { ButtonSize } from 'client/components/Buttons/Button'
import RequestDialog from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/RequestButton/RequestDialog'

const RequestButton: React.FC = () => {
  const { t } = useTranslation()
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const approved = useIsCountryUpdateRequestApproved()
  const pending = useIsCountryUpdateRequestPending()

  if (pending) return null
  if (approved) return null

  return (
    <>
      <Button label={t('assessment.updateRequest.request')} onClick={(): void => setDialogOpen(true)} size={ButtonSize.m} />
      {dialogOpen && <RequestDialog onClose={(): void => setDialogOpen(false)} />}
    </>
  )
}

export default RequestButton
