import { Country, RecordCountries } from 'meta/area/country'
import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'
import { RecordAssessmentCycles } from 'meta/assessment/assessment'

export interface AreaState {
  countries: RecordAssessmentCycles<RecordCountries>
  countriesUpdateRequest: RecordAssessmentCycles<Record<CountryIso, CountryUpdateRequestSummary>>
  regionGroups: RecordAssessmentCycles<Array<Country>>
  updatingCountry: boolean
}

export const initialState: AreaState = {
  countries: {},
  countriesUpdateRequest: {},
  regionGroups: {},
  updatingCountry: false,
}
