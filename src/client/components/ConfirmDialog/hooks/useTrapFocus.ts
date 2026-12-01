import { RefObject, useEffect } from 'react'

type Props = {
  cancelRef: RefObject<HTMLButtonElement>
  confirmRef: RefObject<HTMLButtonElement>
  open: boolean
}

export const useTrapFocus = (props: Props): void => {
  const { cancelRef, confirmRef, open } = props

  useEffect(() => {
    if (!open) return undefined

    const previousFocus = document.activeElement
    confirmRef.current?.focus()

    const handleTab = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab') return

      event.preventDefault()
      const isCancelFocused = document.activeElement === cancelRef.current
      const nextButton = isCancelFocused ? confirmRef.current : cancelRef.current
      nextButton?.focus()
    }
    window.addEventListener('keydown', handleTab)

    return (): void => {
      window.removeEventListener('keydown', handleTab)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [cancelRef, confirmRef, open])
}
