import { AreaRedisRepository } from 'server/cache/repository/area'
import { CountrySummaryRepository } from 'server/db/repository/assessmentCycle/countrySummary'
import { CountryUpdateRequestRepository } from 'server/db/repository/public/countryUpdateRequest'

import { approveCountryUpdateRequest } from './approveCountryUpdateRequest'
import { rejectCountryUpdateRequest } from './rejectCountryUpdateRequest'
import { requestCountryUpdate } from './requestCountryUpdate'
import { updateCountry } from './updateCountry'

export const AreaController = {
  approveCountryUpdateRequest,
  getCountries: AreaRedisRepository.getManyCountries,
  getCountriesMap: AreaRedisRepository.getCountriesMap,
  getCountry: AreaRedisRepository.getOneCountry,
  getCountrySummaries: CountrySummaryRepository.getMany,
  getCountrySummariesCount: CountrySummaryRepository.getCount,
  getCountryUpdateRequest: CountryUpdateRequestRepository.getLast,
  getRegionGroups: AreaRedisRepository.getManyRegionGroups,
  rejectCountryUpdateRequest,
  requestCountryUpdate,
  updateCountry,
}
