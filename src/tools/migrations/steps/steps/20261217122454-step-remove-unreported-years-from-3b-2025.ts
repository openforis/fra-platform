import { AssessmentNames } from 'meta/assessment/assessment'
import { ColName } from 'meta/assessment/col'
import { Cycle } from 'meta/assessment/cycle'
import { CycleNames } from 'meta/assessment/cycle/names'
import { TableNames } from 'meta/assessment/table'
import { Promises } from 'utils/promises'

import { CacheController } from 'server/cache/controller'
import { AssessmentController } from 'server/controller/assessment'
import { BaseProtocol } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

const assessmentName = AssessmentNames.fra
const schemaName = Schemas.getSchemaAssessment({ assessmentName })
const tableName = TableNames.forestAreaWithinProtectedAreas
// Reported only in 2020
const yearsToExclude: Array<ColName> = ['2016', '2017', '2018', '2019']

export default async (client: BaseProtocol): Promise<void> => {
  const assessment = await AssessmentController.getOne({ assessmentName }, client)
  const skip = (cycle: Cycle): boolean => cycle.name !== CycleNames._2020
  const cycles = assessment.cycles.filter(skip)

  await Promises.each(cycles, (cycle) =>
    client.query(
      `
        update ${schemaName}."table" t
        set props = jsonb_set(
          t.props,
          array['columnsExport', $(cycleUuid)],
          (t.props -> 'columnsExport' -> $(cycleUuid)) - $(yearsToExclude)::text[]
        )
        where t.props ->> 'name' = $(tableName)
      `,
      { cycleUuid: cycle.uuid, tableName, yearsToExclude }
    )
  )

  await CacheController.generateMetadata({ assessment }, client)
  await Promises.each(cycles, (cycle) => CacheController.generateExplorerMetadata({ assessment, cycle }, client))
}
