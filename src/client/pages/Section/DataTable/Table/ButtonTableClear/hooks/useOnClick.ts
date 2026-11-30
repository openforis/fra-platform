import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { SectionName } from 'meta/assessment/section'
import { TableName } from 'meta/assessment/table'

import { NodeValuesActions } from 'client/store/data/tableData/nodeValues/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'

type Props = {
  sectionName: SectionName
  tableName: TableName
}

type Returned = () => Promise<void>

export const useOnClick = (props: Props): Returned => {
  const { sectionName, tableName } = props

  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const openConfirmDialog = useConfirmDialog()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()

  return useCallback<Returned>(async () => {
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel: t('common.clearTable'),
      message: t('common.areYouSureYouWantToDeleteAllTableData'),
    })
    if (!confirmed) return

    dispatch(NodeValuesActions.clearTableData({ assessmentName, countryIso, cycleName, sectionName, tableName }))
  }, [assessmentName, countryIso, cycleName, dispatch, openConfirmDialog, sectionName, t, tableName])
}
