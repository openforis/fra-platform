import '../scriptInit'

import pgPromise from 'pg-promise'

import { Assessment, AssessmentNames } from 'meta/assessment/assessment'
import { Assessments } from 'meta/assessment/assessments'
import { ColName } from 'meta/assessment/col'
import { TableName } from 'meta/assessment/table'
import { VariableName } from 'meta/assessment/variable'
import { Dimensions } from 'meta/measurement/dimensions'
import { MeasureName } from 'meta/measurement/measure'
import { Measures } from 'meta/measurement/measures'
import { SystemOfMeasurementName, systemsOfMeasurement } from 'meta/measurement/systemOfMeasurement'
import { UUID } from 'meta/uuid/uuid'
import { Objects } from 'utils/objects'
import { ToolsUtils } from 'tools/utils/toolsUtils'

import { CacheController } from 'server/cache/controller'
import { AssessmentController } from 'server/controller/assessment'
import { BaseProtocol, DB } from 'server/db/db'
import { SystemOfMeasurementRepository } from 'server/db/repository/measurement/systemOfMeasurement'
import { Schemas } from 'server/db/schemas'

const client: BaseProtocol = DB

type Props = {
  assessment: Assessment
  excludedVariableNames?: Array<VariableName>
  systemOfMeasurementName: SystemOfMeasurementName | null // null -> no system of measurement
  tableNames: Array<TableName>
}

const _createMeasuresAndDimensionsForTables = async (props: Props): Promise<void> => {
  const { assessment, excludedVariableNames = [], systemOfMeasurementName, tableNames } = props

  if (Objects.isEmpty(tableNames)) return

  const { name: assessmentName } = assessment.props
  const schemaAssessment = Schemas.getSchemaAssessment({ assessmentName })

  const systemOfMeasurementUuid = systemOfMeasurementName
    ? (await SystemOfMeasurementRepository.getOne({ systemOfMeasurementName }, client))?.uuid
    : null

  // 1. Migrate area based measures
  const variableNames = await client.map<{ tableName: TableName; variableName: VariableName }>(
    `
    select distinct t.props ->> 'name' as table_name, r.props ->> 'variableName' AS variable_name
    from ${schemaAssessment}.row r
    join ${schemaAssessment}."table" t
      on t.uuid = r.table_uuid
    where t.props ->> 'name' in ($1:csv)
      and r.props ->> 'variableName' is not null
      and r.props ->> 'variableName' <> ''
    `,
    [tableNames],
    (res) => Objects.camelize(res)
  )

  const measures = variableNames.reduce<Array<{ name: MeasureName | VariableName; system_uuid: UUID | null }>>(
    (acc, { tableName, variableName }) => {
      if (excludedVariableNames.includes(variableName)) return acc
      const name = Measures.variableNameToMeasureName(tableName, variableName)
      acc.push({ name, system_uuid: systemOfMeasurementUuid })
      return acc
    },
    []
  )

  const pgp = pgPromise()
  const measureColumns = [
    { name: 'name', prop: 'name' },
    { name: 'system_uuid', prop: 'system_uuid' },
  ]
  const measureTable = { table: 'measure', schema: 'measurement' }
  const measuresColumnSet = new pgp.helpers.ColumnSet(measureColumns, { table: measureTable })

  const insertMeasuresQuery = `${pgp.helpers.insert(measures, measuresColumnSet)} on conflict (name) do nothing;`

  await client.query(insertMeasuresQuery)

  // 2. Migrate area based dimensions
  const dimensionNames = await client.map<{ tableName: TableName; columnName: ColName }>(
    `
    select distinct
      t.props ->> 'name' as table_name, dim.name as column_name
    from ${schemaAssessment}."table" t
    cross join lateral
      jsonb_each(t.props -> 'columnNames') as cn(cycle_uuid, names)
    cross join lateral
      jsonb_array_elements_text(cn.names) as dim(name)
    where t.props ->> 'name' in ($1:csv)
      and t.props -> 'columnNames' is not null
    
    union -- Include columnNames from cellsExportAlways

    select distinct
      t.props ->> 'name' as table_name, dim.name as column_name
    from ${schemaAssessment}."table" t
    cross join lateral (
      select elem ->> 'columnName' as name
      from jsonb_each(t.props -> 'cellsExportAlways') as cea(cycle_uuid, arr),
          jsonb_array_elements(cea.arr) as elem
    ) as dim
    where t.props ->> 'name' in ($1:csv)
      and (
        t.props -> 'columnNames' is not null
        or t.props -> 'cellsExportAlways' is not null
      )
  `,
    [tableNames],
    (res) => Objects.camelize(res)
  )
  const dimensions = dimensionNames.map(({ columnName, tableName }) => ({
    name: Dimensions.columnNameToDimensionName(tableName, columnName),
  }))

  const dimensionColumns = [{ name: 'name', prop: 'name' }]
  const dimensionTable = { table: 'dimension', schema: 'measurement' }
  const dimensionsColumnSet = new pgp.helpers.ColumnSet(dimensionColumns, { table: dimensionTable })

  const insertDimensionsQuery = `${pgp.helpers.insert(dimensions, dimensionsColumnSet)} on conflict (name) do nothing;`
  await client.query(insertDimensionsQuery)
}

const createAllMeasuresDimensions = async (): Promise<void> => {
  const assessmentName = AssessmentNames.fra

  const { assessment, cycle: cycle2025 } = await AssessmentController.getOneWithCycle(
    { assessmentName, cycleName: '2025' },
    client
  )
  const cycleLatest = Assessments.getCycle({ assessment, cycleName: 'latest' })

  const systemEntries = Object.entries(systemsOfMeasurement)

  await Promise.all([
    ...systemEntries.map(([systemOfMeasurementName, config]) => {
      const { tableNames } = config
      return _createMeasuresAndDimensionsForTables({
        assessment,
        systemOfMeasurementName: systemOfMeasurementName as SystemOfMeasurementName,
        tableNames,
      })
    }),
    _createMeasuresAndDimensionsForTables({
      assessment,
      systemOfMeasurementName: null,
      tableNames: ['growingStockComposition2025'],
    }),
    _createMeasuresAndDimensionsForTables({
      assessment,
      systemOfMeasurementName: null,
      tableNames: ['forestPolicy'],
    }),
    // The NWFP total is not an Explorer variable
    _createMeasuresAndDimensionsForTables({
      assessment,
      excludedVariableNames: ['totalValue'],
      systemOfMeasurementName: null,
      tableNames: ['nonWoodForestProductsRemovals'],
    }),
  ])

  await CacheController.generateExplorerMetadata({ assessment, cycle: cycle2025 }, client)
  await CacheController.generateExplorerMetadata({ assessment, cycle: cycleLatest }, client)
}

ToolsUtils.exec(createAllMeasuresDimensions)
