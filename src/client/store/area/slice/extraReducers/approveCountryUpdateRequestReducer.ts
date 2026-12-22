import { ActionReducerMapBuilder } from '@reduxjs/toolkit'

import { Objects } from 'utils/objects'

import { approveCountryUpdateRequest } from 'client/store/area/actions/approveCountryUpdateRequest'
import { AreaState } from 'client/store/area/state'

export const approveCountryUpdateRequestReducer = (builder: ActionReducerMapBuilder<AreaState>): void => {
  builder.addCase(approveCountryUpdateRequest.fulfilled, (state, { meta, payload }) => {
    const { assessmentName, countryIso, cycleName } = meta.arg

    Objects.setInPath({ obj: state, path: ['countriesUpdateRequest', assessmentName, cycleName, countryIso], value: payload })
  })
}
