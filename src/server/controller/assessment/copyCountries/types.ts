import { CountryIso } from 'meta/area/countryIso'

import { CloneProps } from 'server/controller/assessment/cloneCycle/types'

export type CopyProps = CloneProps & {
  countryISOs: Array<CountryIso>
}
