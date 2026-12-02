import React, { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { OriginalDataPoint } from 'meta/assessment/originalDataPoint'

import { OriginalDataPointActions } from 'client/store/data/originalDataPoint/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'

type Props = {
  originalDataPoint: OriginalDataPoint
  setSelectedPreviousYear: React.Dispatch<React.SetStateAction<string>>
  selectedPreviousYear: string
}

type Returned = () => Promise<void>

export const useOnCopyClick = (params: Props): Returned => {
  const { originalDataPoint, selectedPreviousYear, setSelectedPreviousYear } = params
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()

  const dispatch = useAppDispatch()
  const { t } = useTranslation()
  const openConfirmDialog = useConfirmDialog()

  return useCallback<Returned>(async () => {
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.primary,
      confirmLabel: t('nationalDataPoint.prefill'),
      message: t('nationalDataPoint.confirmCopyPreviousValues'),
    })
    if (!confirmed) return

    const props = {
      assessmentName,
      countryIso,
      cycleName,
      originalDataPoint,
      targetYear: Number(selectedPreviousYear),
      year: originalDataPoint.year,
    }
    dispatch(OriginalDataPointActions.copyNationalClasses(props))
    setSelectedPreviousYear('')
  }, [
    assessmentName,
    countryIso,
    cycleName,
    dispatch,
    openConfirmDialog,
    originalDataPoint,
    selectedPreviousYear,
    setSelectedPreviousYear,
    t,
  ])
}
