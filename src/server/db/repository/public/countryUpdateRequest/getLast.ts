import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { Cycle } from 'meta/assessment/cycle'
import { Objects } from 'utils/objects'

import { BaseProtocol, DB } from 'server/db/db'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
}

// Return the last/newest country update request
export const getLast = async (props: Props, client: BaseProtocol = DB): Promise<CountryUpdateRequest | null> => {
  const { countryIso, cycle } = props

  return client.oneOrNone<CountryUpdateRequest>(
    `
    select *
    from public.country_update_request
    where country_iso = $(countryIso)
      and cycle_uuid = $(cycleUuid)
    order by created_at desc
    limit 1
    `,
    { countryIso, cycleUuid: cycle.uuid },
    (row) => Objects.camelize(row)
  )
}
