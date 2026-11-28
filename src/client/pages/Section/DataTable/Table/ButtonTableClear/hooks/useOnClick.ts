import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { SectionName } from 'meta/assessment/section'
import { TableName } from 'meta/assessment/table'

import { NodeValuesActions } from 'client/store/data/tableData/nodeValues/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import { useConfirm } from 'client/components/ConfirmDialog/context'

type Props = {
  sectionName: SectionName
  tableName: TableName
}

type Returned = () => Promise<void>

export const useOnClick = (props: Props): Returned => {
  const { sectionName, tableName } = props

  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const confirm = useConfirm()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()

  return useCallback<Returned>(async () => {
    const confirmed = await confirm({
      confirmLabel: t('common.clearTable'),
      message: t('common.areYouSureYouWantToDeleteAllTableData'),
    })
    if (!confirmed) return

    dispatch(NodeValuesActions.clearTableData({ assessmentName, countryIso, cycleName, sectionName, tableName }))
  }, [assessmentName, confirm, countryIso, cycleName, dispatch, sectionName, t, tableName])
}
