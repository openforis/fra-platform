import { NextFunction, Request, Response } from 'express'

import { _getInvalidQueryParamError } from 'server/middleware/apiContext/validateQueryParams/_getInvalidQueryParamError'
import { validators } from 'server/middleware/apiContext/validateQueryParams/validators'

// registered with express.param in api.ts
// route params (e.g. .../:uuid/..) are only populated after a route match
export const validateRouteParam = async (
  req: Request,
  _: Response,
  next: NextFunction,
  value: string,
  paramName: string
): Promise<void> => {
  try {
    const params = { ...req.params, ...req.query, ...req.body } as Record<string, string | Array<string>>
    const isValid = await validators[paramName](value, params)
    if (!isValid) throw _getInvalidQueryParamError(paramName, value)
    next()
  } catch (error) {
    next(error)
  }
}
