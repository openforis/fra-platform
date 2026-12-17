import { createCountryUpdateRequest } from 'client/store/area/actions/createCountryUpdateRequest'
import { getAreas } from 'client/store/area/actions/getAreas'
import { getCountryUpdateRequest } from 'client/store/area/actions/getCountryUpdateRequest'
import { setCountry } from 'client/store/area/actions/setCountry'
import { updateCountry } from 'client/store/area/actions/updateCountry'
import { updateCountryProp } from 'client/store/area/actions/updateCountryProp'

export const AreaActions = {
  createCountryUpdateRequest,
  getAreas,
  getCountryUpdateRequest,
  updateCountry,
  updateCountryProp,
  setCountry,
}
