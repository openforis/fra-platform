import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import axios from 'axios'

import { ApiEndPoint } from 'meta/api/endpoint'
import { CountryIso } from 'meta/area/countryIso'
import { UserCountrySummaries } from 'meta/user/countrySummaries'

import { useCountryRouteParams } from 'client/hooks/routeParams'
import { useConfirm } from 'client/components/ConfirmDialog/context'

import type { Props as BaseProps } from '../../../Props'
import { useRefetchUsers } from '../../hooks/useRefetchUsers'

type Props = BaseProps & {
  callback: () => void
}

type Returned = () => Promise<void>

export const useRemoveInvitation = (props: Props): Returned => {
  const { callback, user } = props

  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const { t } = useTranslation()
  const confirm = useConfirm()
  const refetchInvitations = useRefetchUsers()

  return useCallback<Returned>(async () => {
    const { fullName } = user
    const { invitation } = UserCountrySummaries.getCountryRoleAndInvitation(user, countryIso)
    const { uuid: invitationUuid } = invitation
    const confirmed = await confirm({
      confirmLabel: t('common.remove'),
      message: t('userManagement.confirmDelete', { user: fullName }),
    })
    if (confirmed) {
      const params = { assessmentName, cycleName, countryIso, invitationUuid }
      await axios.delete(ApiEndPoint.User.invitation(), { params })
      refetchInvitations()
      callback()
    }
  }, [assessmentName, callback, confirm, countryIso, cycleName, refetchInvitations, t, user])
}
