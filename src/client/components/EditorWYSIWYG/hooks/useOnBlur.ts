import { useCallback, useEffect, useRef } from 'react'

import { Htmls } from 'utils/htmls'
import { Objects } from 'utils/objects'

import { useRepositoryLinkContext } from 'client/components/EditorWYSIWYG/repositoryLinkContext'

type OnChange = (value?: string) => void

type Props = {
  onChange: OnChange
  value?: string
}

export const useOnBlur = (props: Props): OnChange => {
  const { onChange, value } = props

  const { jodit, repositoryOpened } = useRepositoryLinkContext()
  const valueRef = useRef<string>(value)
  const pastedHtmlRef = useRef<boolean>(false)

  useEffect(() => {
    valueRef.current = value
  }, [value])

  useEffect(() => {
    if (Objects.isEmpty(jodit)) return (): void => undefined

    const onBeforeOpenPasteDialog = (): void => {
      pastedHtmlRef.current = true
    }
    jodit.events?.on('beforeOpenPasteDialog', onBeforeOpenPasteDialog)

    return (): void => {
      jodit.events?.off('beforeOpenPasteDialog', onBeforeOpenPasteDialog)
    }
  }, [jodit])

  return useCallback<OnChange>(
    async (newValue: string) => {
      if (pastedHtmlRef.current) {
        pastedHtmlRef.current = false
        return
      }

      if (repositoryOpened) return

      if (newValue === valueRef.current) return

      // Sanitize user input before saving and remove initial empty rows
      const sanitizedValue = Htmls.sanitize(newValue).replace(/(<div><br><\/div>)*/, '')

      valueRef.current = sanitizedValue
      jodit.setEditorValue(sanitizedValue)
      onChange(sanitizedValue)
    },
    [jodit, onChange, repositoryOpened]
  )
}
