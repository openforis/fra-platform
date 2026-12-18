import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { requestCountryUpdate } from 'client/store/area/actions/requestCountryUpdate'
import { AreaState } from 'client/store/area/state'

export const requestCountryUpdateReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(requestCountryUpdate.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, countryIso, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName, countryIso], value: payload })
  })
}
