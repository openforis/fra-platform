import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useIsCountryUpdateRequestPending } from 'client/store/area/hooks/countryUpdateRequest'
import { useCanHandleCountryUpdateRequest } from 'client/store/user/hooks/auth'
import Button, { ButtonSize } from 'client/components/Buttons/Button'
import HandleDialog from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest/HandleButton/HandleDialog'

const HandleButton: React.FC = () => {
  const { t } = useTranslation()
  const [dialogOpen, setDialogOpen] = useState<boolean>(false)
  const canHandleRequest = useCanHandleCountryUpdateRequest()
  const pending = useIsCountryUpdateRequestPending()

  if (!pending) return null
  if (!canHandleRequest) return null

  return (
    <>
      <Button label={t('assessment.updateRequest.countryUpdateRequest')} onClick={(): void => setDialogOpen(true)} size={ButtonSize.m} />
      {dialogOpen && <HandleDialog onClose={(): void => setDialogOpen(false)} />}
    </>
  )
}

export default HandleButton
