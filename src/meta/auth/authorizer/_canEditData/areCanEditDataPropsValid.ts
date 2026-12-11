import { Areas } from 'meta/area/areas'
import { CanEditDataProps } from 'meta/auth/authorizer/_canEditData/types'
import { Objects } from 'utils/objects'

export const areCanEditDataPropsValid = (props: Pick<CanEditDataProps, 'country' | 'cycle' | 'user'>): boolean => {
  const { country, cycle, user } = props

  return [country, cycle, user].every((c) => !Objects.isNil(c)) && Areas.isISOCountry(country.countryIso)
}
