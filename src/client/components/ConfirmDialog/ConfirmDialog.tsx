import './ConfirmDialog.scss'
import React, { PropsWithChildren, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { Objects } from 'utils/objects'

import { useOnClose } from 'client/hooks/useOnClose'
import Button, { ButtonSize, ButtonType } from 'client/components/Buttons/Button'
import { Modal, ModalBody, ModalFooter } from 'client/components/Modal'

import { useCancelOnHistoryChange } from './hooks/useCancelOnHistoryChange'
import { useConfirmState } from './hooks/useConfirmState'
import { useTrapFocus } from './hooks/useTrapFocus'
import { ConfirmDialogContext } from './context'

const ConfirmDialog: React.FC<PropsWithChildren> = (props) => {
  const { children } = props

  const { t } = useTranslation()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  const { onCancel, onConfirm, openConfirmDialog, options } = useConfirmState()
  const open = !Objects.isEmpty(options)
  const contentRef = useOnClose<HTMLDivElement>({ onClose: onCancel, open })
  useCancelOnHistoryChange({ onCancel, open })
  useTrapFocus({ cancelRef, confirmRef, open })

  return (
    <ConfirmDialogContext.Provider value={openConfirmDialog}>
      {children}

      <Modal className="confirm-dialog" isOpen={open}>
        <div ref={contentRef}>
          <ModalBody className="confirm-dialog__message">{options?.message}</ModalBody>

          <ModalFooter>
            <Button
              ref={cancelRef}
              label={t('common.cancel')}
              onClick={onCancel}
              size={ButtonSize.l}
              type={ButtonType.secondary}
            />
            <Button
              ref={confirmRef}
              label={options?.confirmLabel}
              onClick={onConfirm}
              size={ButtonSize.l}
              type={options?.confirmButtonType}
            />
          </ModalFooter>
        </div>
      </Modal>
    </ConfirmDialogContext.Provider>
  )
}

export default ConfirmDialog
