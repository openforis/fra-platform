import { useMemo } from 'react'

import { CycleParams } from 'meta/api/request/cycle'
import { Areas } from 'meta/area/areas'
import { CountryIso } from 'meta/area/countryIso'
import { Users } from 'meta/user/users'

import { useUser } from 'client/store/user/hooks/user'
import { useCountryRouteParams } from 'client/hooks/routeParams'

type Params = CycleParams & { countryIso?: CountryIso }

// omit countryIso for admins - they have no roles to check countryIso for
// omit countryIso for regions/global (e.g. own profile opened from a WO page) - roles exist only for countries
export const useCountryRequestParams = (): Params => {
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()
  const currentUser = useUser()

  return useMemo(() => {
    const params: Params = { assessmentName, cycleName }
    if (!Users.isAdministrator(currentUser) && Areas.isISOCountry(countryIso)) {
      params.countryIso = countryIso
    }
    return params
  }, [assessmentName, countryIso, currentUser, cycleName])
}
