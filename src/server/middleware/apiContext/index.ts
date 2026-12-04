import { initContext } from 'server/middleware/apiContext/initContext'
import { validateQueryParams } from 'server/middleware/apiContext/validateQueryParams'
import { validateRouteParam } from 'server/middleware/apiContext/validateRouteParam'

export const ApiContextMiddleware = {
  initContext,
  validateQueryParams,
  validateRouteParam,
}
