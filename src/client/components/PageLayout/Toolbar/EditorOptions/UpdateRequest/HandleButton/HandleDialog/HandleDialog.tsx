import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'

import { AreaActions } from 'client/store/area/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import Button, { ButtonSize, ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'
import { DataCell, DataGrid } from 'client/components/DataGrid'
import TextArea from 'client/components/Inputs/TextArea'
import { Modal, ModalBody, ModalClose, ModalFooter, ModalHeader } from 'client/components/Modal'

type Props = {
  onClose: () => void
}

const HandleDialog: React.FC<Props> = (props) => {
  const { onClose } = props

  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const openConfirmDialog = useConfirmDialog()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const [message, setMessage] = useState<string>('')

  const onApprove = async (): Promise<void> => {
    const confirmLabel = t('assessment.updateRequest.approve')
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.primary,
      confirmLabel,
      message: t('assessment.updateRequest.confirm', { action: confirmLabel.toLowerCase() }),
    })
    if (!confirmed) return

    dispatch(AreaActions.approveCountryUpdateRequest({ assessmentName, countryIso, cycleName, message }))
    onClose()
  }

  const onReject = async (): Promise<void> => {
    const confirmLabel = t('assessment.updateRequest.reject')
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel,
      message: t('assessment.updateRequest.confirm', { action: confirmLabel.toLowerCase() }),
    })
    if (!confirmed) return

    dispatch(AreaActions.rejectCountryUpdateRequest({ assessmentName, countryIso, cycleName, message }))
    onClose()
  }

  return (
    <Modal isOpen>
      <ModalHeader>
        <div className="modal-header-center">{t('assessment.updateRequest.countryUpdateRequest')}</div>
        <ModalClose onClose={onClose} />
      </ModalHeader>

      <ModalBody>
        <DataGrid gridTemplateColumns="1fr">
          <DataCell lastCol lastRow>
            <TextArea
              maxHeight={300}
              onChange={({ target: { value } }): void => setMessage(value)}
              placeholder={t('navigation.changeStatusTextPlaceholder')}
              rows={6}
              value={message}
            />
          </DataCell>
        </DataGrid>
      </ModalBody>

      <ModalFooter>
        <Button label={t('assessment.updateRequest.reject')} onClick={onReject} size={ButtonSize.l} type={ButtonType.danger} />
        <Button label={t('assessment.updateRequest.approve')} onClick={onApprove} size={ButtonSize.l} />
      </ModalFooter>
    </Modal>
  )
}

export default HandleDialog
