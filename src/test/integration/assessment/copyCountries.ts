import { vi } from 'vitest'

import { CountryIso } from 'meta/area/countryIso'
import { CountryStatus } from 'meta/area/countryStatus'
import { Assessment } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { Cycle } from 'meta/assessment/cycle'
import { Section } from 'meta/assessment/section'
import { User } from 'meta/user/user'

import { AreaController } from 'server/controller/area'
import { AssessmentController } from 'server/controller/assessment'
import { DescriptionController } from 'server/controller/cycleData/description'
import { TableDataController } from 'server/controller/cycleData/tableData'
import { MetadataController } from 'server/controller/metadata'
import { UserController } from 'server/controller/user'
import { DB } from 'server/db/db'
import { Schemas } from 'server/db/schemas'
import { SocketServer } from 'server/service/socket'

import { initialiseCycle } from 'test/integration/activityLog/initialiseCycle'
import { assessmentCycleName, assessmentParams } from 'test/integration/mock/assessment'
import { descriptionParams } from 'test/integration/mock/description'
import { subSectionParams } from 'test/integration/mock/section'
import { colParams, rowParams, tableParams } from 'test/integration/mock/table'
import { userMockTest } from 'test/integration/mock/user'

const countryIsoCopied: CountryIso = 'AFG'
const countryIsoOther: CountryIso = 'ALB'

type Context = {
  assessment: Assessment
  cycleSource: Cycle
  cycleTarget: Cycle
  schemaSource: string
  schemaTarget: string
  sectionSource: Section
  sectionTarget: Section
  user: User
}

const context = {} as Context

const _getCountryStatus = async (schema: string, countryIso: CountryIso): Promise<string> =>
  DB.oneOrNone(`select status from ${schema}.country where country_iso = $(countryIso)`, { countryIso }, (row) => row?.status)

const _getNodes = async (schema: string, countryIso: CountryIso): Promise<Array<{ uuid: string; value: object }>> =>
  DB.manyOrNone(`select uuid, value from ${schema}.node where country_iso = $(countryIso) order by uuid`, { countryIso })

const _persistSourceNode = async (raw: string): Promise<void> => {
  const { assessment, cycleSource: cycle, user } = context
  const country = await AreaController.getCountry({ assessment, countryIso: countryIsoCopied, cycle })

  await TableDataController.persistNodeValues({
    assessment,
    country,
    cycle,
    nodeUpdates: {
      assessmentName: assessment.props.name,
      countryIso: countryIsoCopied,
      cycleName: cycle.name,
      nodes: [{ colName: colParams.colName, tableName: tableParams.props.name, value: { raw }, variableName: rowParams.variableName }],
    },
    sectionName: subSectionParams(cycle.uuid).props.name,
    user,
  })
}

const _initialiseSource = async (): Promise<void> => {
  const { assessment, cycleSource: cycle, user } = context
  const country = await AreaController.getCountry({ assessment, countryIso: countryIsoCopied, cycle })
  const { name, sectionName, value } = descriptionParams

  await _persistSourceNode('10')
  await DescriptionController.upsertDescription({ assessment, country, cycle, name, sectionName, user, value })
  const published = { ...country, props: { ...country.props, status: CountryStatus.published } }
  await AreaController.updateCountry({ assessment, country: published, cycle, user })
}

const _initialiseTarget = async (): Promise<void> => {
  const { schemaTarget } = context

  await DB.query(
    `
      insert into ${schemaTarget}.country (country_iso, status, props)
      values ($(countryIso), $(status), jsonb_build_object('status', $(status)));
    `,
    { countryIso: countryIsoOther, status: CountryStatus.editing }
  )
}

export default (): void => {
  describe('Copy countries', () => {
    beforeAll(async () => {
      // Mock sockets
      vi.spyOn(SocketServer, 'emitToCountryRooms').mockImplementation((): void => undefined)

      const { name: assessmentName } = assessmentParams.props
      const user = await UserController.getOne({ email: userMockTest.email })
      const assessmentSource = await AssessmentController.getOne({ assessmentName })
      const cycleSource = Assessments.getCycle({ assessment: assessmentSource, cycleName: assessmentCycleName })
      const sectionSource = await initialiseCycle({ assessment: assessmentSource, cycle: cycleSource, user })

      // refresh meta cache to include the table created above
      const { assessment: assessmentMeta } = await AssessmentController.getOneWithCycle({
        assessmentName,
        cycleName: cycleSource.name,
        force: true,
        metaCache: true,
      })

      context.assessment = assessmentMeta
      context.cycleSource = cycleSource
      context.schemaSource = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleSource.name })
      context.sectionSource = sectionSource
      context.user = user
      // before initialising the target: both cycles get a table with the same name
      await _initialiseSource()

      const { assessment, cycle: cycleTarget } = await AssessmentController.createCycle({
        assessment: assessmentMeta,
        options: { name: '2030' },
        user,
      })

      context.assessment = assessment
      context.cycleTarget = cycleTarget
      context.schemaTarget = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleTarget.name })
      context.sectionTarget = await initialiseCycle({ assessment, cycle: cycleTarget, user })

      await _initialiseTarget()
    })

    afterAll(async () => {
      const { assessment, sectionSource, sectionTarget, user } = context
      await MetadataController.removeSection({ assessment, section: sectionSource, user })
      await MetadataController.removeSection({ assessment, section: sectionTarget, user })
      vi.restoreAllMocks()

      // Cycles are cleaned up/removed in assessmentRemove integration test
    })

    test('Expect copy countries to copy the country row and data', async () => {
      const { assessment, cycleSource, cycleTarget, schemaSource, schemaTarget } = context

      await AssessmentController.copyCountries({ assessment, countryISOs: [countryIsoCopied], cycleSource, cycleTarget })

      expect(await _getCountryStatus(schemaTarget, countryIsoCopied)).toBe(CountryStatus.published)
      expect(await _getNodes(schemaTarget, countryIsoCopied)).toEqual(await _getNodes(schemaSource, countryIsoCopied))
      const descriptionsCount = await DB.one(
        `select count(*)::int as count from ${schemaTarget}.descriptions where country_iso = $(countryIso)`,
        { countryIso: countryIsoCopied },
        (row) => row.count
      )
      expect(descriptionsCount).toBe(1)
    })

    test('Expect copy countries to update the country cache', async () => {
      const { assessment, cycleTarget } = context

      const country = await AreaController.getCountry({ assessment, cycle: cycleTarget, countryIso: countryIsoCopied })

      expect(country.props.status).toBe(CountryStatus.published)
    })

    test('Expect copy countries to leave other countries untouched', async () => {
      const { schemaTarget } = context

      expect(await _getCountryStatus(schemaTarget, countryIsoOther)).toBe(CountryStatus.editing)
    })

    test('Expect copy countries to replace the data when copied again', async () => {
      const { assessment, cycleSource, cycleTarget, schemaSource, schemaTarget } = context

      await _persistSourceNode('20')
      await AssessmentController.copyCountries({ assessment, countryISOs: [countryIsoCopied], cycleSource, cycleTarget })

      const nodesTarget = await _getNodes(schemaTarget, countryIsoCopied)
      expect(nodesTarget).toContainEqual(expect.objectContaining({ value: { raw: '20' } }))
      expect(nodesTarget).toEqual(await _getNodes(schemaSource, countryIsoCopied))
    })
  })
}
