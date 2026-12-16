import { Country } from 'meta/area/country'
import { ActivityLogMessage } from 'meta/assessment/activityLog'
import { ActivityLogCyclePublish } from 'meta/assessment/activityLog/assessment'
import { ActivityLogTarget } from 'meta/assessment/activityLog/target'
import { Assessment } from 'meta/assessment/assessment'
import { Cycle, CycleStatus } from 'meta/assessment/cycle'
import { CycleType } from 'meta/assessment/cycle/cycle'
import { Cycles } from 'meta/assessment/cycles'
import { User } from 'meta/user/user'
import { Promises } from 'utils/promises'

import { CacheController } from 'server/cache/controller'
import { AreaRedisRepository } from 'server/cache/repository/area'
import { AssessmentRedisRepository } from 'server/cache/repository/assessment'
import { cloneMetadata } from 'server/controller/assessment/cloneCycle/_cloneMetadata'
import { createCycle } from 'server/controller/assessment/createCycle'
import { TableDataController } from 'server/controller/cycleData/tableData'
import { BaseProtocol, DB } from 'server/db/db'
import { CountryRepository } from 'server/db/repository/assessmentCycle/country'
import { CycleRepository } from 'server/db/repository/assessmentCycle/cycle'
import { ActivityLogDb, ActivityLogRepository } from 'server/db/repository/public/activityLog'

type Props = {
  assessment: Assessment
  cycle: Cycle
  user: User
}

type Returned = {
  assessment: Assessment
  countries: Array<Country>
  cycle: Cycle
}

const layers: Array<{ status: CycleStatus; suffix: string; type: CycleType }> = [
  { status: CycleStatus.draft, suffix: 'update', type: CycleType.update },
  { status: CycleStatus.draft, suffix: 'new_update', type: CycleType.newUpdate },
]

const _createLayers = async (props: Props, client: BaseProtocol): Promise<void> => {
  const { assessment, cycle, user } = props
  const { name: assessmentName } = assessment.props

  const layerCycles: Array<Cycle> = []
  await Promises.each(layers, async ({ status, suffix, type }) => {
    const name = `${cycle.name}_${suffix}`
    const options = { name, props: { ndp: cycle.props.ndp, status, type }, uuidSource: cycle.uuid }
    const { cycle: layer } = await createCycle({ assessment, options, user }, client)
    layerCycles.push(layer)
  })

  const assessmentUpdated = await AssessmentRedisRepository.getOne({ assessmentName, force: true }, client)
  await Promises.each(layerCycles, async (layer) => {
    await cloneMetadata({ assessment: assessmentUpdated, cycleSource: cycle, cycleTarget: layer }, client)
    await TableDataController.refreshViews({ assessment: assessmentUpdated, cycle: layer }, client)
    await CacheController.generateMetadata({ assessment: assessmentUpdated }, client)
  })

  await CacheController.generateMetaCache({}, client)
}

export const publishCycle = async (props: Props, client: BaseProtocol = DB): Promise<Returned> => {
  const { assessment, cycle, user } = props

  // Return early if trying to publish cycle more than once
  if (Cycles.isPublished(cycle)) return { assessment, countries: [], cycle }

  return client.tx(async (t) => {
    const datePublished = new Date(Date.now()).toISOString()

    cycle.props.status = CycleStatus.published
    cycle.props.datePublished = datePublished
    await CycleRepository.update({ cycle }, t)
    // Update Assessment cache
    await AssessmentRedisRepository.getAssessmentsMap({ force: true }, t)

    // Update countries db
    const publishedCountries = await CountryRepository.publishAllAccepted({ assessment, cycle, datePublished }, t)

    // Update countries cache
    await Promise.all(assessment.cycles.map((c) => AreaRedisRepository.getCountriesMap({ assessment, cycle: c, force: true }, t)))

    // Activity log cycle
    const activityLog: ActivityLogCyclePublish = {
      target: cycle,
      section: 'cycle',
      message: ActivityLogMessage.cyclePublish,
      user,
    }
    await ActivityLogRepository.insertActivityLog({ activityLog, assessment, cycle }, t)

    // Activity log for all published countries
    const activityLogs = publishedCountries.map<ActivityLogDb<ActivityLogTarget<ActivityLogMessage.assessmentStatusUpdate>>>(
      (country: Country) => {
        const message = ActivityLogMessage.assessmentStatusUpdate
        const target = { status: country.props.status }
        return {
          assessment_uuid: assessment.uuid,
          cycle_uuid: cycle.uuid,
          country_iso: country.countryIso,
          section: 'assessment',
          message,
          target,
          user_id: user.id,
        }
      }
    )
    await ActivityLogRepository.massiveInsert({ activityLogs }, t)

    // Create cycle layers on publish
    await _createLayers({ assessment, cycle, user }, t)

    const { name: assessmentName } = assessment.props
    const { name: cycleName } = cycle
    return {
      ...(await AssessmentRedisRepository.getOneWithCycle({ assessmentName, cycleName }, t)),
      countries: publishedCountries,
    }
  })
}
