import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { getCountriesUpdateRequest } from 'client/store/area/actions/getCountriesUpdateRequest'
import { AreaState } from 'client/store/area/state'

export const getCountriesUpdateRequestReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(getCountriesUpdateRequest.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName], value: payload })
  })
}
