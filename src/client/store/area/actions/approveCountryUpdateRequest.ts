import { createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

import { ApiEndPoint } from 'meta/api/endpoint'
import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'

type Params = {
  assessmentName: AssessmentName
  countryIso: CountryIso
  cycleName: CycleName
  message: string
}

export const approveCountryUpdateRequest = createAsyncThunk<CountryUpdateRequest, Params>(
  'areas/countryUpdateRequest/approve',
  async (props) => {
    const { assessmentName, countryIso, cycleName, message } = props

    const params = { assessmentName, countryIso, cycleName }
    const { data } = await axios.post(ApiEndPoint.Area.countryUpdateRequestApprove(), { message }, { params })
    return data
  }
)
