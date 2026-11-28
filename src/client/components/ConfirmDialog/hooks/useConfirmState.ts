import { startTransition, useCallback, useRef, useState } from 'react'

import { ConfirmDialogContextValue, ConfirmOptions } from 'client/components/ConfirmDialog/context'

type Returned = {
  confirm: ConfirmDialogContextValue
  onCancel: () => void
  onConfirm: () => void
  options?: ConfirmOptions
}

export const useConfirmState = (): Returned => {
  const [options, setOptions] = useState<ConfirmOptions>()
  const resolveRef = useRef<(confirmed: boolean) => void>(undefined)

  const confirm = useCallback<ConfirmDialogContextValue>((nextOptions) => {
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

  return { confirm, onCancel, onConfirm, options }
}
