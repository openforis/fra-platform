import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'

import { OriginalDataPointActions } from 'client/store/data/originalDataPoint/actions'
import { useOriginalDataPoint } from 'client/store/data/originalDataPoint/hooks/originalDataPoint'
import { useAppDispatch } from 'client/store/hooks'
import { useOriginalDataPointRouteParams } from 'client/hooks/routeParams'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'

type Props = {
  sectionLink: string
}

type Returned = () => Promise<void>

export const useOnDelete = (props: Props): Returned => {
  const { sectionLink } = props

  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const openConfirmDialog = useConfirmDialog()
  const { assessmentName, countryIso, cycleName } = useOriginalDataPointRouteParams()
  const originalDataPoint = useOriginalDataPoint()

  return useCallback<Returned>(async () => {
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel: t('common.delete'),
      message: t('nationalDataPoint.confirmDelete'),
    })
    if (!confirmed) return

    dispatch(
      OriginalDataPointActions.deleteOriginalDataPoint({ assessmentName, countryIso, cycleName, originalDataPoint })
    )
    navigate(sectionLink)
  }, [assessmentName, countryIso, cycleName, dispatch, navigate, openConfirmDialog, originalDataPoint, sectionLink, t])
}
