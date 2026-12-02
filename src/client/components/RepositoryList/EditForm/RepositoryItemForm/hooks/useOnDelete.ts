import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import axios from 'axios'

import { ApiEndPoint } from 'meta/api/endpoint'
import { CountryIso } from 'meta/area/countryIso'
import { RepositoryItem } from 'meta/cycleData/repository/item'
import { RepositoryItems } from 'meta/cycleData/repository/items'

import { useAppDispatch } from 'client/store/hooks'
import { TablePaginatedActions } from 'client/store/tablePaginated/actions'
import { useSectionRouteParams } from 'client/hooks/routeParams'
import { useToaster } from 'client/hooks/toaster'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'
import { useRepositoryListContext } from 'client/components/RepositoryList/context'

export const useOnDelete = (onClose: () => void, repositoryItem: Partial<RepositoryItem> | undefined): (() => void) => {
  const { assessmentName, countryIso, cycleName, sectionName } = useSectionRouteParams<CountryIso>()
  const { isGlobal } = useRepositoryListContext()
  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const { toaster } = useToaster()
  const openConfirmDialog = useConfirmDialog()

  const path = `${ApiEndPoint.CycleData.Repository.many()}?global=${isGlobal}`
  const limit: number = undefined
  const page: number = undefined

  return useCallback(async (): Promise<void> => {
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel: t('common.delete'),
      message: t('common.areYouSureYouWantToDelete'),
    })
    if (!confirmed) return

    const url = ApiEndPoint.CycleData.Repository.one()
    const params = { assessmentName, countryIso, cycleName, sectionName, uuid: repositoryItem?.uuid }
    await axios.delete(url, { params })
    await dispatch(TablePaginatedActions.getData({ assessmentName, countryIso, cycleName, limit, page, path })).unwrap()
    toaster.success(t('common.deleted', { name: RepositoryItems.getName(repositoryItem) }))
    onClose()
  }, [
    assessmentName,
    countryIso,
    cycleName,
    dispatch,
    limit,
    onClose,
    openConfirmDialog,
    page,
    path,
    repositoryItem,
    sectionName,
    t,
    toaster,
  ])
}
