import { createContext, useContext } from 'react'

export type ConfirmOptions = {
  confirmLabel: string
  message: string
}

export type ConfirmDialogContextValue = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmDialogContext = createContext<ConfirmDialogContextValue | undefined>(undefined)

export const useConfirm = (): ConfirmDialogContextValue => useContext<ConfirmDialogContextValue>(ConfirmDialogContext)
