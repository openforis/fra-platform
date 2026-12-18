import { Response } from 'express'

import { CountryRequest } from 'meta/api/request/country'

import { AreaController } from 'server/controller/area'
import Requests from 'server/utils/requests'

export const getCountryUpdateRequest = async (req: CountryRequest, res: Response): Promise<void> => {
  try {
    const { countryIso } = req.query
    const { cycle } = req.context

    const countryUpdateRequest = await AreaController.getCountryUpdateRequest({ countryIso, cycle })

    Requests.sendOk(res, countryUpdateRequest)
  } catch (e) {
    Requests.sendErr(res, e)
  }
}
