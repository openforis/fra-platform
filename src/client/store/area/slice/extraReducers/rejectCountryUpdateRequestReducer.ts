import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { rejectCountryUpdateRequest } from 'client/store/area/actions/rejectCountryUpdateRequest'
import { AreaState } from 'client/store/area/state'

export const rejectCountryUpdateRequestReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(rejectCountryUpdateRequest.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, countryIso, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName, countryIso], value: payload })
  })
}
