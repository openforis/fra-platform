import { useEffect } from 'react'

type Props = {
  onCancel: () => void
  open: boolean
}

export const useCancelOnHistoryChange = (props: Props): void => {
  const { onCancel, open } = props

  useEffect(() => {
    if (!open) return undefined

    window.addEventListener('popstate', onCancel)
    return (): void => window.removeEventListener('popstate', onCancel)
  }, [onCancel, open])
}
