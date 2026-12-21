import { create } from 'server/db/repository/public/countryUpdateRequest/create'
import { getLast } from 'server/db/repository/public/countryUpdateRequest/getLast'
import { updatePending } from 'server/db/repository/public/countryUpdateRequest/updatePending'

export const CountryUpdateRequestRepository = {
  create,
  getLast,
  updatePending,
}
