import { CountryIso } from 'meta/area/countryIso'
import { Cycle } from 'meta/assessment/cycle'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
  user: User
}

/**
 * CanHandleCountryUpdateRequest
 * Administrator and Regional Focal Point for country
 * @param props
 * @param props.countryIso
 * @param props.cycle
 * @param props.user
 * @returns boolean
 */
export const canHandleCountryUpdateRequest = (props: Props): boolean => {
  const { countryIso, cycle, user } = props

  return Users.isAdministrator(user) || Users.isRegionalFocalPoint(user, countryIso, cycle)
}
