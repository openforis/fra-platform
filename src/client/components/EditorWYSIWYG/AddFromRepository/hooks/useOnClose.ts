import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { RepositoryItem } from 'meta/cycleData/repository/item'
import { RepositoryItems } from 'meta/cycleData/repository/items'
import { Translations } from 'meta/translation/translations'
import { Objects } from 'utils/objects'

import { useLanguage } from 'client/hooks/language'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'
import { useRepositoryLinkContext } from 'client/components/EditorWYSIWYG/repositoryLinkContext'

import { useUpdateRepositoryItemsAccess } from './useUpdateRepositoryItemAccess'

type Returned = () => Promise<void>

export const useOnClose = (): Returned => {
  const { t } = useTranslation()
  const language = useLanguage()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const { jodit, selectedFiles, setRepositoryOpened } = useRepositoryLinkContext()
  const updateRepositoryAccess = useUpdateRepositoryItemsAccess()
  const openConfirmDialog = useConfirmDialog()

  return useCallback<Returned>(async () => {
    setRepositoryOpened(false)
    if (Objects.isEmpty(selectedFiles)) return

    if (selectedFiles.some((f) => !f.props.public)) {
      const confirmed = await openConfirmDialog({
        confirmButtonType: ButtonType.primary,
        confirmLabel: t('common.continue'),
        message: t('nationalDataPoint.fileAddedWillBecomePublic'),
      })
      if (!confirmed) return
    }

    const mapFunction = (repositoryItem: RepositoryItem): string => {
      const url = RepositoryItems.getURL({ repositoryItem, assessmentName, cycleName, countryIso })
      return `<a href="${url}" target="_blank">${Translations.getLabel({
        translation: repositoryItem.props.translation,
        language,
      })}</a>`
    }

    updateRepositoryAccess({ repositoryItems: selectedFiles, value: true })

    const linksString = selectedFiles.map<string>(mapFunction).join(' ')
    jodit?.s.insertHTML(linksString)
    // setJodit(null)
  }, [
    assessmentName,
    countryIso,
    cycleName,
    jodit?.s,
    language,
    openConfirmDialog,
    selectedFiles,
    setRepositoryOpened,
    t,
    updateRepositoryAccess,
  ])
}
