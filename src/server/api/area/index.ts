import { Express } from 'express'

import { ApiEndPoint } from 'meta/api/endpoint'

import { AuthMiddleware } from 'server/middleware/auth'

import { approveCountryUpdateRequest } from './approveCountryUpdateRequest'
import { getAreas } from './getAreas'
import { getCountryUpdateRequest } from './getCountryUpdateRequest'
import { rejectCountryUpdateRequest } from './rejectCountryUpdateRequest'
import { requestCountryUpdate } from './requestCountryUpdate'
import { updateCountry } from './updateCountry'
import { updateCountryProp } from './updateCountryProp'

export const AreaApi = {
  init: (express: Express): void => {
    // Country
    express.patch(ApiEndPoint.Area.country(), AuthMiddleware.requireEditCountryProps, updateCountry)
    express.patch(ApiEndPoint.Area.countryProp(), AuthMiddleware.requireEditTableData, updateCountryProp)
    express.get(ApiEndPoint.Area.countryUpdateRequest(), AuthMiddleware.requireViewCountryUpdateRequest, getCountryUpdateRequest)
    express.post(ApiEndPoint.Area.countryUpdateRequest(), AuthMiddleware.requireRequestCountryUpdate, requestCountryUpdate)
    express.post(
      ApiEndPoint.Area.countryUpdateRequestApprove(),
      AuthMiddleware.requireHandleCountryUpdateRequest,
      approveCountryUpdateRequest
    )
    express.post(
      ApiEndPoint.Area.countryUpdateRequestReject(),
      AuthMiddleware.requireHandleCountryUpdateRequest,
      rejectCountryUpdateRequest
    )
    express.get(ApiEndPoint.Area.areas(), getAreas)
  },
}
