import { CountryIso } from 'meta/area/countryIso'
import { CountryStatus } from 'meta/area/countryStatus'
import { Assessment } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { Cycle, CycleStatus } from 'meta/assessment/cycle'
import { CycleType } from 'meta/assessment/cycle/cycle'
import { Section } from 'meta/assessment/section'
import { User } from 'meta/user/user'

import { AssessmentController } from 'server/controller/assessment'
import { MetadataController } from 'server/controller/metadata'
import { UserController } from 'server/controller/user'
import { DB } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

import { initialiseCycle } from 'test/integration/activityLog/initialiseCycle'
import { assessmentParams } from 'test/integration/mock/assessment'
import { tableParams } from 'test/integration/mock/table'
import { userMockTest } from 'test/integration/mock/user'

const countryIsoAccepted: CountryIso = 'AFG'

const layers: Array<{ cycleName: string; status: CycleStatus; type: CycleType }> = [
  { cycleName: '2035_update', status: CycleStatus.draft, type: CycleType.update },
  { cycleName: '2035_new_update', status: CycleStatus.draft, type: CycleType.newUpdate },
]

type Context = {
  assessment: Assessment
  cycle: Cycle
  section: Section
  user: User
}

const context = {} as Context

// Cannot publish a cycle without accepted country
const _insertAcceptedCountry = async (assessment: Assessment, cycle: Cycle): Promise<void> => {
  const schema = Schemas.getSchemaAssessmentCycle({ assessmentName: assessment.props.name, cycleName: cycle.name })
  await DB.query(
    `insert into ${schema}.country (country_iso, status, props) values ($(countryIso), $(status), jsonb_build_object('status', $(status)))`,
    { countryIso: countryIsoAccepted, status: CountryStatus.accepted }
  )
}

const _countCountries = async (cycle: Cycle): Promise<number> => {
  const schema = Schemas.getSchemaAssessmentCycle({ assessmentName: context.assessment.props.name, cycleName: cycle.name })
  return DB.one(`select count(*)::int as count from ${schema}.country`, [], (row) => row.count)
}

const _isTableInCycle = async (cycle: Cycle): Promise<boolean> => {
  const schema = Schemas.getSchemaAssessment({ assessmentName: context.assessment.props.name })
  return DB.one(
    `select exists (select from ${schema}."table" t where t.props ->> 'name' = $(tableName) and t.props -> 'cycles' ? $(cycleUuid))`,
    { cycleUuid: cycle.uuid, tableName: tableParams.props.name },
    (row) => row.exists
  )
}

export default (): void => {
  describe('Publish cycle', () => {
    beforeAll(async () => {
      const user = await UserController.getOne({ email: userMockTest.email })
      const assessmentBase = await AssessmentController.getOne({ assessmentName: assessmentParams.props.name })

      // the base cycle and its layers are removed in the assessmentRemove test
      const { assessment, cycle } = await AssessmentController.createCycle({ assessment: assessmentBase, options: { name: '2035' }, user })
      const section = await initialiseCycle({ assessment, cycle, user })

      await _insertAcceptedCountry(assessment, cycle)

      const published = await AssessmentController.publishCycle({ assessment, cycle, user })

      context.assessment = published.assessment
      context.cycle = published.cycle
      context.section = section
      context.user = user
    })

    afterAll(async () => {
      const { assessment, section, user } = context
      await MetadataController.removeSection({ assessment, section, user })
    })

    test.each(layers)('Expect publish cycle to create the $type layer', async ({ cycleName, status, type }) => {
      const { assessment, cycle } = context

      const layer = Assessments.getCycle({ assessment, cycleName })

      expect(layer.props.type).toBe(type)
      expect(layer.props.status).toBe(status)
      expect(layer.cycleUuidSource).toBe(cycle.uuid)
      // Countries not copied
      // Tables (metadata etc) copied
      expect(await _countCountries(layer)).toBe(0)
      expect(await _isTableInCycle(layer)).toBe(true)
    })

    test('Expect publish cycle to skip an already published cycle', async () => {
      const { assessment, cycle, user } = context

      // Can't publish twice the same cycle
      await AssessmentController.publishCycle({ assessment, cycle, user })

      const { cycles } = await AssessmentController.getOne({ assessmentName: assessment.props.name })
      expect(cycles).toHaveLength(assessment.cycles.length)
    })
  })
}
