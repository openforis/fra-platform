import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { createCountryUpdateRequest } from 'client/store/area/actions/createCountryUpdateRequest'
import { AreaState } from 'client/store/area/state'

export const createCountryUpdateRequestReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(createCountryUpdateRequest.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, countryIso, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName, countryIso], value: payload })
  })
}
