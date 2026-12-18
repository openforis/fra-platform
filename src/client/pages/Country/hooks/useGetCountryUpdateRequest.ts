import { useEffect } from 'react'

import { CountryIso } from 'meta/area/countryIso'

import { AreaActions } from 'client/store/area/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useCanViewCountryUpdateRequest } from 'client/store/user/hooks/auth'
import { useCountryRouteParams } from 'client/hooks/routeParams'

export const useGetCountryUpdateRequest = (): void => {
  const dispatch = useAppDispatch()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const canView = useCanViewCountryUpdateRequest()

  useEffect(() => {
    if (!canView) return
    dispatch(AreaActions.getCountryUpdateRequest({ assessmentName, countryIso, cycleName }))
  }, [assessmentName, canView, countryIso, cycleName, dispatch])
}
