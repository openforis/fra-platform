import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest, CountryUpdateRequestStatus } from 'meta/area/countryUpdateRequest'
import { Cycle } from 'meta/assessment/cycle'
import { User } from 'meta/user/user'
import { Objects } from 'utils/objects'

import { BaseProtocol, DB } from 'server/db/db'

type Props = {
  countryIso: CountryIso
  cycle: Cycle
  message: string
  status: CountryUpdateRequestStatus
  user: User
}

// Each country has maximum of a single pending update
export const updatePending = async (props: Props, client: BaseProtocol = DB): Promise<CountryUpdateRequest> => {
  const { countryIso, cycle, message, status, user } = props

  return client.one<CountryUpdateRequest>(
    `
    update public.country_update_request
    set status = $(status),
        user_uuid_handler = $(userUuid),
        message_handler = $(message),
        handled_at = now()
    where country_iso = $(countryIso)
      and cycle_uuid = $(cycleUuid)
      and status = $(pending)
    returning *
    `,
    { countryIso, cycleUuid: cycle.uuid, message, pending: CountryUpdateRequestStatus.pending, status, userUuid: user.uuid },
    (row) => Objects.camelize(row)
  )
}
