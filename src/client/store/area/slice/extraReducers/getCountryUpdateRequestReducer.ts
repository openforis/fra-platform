import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { getCountryUpdateRequest } from 'client/store/area/actions/getCountryUpdateRequest'
import { AreaState } from 'client/store/area/state'

export const getCountryUpdateRequestReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(getCountryUpdateRequest.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, countryIso, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName, countryIso], value: payload })
  })
}
