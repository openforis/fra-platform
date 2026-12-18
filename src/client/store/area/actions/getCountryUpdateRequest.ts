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
}

export const getCountryUpdateRequest = createAsyncThunk<CountryUpdateRequest | undefined, Params>(
  'areas/countryUpdateRequest/get',
  async (props) => {
    const { assessmentName, countryIso, cycleName } = props

    const params = { assessmentName, countryIso, cycleName }
    const { data } = await axios.get<CountryUpdateRequest | null>(ApiEndPoint.Area.countryUpdateRequest(), { params })

    return data ?? undefined
  }
)
