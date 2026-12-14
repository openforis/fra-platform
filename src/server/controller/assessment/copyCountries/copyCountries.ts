import { CacheController } from 'server/cache/controller'
import { AreaRedisRepository } from 'server/cache/repository/area'
import { cloneValidations } from 'server/controller/assessment/cloneCycle/_cloneValidations'
import { _copyAreas } from 'server/controller/assessment/copyCountries/_copyAreas'
import { _copyData } from 'server/controller/assessment/copyCountries/_copyData'
import { CopyProps } from 'server/controller/assessment/copyCountries/types'
import { BaseProtocol, DB } from 'server/db/db'

/**
 * Replaces the countries in cycleTarget with cycleSource country:
 * - country row (status included) and data.
 * Messages, user roles and activity logs are not copied.
 */
export const copyCountries = async (props: CopyProps, client: BaseProtocol = DB): Promise<void> => {
  const { assessment, countryISOs, cycleTarget } = props

  return client.tx(async (t) => {
    await _copyAreas(props, t)
    await _copyData(props, t)

    // update cache
    await cloneValidations(props, t)
    await CacheController.generateData({ assessment, countryISOs, cycle: cycleTarget }, t)
    // countries lastPublishedInfo depends on all cycles
    await Promise.all(
      assessment.cycles.flatMap((cycle) =>
        countryISOs.map((countryIso) => AreaRedisRepository.getOneCountry({ assessment, cycle, countryIso, force: true }, t))
      )
    )
  })
}
