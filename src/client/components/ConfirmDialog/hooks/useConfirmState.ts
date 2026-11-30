import { startTransition, useCallback, useRef, useState } from 'react'

import { ConfirmDialogContextValue, ConfirmOptions } from 'client/components/ConfirmDialog/context'

type Returned = {
  onCancel: () => void
  onConfirm: () => void
  openConfirmDialog: ConfirmDialogContextValue
  options?: ConfirmOptions
}

export const useConfirmState = (): Returned => {
  const [options, setOptions] = useState<ConfirmOptions>()
  const resolveRef = useRef<(confirmed: boolean) => void>(undefined)

  const openConfirmDialog = useCallback<ConfirmDialogContextValue>((nextOptions) => {
    startTransition(() => setOptions(nextOptions))
    return new Promise<boolean>((resolve) => {
      resolveRef.current?.(false)
      resolveRef.current = resolve
    })
  }, [])

  const close = useCallback<(confirmed: boolean) => void>((confirmed) => {
    resolveRef.current?.(confirmed)
    resolveRef.current = undefined
    setOptions(undefined)
  }, [])

  const onCancel = useCallback<() => void>(() => close(false), [close])

  const onConfirm = useCallback<() => void>(() => close(true), [close])

  return { onCancel, onConfirm, openConfirmDialog, options }
}
