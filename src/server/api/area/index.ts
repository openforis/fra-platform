import { Express } from 'express'

import { ApiEndPoint } from 'meta/api/endpoint'

import { AuthMiddleware } from 'server/middleware/auth'

import { getAreas } from './getAreas'
import { requestCountryUpdate } from './requestCountryUpdate'
import { updateCountry } from './updateCountry'
import { updateCountryProp } from './updateCountryProp'

export const AreaApi = {
  init: (express: Express): void => {
    // Country
    express.patch(ApiEndPoint.Area.country(), AuthMiddleware.requireEditCountryProps, updateCountry)
    express.patch(ApiEndPoint.Area.countryProp(), AuthMiddleware.requireEditTableData, updateCountryProp)
    express.post(ApiEndPoint.Area.countryUpdateRequest(), AuthMiddleware.requireRequestCountryUpdate, requestCountryUpdate)
    express.get(ApiEndPoint.Area.areas(), getAreas)
  },
}
