import { createSelector } from '@reduxjs/toolkit'

import { Country } from 'meta/area/country'
import { CountryIso } from 'meta/area/countryIso'
import { CountryUpdateRequestSummary } from 'meta/area/countryUpdateRequest'
import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'

import { RootState } from 'client/store/types'

const getCountries = createSelector(
  [
    (state: RootState) => state.area.countries,
    (_state: RootState, assessmentName: AssessmentName) => assessmentName,
    (_state: RootState, _assessmentName: AssessmentName, cycleName: CycleName) => cycleName,
  ],
  (countries, assessmentName: AssessmentName, cycleName: CycleName) => {
    return countries[assessmentName]?.[cycleName] ?? ({} as Record<CountryIso, Country>)
  }
)

const getCountry = createSelector(
  [getCountries, (_state: RootState, _assessmentName: AssessmentName, _cycleName: CycleName, countryIso: CountryIso) => countryIso],
  (countries, countryIso: CountryIso) => {
    return countries[countryIso]
  }
)

const getCountryUpdateRequest = (
  state: RootState,
  assessmentName: AssessmentName,
  cycleName: CycleName,
  countryIso: CountryIso
): CountryUpdateRequestSummary | undefined => state.area.countriesUpdateRequest[assessmentName]?.[cycleName]?.[countryIso]

const getRegionGroups = createSelector(
  [
    (state: RootState) => state.area.regionGroups,
    (_state: RootState, assessmentName: AssessmentName) => assessmentName,
    (_state: RootState, _assessmentName: AssessmentName, cycleName: CycleName) => cycleName,
  ],
  (regionGroups, assessmentName, cycleName: CycleName) => {
    return regionGroups[assessmentName]?.[cycleName] ?? {}
  }
)

const isUpdatingCountry = createSelector(
  (state: RootState) => state.area,
  (areaState) => areaState.updatingCountry
)

export const AreaSelectors = {
  getCountries,
  getCountry,
  getCountryUpdateRequest,
  getRegionGroups,
  isUpdatingCountry,
}
