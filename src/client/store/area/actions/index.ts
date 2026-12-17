import { getAreas } from 'client/store/area/actions/getAreas'
import { getCountriesUpdateRequest } from 'client/store/area/actions/getCountriesUpdateRequest'
import { setCountry } from 'client/store/area/actions/setCountry'
import { updateCountry } from 'client/store/area/actions/updateCountry'
import { updateCountryProp } from 'client/store/area/actions/updateCountryProp'

export const AreaActions = {
  getAreas,
  getCountriesUpdateRequest,
  updateCountry,
  updateCountryProp,
  setCountry,
}
