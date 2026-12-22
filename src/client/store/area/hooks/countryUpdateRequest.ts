import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestStatus, CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'

import { AreaSelectors } from 'client/store/area/selectors'
import { useAppSelector } from 'client/store/hooks'
import { useCountryRouteParams } from 'client/hooks/routeParams'

export const useCountryUpdateRequest = (): CountryUpdateRequestSummary | undefined => {
  const { assessmentName, countryIso, cycleName } = useCountryRouteParams<CountryIso>()

  return useAppSelector((state) => AreaSelectors.getCountryUpdateRequest(state, assessmentName, cycleName, countryIso))
}

export const useIsCountryUpdateRequestPending = (): boolean => {
  const updateRequest = useCountryUpdateRequest()

  return updateRequest?.status === CountryUpdateRequestStatus.pending
}

export const useIsCountryUpdateRequestApproved = (): boolean => {
  const updateRequest = useCountryUpdateRequest()

  return updateRequest?.status === CountryUpdateRequestStatus.approved
}
