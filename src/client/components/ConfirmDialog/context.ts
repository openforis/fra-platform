import { createContext } from 'react'

import { ButtonType } from 'client/components/Buttons/Button'

export type ConfirmOptions = {
  confirmButtonType: ButtonType
  confirmLabel: string
  message: string
}

export type ConfirmDialogContextValue = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmDialogContext = createContext<ConfirmDialogContextValue | undefined>(undefined)
