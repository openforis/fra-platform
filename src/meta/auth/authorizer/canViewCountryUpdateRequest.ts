import { CountryIso } from 'meta/area/countryIso'
import { Cycle } from 'meta/assessment/cycle'
import { canHandleCountryUpdateRequest } from 'meta/auth/authorizer/canHandleCountryUpdateRequest'
import { canRequestCountryUpdate } from 'meta/auth/authorizer/canRequestCountryUpdate'
import { User } from 'meta/user/user'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
  user: User
}

/**
 * CanViewCountryUpdateRequest
 * Users who can request a country update or handle the request
 * @param props
 * @param props.countryIso
 * @param props.cycle
 * @param props.user
 * @returns boolean
 */
export const canViewCountryUpdateRequest = (props: Props): boolean => {
  return canRequestCountryUpdate(props) || canHandleCountryUpdateRequest(props)
}
