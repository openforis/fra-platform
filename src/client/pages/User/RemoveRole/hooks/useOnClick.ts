import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import axios from 'axios'

import { ApiEndPoint } from 'meta/api/endpoint'
import { Areas } from 'meta/area/areas'
import { CountryIso } from 'meta/area/countryIso'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'

import { useCycle } from 'client/store/meta/hooks/cycles'
import { useCountryRouteParams } from 'client/hooks/routeParams'
import { useToaster } from 'client/hooks/toaster'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'

type Props = {
  targetUser: User
}

type Returned = () => Promise<void>

export const useOnClick = (props: Props): Returned => {
  const { targetUser } = props
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { toaster } = useToaster()
  const openConfirmDialog = useConfirmDialog()
  const cycle = useCycle()
  const { name: cycleName } = cycle
  const { assessmentName, countryIso } = useCountryRouteParams<CountryIso>()

  return useCallback<Returned>(async () => {
    const name = Users.getFullName(targetUser)
    const country = t(Areas.getTranslationKey(countryIso))
    const cycleLabel = t('common.cycleLabel', { assessmentName, cycleName })
    const countryRole = Users.getRole(targetUser, countryIso, cycle)
    const role = t(Users.getI18nRoleLabelKey(countryRole.role))
    const i18nParams = { name, country, role, cycleLabel }
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel: t('editUser.removeRole'),
      message: t('editUser.removeRoleConfirm', i18nParams),
    })
    if (!confirmed) return
    const params = { assessmentName, cycleName, countryIso, userUuid: targetUser.uuid }
    await axios.delete(ApiEndPoint.User.role(), { params })
    toaster.success(t('editUser.removeRoleSuccess', i18nParams))
    navigate(-1)
  }, [assessmentName, countryIso, cycle, cycleName, navigate, openConfirmDialog, t, targetUser, toaster])
}
