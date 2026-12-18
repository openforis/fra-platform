import { useEffect } from 'react'

import { CountryIso } from 'meta/area/countryIso'

import { AreaActions } from 'client/store/area/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useUser } from 'client/store/user/hooks/user'
import { useCountryRouteParams } from 'client/hooks/routeParams'

export const useGetCountryUpdateRequest = (): void => {
  const dispatch = useAppDispatch()
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const user = useUser()

  useEffect(() => {
    if (!user || !countryIso) return
    dispatch(AreaActions.getCountryUpdateRequest({ assessmentName, countryIso, cycleName }))
  }, [assessmentName, countryIso, cycleName, dispatch, user])
}
