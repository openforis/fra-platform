import { Assessment, AssessmentNames } from 'meta/assessment/assessment'
import { ColName } from 'meta/assessment/col'
import { Cycle, CycleName } from 'meta/assessment/cycle'
import { CycleNames } from 'meta/assessment/cycle/names'
import { SectionNames } from 'meta/assessment/section'
import { TableNames } from 'meta/assessment/table'
import { VariableName } from 'meta/assessment/variable'
import { DimensionName } from 'meta/measurement/dimension'
import { Dimensions } from 'meta/measurement/dimensions'
import { MeasureName } from 'meta/measurement/measure'
import { Measures } from 'meta/measurement/measures'
import { Promises } from 'utils/promises'

import { CacheController } from 'server/cache/controller'
import { AssessmentController } from 'server/controller/assessment'
import { BaseProtocol } from 'server/db/db'
import { Schemas } from 'server/db/schemas'
import { Logger } from 'server/utils/logger'

const assessmentName = AssessmentNames.fra
const schemaName = Schemas.getSchemaAssessment({ assessmentName })
const cycleNames: Array<CycleName> = [CycleNames._2025, CycleNames.latest, CycleNames.latest2]
const sectionName = SectionNames.nonWoodForestProductsRemovals
const tableName = TableNames.nonWoodForestProductsRemovals
const columnsExport: Array<ColName> = [
  'product_name',
  'key_species',
  'quantity',
  'unit',
  'value',
  'currency',
  'category',
]
const variableNames: Array<VariableName> = [
  'product_1',
  'product_2',
  'product_3',
  'product_4',
  'product_5',
  'product_6',
  'product_7',
  'product_8',
  'product_9',
  'product_10',
  'all_other_plant_products',
  'all_other_animal_products',
]

const convertSectionDataExportPerCycle = async (
  props: { assessments: Array<Assessment> },
  client: BaseProtocol
): Promise<void> => {
  const { assessments } = props

  await Promises.each(assessments, async (assessment) => {
    const { name } = assessment.props
    const sectionCount = await client.result(
      `
        update ${Schemas.getSchemaAssessment({ assessmentName: name })}.section s
        set props = jsonb_set(
          s.props,
          '{dataExport}',
          (select coalesce(jsonb_object_agg(c.cycle_uuid, s.props -> 'dataExport'), '{}'::jsonb)
           from jsonb_array_elements_text(s.props -> 'cycles') as c(cycle_uuid))
        )
        where jsonb_typeof(s.props -> 'dataExport') = 'boolean'
      `,
      [],
      (result) => result.rowCount
    )
    Logger.info(`step-nwfp-explorer: ${name}: ${sectionCount} sections converted to per cycle dataExport`)
  })
}

const updateNWFPDataExport = async (props: { cycles: Array<Cycle> }, client: BaseProtocol): Promise<void> => {
  const { cycles } = props

  await Promises.each(cycles, (cycle) =>
    client.query(
      `
        update ${schemaName}.section s
        set props = jsonb_set(
          s.props,
          '{dataExport}',
          coalesce(s.props -> 'dataExport', '{}'::jsonb) || jsonb_build_object($(cycleUuid), true)
        )
        where s.props ->> 'name' = $(sectionName)
      `,
      { cycleUuid: cycle.uuid, sectionName }
    )
  )
}

const updateNWFPColumnsExport = async (props: { cycles: Array<Cycle> }, client: BaseProtocol): Promise<void> => {
  const { cycles } = props

  await Promises.each(cycles, (cycle) =>
    client.query(
      `
        update ${schemaName}."table" t
        set props = jsonb_set(
          t.props,
          '{columnsExport}',
          coalesce(t.props -> 'columnsExport', '{}'::jsonb) || jsonb_build_object($(cycleUuid), $(columnsExport)::jsonb)
        )
        where t.props ->> 'name' = $(tableName)
      `,
      { columnsExport: JSON.stringify(columnsExport), cycleUuid: cycle.uuid, tableName }
    )
  )
}

const createMeasures = async (client: BaseProtocol): Promise<void> => {
  const measureNames = variableNames.map<MeasureName>((variableName) =>
    Measures.variableNameToMeasureName(tableName, variableName)
  )

  const measureCount = await client.result(
    `
      insert into measurement.measure (name)
      select unnest($(measureNames)::text[])
      on conflict (name) do nothing
    `,
    { measureNames },
    (result) => result.rowCount
  )
  Logger.info(`step-nwfp-explorer: ${measureCount} measures created`)
}

const createDimensions = async (client: BaseProtocol): Promise<void> => {
  const dimensionNames = columnsExport.map<DimensionName>((columnName) =>
    Dimensions.columnNameToDimensionName(tableName, columnName)
  )

  const dimensionCount = await client.result(
    `
      insert into measurement.dimension (name)
      select unnest($(dimensionNames)::text[])
      on conflict (name) do nothing
    `,
    { dimensionNames },
    (result) => result.rowCount
  )
  Logger.info(`step-nwfp-explorer: ${dimensionCount} dimensions created`)
}

export default async (client: BaseProtocol): Promise<void> => {
  const assessments = await AssessmentController.getAll({}, client)
  const assessmentFra = await AssessmentController.getOne({ assessmentName }, client)
  const cycles = assessmentFra.cycles.filter((cycle) => cycleNames.includes(cycle.name))

  await client.tx(async (t) => {
    await convertSectionDataExportPerCycle({ assessments }, t)
    await updateNWFPDataExport({ cycles }, t)
    await updateNWFPColumnsExport({ cycles }, t)
    await createMeasures(t)
    await createDimensions(t)
  })

  await Promises.each(assessments, (assessment) => CacheController.generateMetadata({ assessment }, client))
  await Promise.all(
    cycles.map<Promise<void>>((cycle) =>
      CacheController.generateExplorerMetadata({ assessment: assessmentFra, cycle }, client)
    )
  )
}
