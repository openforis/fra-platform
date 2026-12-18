import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { Cycle } from 'meta/assessment/cycle'
import { User } from 'meta/user/user'
import { Objects } from 'utils/objects'

import { BaseProtocol, DB } from 'server/db/db'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
  message: string
  user: User
}

export const create = async (props: Props, client: BaseProtocol = DB): Promise<CountryUpdateRequest> => {
  const { countryIso, cycle, message, user } = props

  return client.one<CountryUpdateRequest>(
    `
    insert into public.country_update_request (country_iso, cycle_uuid, user_uuid_requester, message_requester)
    values ($(countryIso), $(cycleUuid), $(userUuid), $(message))
    returning *
    `,
    { countryIso, cycleUuid: cycle.uuid, message, userUuid: user.uuid },
    (row) => Objects.camelize(row)
  )
}
