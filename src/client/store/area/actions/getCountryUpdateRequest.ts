import { createAsyncThunk } from '@reduxjs/toolkit'

import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestStatus, CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'

type Params = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  cycleName: CycleName
}

type Returned = CountryUpdateRequestSummary | undefined
// Example API response:
// { "status": "pending" }

const mockCountryISOs: Array<CountryIso> = ['ITA', 'CHN', 'X01', 'X02']

const _mockData = (countryIso: CountryIso): Returned => {
  if (!mockCountryISOs.includes(countryIso)) return undefined
  return { status: CountryUpdateRequestStatus.pending }
}

// TODO: replace the mock data with the API request
export const getCountryUpdateRequest = createAsyncThunk<Returned, Params>('areas/countryUpdateRequest/get', async (props) => {
  return _mockData(props.countryIso)
})
