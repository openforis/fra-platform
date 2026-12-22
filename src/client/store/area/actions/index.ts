import { approveCountryUpdateRequest } from 'client/store/area/actions/approveCountryUpdateRequest'
import { getAreas } from 'client/store/area/actions/getAreas'
import { getCountryUpdateRequest } from 'client/store/area/actions/getCountryUpdateRequest'
import { rejectCountryUpdateRequest } from 'client/store/area/actions/rejectCountryUpdateRequest'
import { requestCountryUpdate } from 'client/store/area/actions/requestCountryUpdate'
import { setCountry } from 'client/store/area/actions/setCountry'
import { updateCountry } from 'client/store/area/actions/updateCountry'
import { updateCountryProp } from 'client/store/area/actions/updateCountryProp'

export const AreaActions = {
  approveCountryUpdateRequest,
  getAreas,
  getCountryUpdateRequest,
  rejectCountryUpdateRequest,
  requestCountryUpdate,
  updateCountry,
  updateCountryProp,
  setCountry,
}
