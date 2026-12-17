import { createAsyncThunk } from '@reduxjs/toolkit'

import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestStatus, CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'

type Params = {
  assessmentName: AssessmentName
  cycleName: CycleName
}

type Returned = Partial<Record<CountryIso, CountryUpdateRequestSummary>>
// Example API response:
// {
//   "FIN": { "status": "pending" },
//   "ITA": { "status": "rejected" }
// }

const mockCountryISOs: Array<CountryIso> = ['FIN', 'ITA', 'CHN', 'X01', 'X02']

const _mockData = (): Returned => {
  return mockCountryISOs.reduce<Returned>((acc, countryIso) => {
    return { ...acc, [countryIso]: { status: CountryUpdateRequestStatus.pending } }
  }, {})
}

// TODO: replace the mock data with the API request
export const getCountriesUpdateRequest = createAsyncThunk<Returned, Params>('areas/countriesUpdateRequest/get', async () => {
  return _mockData()
})
