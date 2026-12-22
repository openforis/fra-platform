import { Response } from 'express'

import { CountryRequest } from 'meta/api/request/country'

import { AreaController } from 'server/controller/area'
import Requests from 'server/utils/requests'

export const approveCountryUpdateRequest = async (req: CountryRequest<never, { message: string }>, res: Response): Promise<void> => {
  try {
    const { countryIso } = req.query
    const { message } = req.body
    const { assessment, cycle } = req.context
    const user = Requests.getUser(req)

    const countryUpdateRequest = await AreaController.approveCountryUpdateRequest({ assessment, countryIso, cycle, message, user })

    Requests.send(res, countryUpdateRequest)
  } catch (e) {
    Requests.sendErr(res, e)
  }
}
