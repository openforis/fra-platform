import { useContext } from 'react'

import { ConfirmDialogContext, ConfirmDialogContextValue } from 'client/components/ConfirmDialog/context'

type Returned = ConfirmDialogContextValue

export const useConfirmDialog = (): Returned => useContext<Returned>(ConfirmDialogContext)
