import { createAsyncThunk } from '@reduxjs/toolkit'

import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestStatus, CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'

type Params = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  cycleName: CycleName
  message: string
}

// TODO: replace the mock data with the API request
export const requestCountryUpdate = createAsyncThunk<CountryUpdateRequestSummary, Params>('areas/countryUpdate/request', async () => {
  return { status: CountryUpdateRequestStatus.pending }
})
