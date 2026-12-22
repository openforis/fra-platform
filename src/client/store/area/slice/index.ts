import { createSlice } from '@reduxjs/toolkit'

import { approveCountryUpdateRequestReducer } from 'client/store/area/slice/extraReducers/approveCountryUpdateRequestReducer'
import { getAreasReducer } from 'client/store/area/slice/extraReducers/getAreasReducer'
import { getCountryUpdateRequestReducer } from 'client/store/area/slice/extraReducers/getCountryUpdateRequestReducer'
import { rejectCountryUpdateRequestReducer } from 'client/store/area/slice/extraReducers/rejectCountryUpdateRequestReducer'
import { requestCountryUpdateReducer } from 'client/store/area/slice/extraReducers/requestCountryUpdateReducer'
import { setCountryReducer } from 'client/store/area/slice/extraReducers/setCountryReducer'
import { updateCountryPropReducer } from 'client/store/area/slice/extraReducers/updateCountryPropReducer'
import { updateNodeValuesReducer } from 'client/store/area/slice/extraReducers/updateNodeValuesReducer'
import { initialState } from 'client/store/area/state'

import { AreaSliceName } from './name'

export const AreaSlice = createSlice({
  name: AreaSliceName,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    approveCountryUpdateRequestReducer(builder)
    getAreasReducer(builder)
    getCountryUpdateRequestReducer(builder)
    rejectCountryUpdateRequestReducer(builder)
    requestCountryUpdateReducer(builder)
    // updateCountryReducer(builder) // uncomment this if you need to edit other than status and handle the response
    updateCountryPropReducer(builder)
    setCountryReducer(builder)
    updateNodeValuesReducer(builder)
  },
})
