import { CountryIso } from 'meta/area/countryIso'
import { Cycle } from 'meta/assessment/cycle'
import { Cycles } from 'meta/assessment/cycles'
import { User } from 'meta/user/user'
import { Users } from 'meta/user/users'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
  user: User
}

/**
 * CanRequestCountryUpdate
 * Only in published cycles:
 * NationalCorrespondent, AlternateNationalCorrespondent and Collaborator for country
 * @param props
 * @param props.countryIso
 * @param props.cycle
 * @param props.user
 * @returns boolean
 */
export const canRequestCountryUpdate = (props: Props): boolean => {
  const { countryIso, cycle, user } = props

  if (!Cycles.isPublished(cycle)) return false

  return (
    Users.isNationalCorrespondent(user, countryIso, cycle) ||
    Users.isAlternateNationalCorrespondent(user, countryIso, cycle) ||
    Users.isCollaborator(user, countryIso, cycle)
  )
}
