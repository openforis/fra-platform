import { CountryIso } from 'meta/area/countryIso'
import { Assessment, AssessmentNames } from 'meta/assessment/assessment'
import { Col, ColName, ColProps, ColStyle, ColType } from 'meta/assessment/col'
import { Cycle, CycleName, CycleUuid } from 'meta/assessment/cycle'
import { CycleNames } from 'meta/assessment/cycle/names'
import { Label } from 'meta/assessment/label'
import { Row, RowType } from 'meta/assessment/row'
import { TableNames } from 'meta/assessment/table'
import { VariableName } from 'meta/assessment/variable'
import { ValidatorName } from 'meta/expressionEvaluator/validatorName'
import { Promises } from 'utils/promises'

import { CacheController } from 'server/cache/controller'
import { DataRedisRepository } from 'server/cache/repository/data'
import { AssessmentController } from 'server/controller/assessment'
import { BaseProtocol } from 'server/db/db'
import { RowAdapter } from 'server/db/repository/adapter/row'
import { ColRepository } from 'server/db/repository/assessment/col'
import { Schemas } from 'server/db/schemas'
import { Logger } from 'server/utils/logger'

const assessmentName = AssessmentNames.fra
const schemaName = Schemas.getSchemaAssessment({ assessmentName })
const cycleNames: Array<CycleName> = [CycleNames._2025, CycleNames.latest, CycleNames.latest2]
const tableName = TableNames.nonWoodForestProductsRemovals
const currencyTableName = TableNames.nonWoodForestProductsRemovalsCurrency
const currency = 'currency'
const currencyColIndex = 6
const currencyHeaderColIndex = 7
const currencyHeaderLabelKey = 'fra.nonWoodForestProductsRemovals.currencyColumn2025'
const categoryHeaderColIndex = 6
const columnNames: Array<ColName> = ['product_name', 'key_species', 'quantity', 'unit', 'value', currency, 'category']
const productVariableNames: Array<VariableName> = [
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
]
const otherVariableNames: Array<VariableName> = ['all_other_plant_products', 'all_other_animal_products']
const totalVariableName = 'totalValue'
// Postgres trim only strips spaces, but the app also treats tabs, line breaks and non-breaking spaces as empty
const whitespacePattern = '[[:space:]\u00a0]'

type ValidateFnRule = {
  colName: ColName
  otherColNames: Array<ColName>
}

const validateFnRules: Array<ValidateFnRule> = [
  { colName: 'product_name', otherColNames: ['key_species', 'quantity', 'unit', 'value', currency, 'category'] },
  { colName: 'category', otherColNames: ['key_species', 'quantity', 'unit', 'value', currency, 'product_name'] },
]

const getByCycle = <T>(cycles: Array<Cycle>, value: T): Record<CycleUuid, T> =>
  cycles.reduce<Record<CycleUuid, T>>((acc, cycle) => {
    acc[cycle.uuid] = value
    return acc
  }, {})

const getRows = (client: BaseProtocol): Promise<Array<Row>> =>
  client.map<Row>(
    `
      select r.*, jsonb_agg(c.*) as cols
      from ${schemaName}.row r
               join ${schemaName}."table" t on t.uuid = r.table_uuid
               join ${schemaName}.col c on c.row_uuid = r.uuid
      where t.props ->> 'name' = $(tableName)
      group by r.id, r.uuid, r.props
    `,
    { tableName },
    RowAdapter
  )

const getCurrencyColProps = (props: { cycles: Array<Cycle>; row: Row }): ColProps => {
  const { cycles, row } = props

  if (row.props.type === RowType.header) {
    return {
      colType: ColType.header,
      index: currencyHeaderColIndex,
      labels: getByCycle<Label>(cycles, { key: currencyHeaderLabelKey }),
      style: getByCycle<ColStyle>(cycles, { colSpan: 1, rowSpan: 1 }),
    }
  }

  return {
    colName: currency,
    colType: ColType.text,
    index: currencyColIndex,
    style: getByCycle<ColStyle>(cycles, {}),
  }
}

const getNextCol = (row: Row): Col | undefined => {
  const { type, variableName } = row.props

  if (type === RowType.header) {
    return row.cols.find((col) => col.props.colType === ColType.header && col.props.index === categoryHeaderColIndex)
  }
  if (productVariableNames.includes(variableName)) {
    return row.cols.find((col) => col.props.colName === 'category')
  }
  if (otherVariableNames.includes(variableName)) {
    return row.cols.find((col) => col.props.colType === ColType.placeholder)
  }
  return undefined
}

const addCurrencyCol = async (
  props: { assessment: Assessment; cycles: Array<Cycle>; row: Row },
  client: BaseProtocol
): Promise<void> => {
  const { assessment, cycles, row } = props

  const nextCol = getNextCol(row)
  if (!nextCol) return

  const colProps = getCurrencyColProps({ cycles, row })
  const existingCol = row.cols.find(
    (col) => col.props.colType === colProps.colType && col.props.index === colProps.index
  )
  const currencyCol = existingCol ?? (await ColRepository.create({ assessment, colProps, cycles, row }, client))

  // section metadata orders cols by id
  await client.query(
    `
      update ${schemaName}.col c
      set id = nextval(pg_get_serial_sequence('${schemaName}.col', 'id'))
      where c.uuid = $(nextColUuid)
        and c.id < (select currency.id from ${schemaName}.col currency where currency.uuid = $(currencyColUuid))
    `,
    { currencyColUuid: currencyCol.uuid, nextColUuid: nextCol.uuid }
  )
}

const updateColumnNames = async (props: { cycle: Cycle }, client: BaseProtocol): Promise<void> => {
  const { cycle } = props

  await client.query(
    `
      update ${schemaName}."table" t
      set props = jsonb_set(t.props, array['columnNames', $(cycleUuid)], $(columnNames)::jsonb)
      where t.props ->> 'name' = $(tableName)
    `,
    { columnNames: JSON.stringify(columnNames), cycleUuid: cycle.uuid, tableName }
  )
}

const updateTotalPlaceholder = async (props: { cycle: Cycle }, client: BaseProtocol): Promise<void> => {
  const { cycle } = props

  await client.query(
    `
      update ${schemaName}.col c
      set props = jsonb_set(c.props, array['style', $(cycleUuid)], '{"colSpan": 2}'::jsonb)
      from ${schemaName}.row r
               join ${schemaName}."table" t on t.uuid = r.table_uuid
      where c.row_uuid = r.uuid
        and t.props ->> 'name' = $(tableName)
        and r.props ->> 'variableName' = $(variableName)
        and c.props ->> 'colType' = $(colType)
    `,
    { colType: ColType.placeholder, cycleUuid: cycle.uuid, tableName, variableName: totalVariableName }
  )
}

const getValidateFn = (props: ValidateFnRule & { variableName: VariableName }): string => {
  const { colName, otherColNames, variableName } = props
  const otherVariables = otherColNames.map<string>((otherColName) => `${tableName}.${variableName}.${otherColName}`)

  return `${ValidatorName.nwfpProductAndCategory}(${tableName}.${variableName}.${colName},[${otherVariables.join(', ')}])`
}

const updateValidateFns = async (props: { cycle: Cycle }, client: BaseProtocol): Promise<number> => {
  const { cycle } = props

  const rowCounts = await Promises.each(productVariableNames, (variableName) =>
    Promises.each(validateFnRules, (rule) =>
      client.result(
        `
          update ${schemaName}.col c
          set props = jsonb_set(c.props, array['validateFns', $(cycleUuid)], to_jsonb(array[$(validateFn)]))
          from ${schemaName}.row r
                   join ${schemaName}."table" t on t.uuid = r.table_uuid
          where c.row_uuid = r.uuid
            and t.props ->> 'name' = $(tableName)
            and r.props ->> 'variableName' = $(variableName)
            and c.props ->> 'colName' = $(colName)
            and c.props -> 'validateFns' ? $(cycleUuid)
        `,
        {
          colName: rule.colName,
          cycleUuid: cycle.uuid,
          tableName,
          validateFn: getValidateFn({ ...rule, variableName }),
          variableName,
        },
        (result) => result.rowCount
      )
    )
  )

  return rowCounts.flat().reduce<number>((acc, rowCount) => acc + rowCount, 0)
}

const copyCurrency = async (props: { cycle: Cycle }, client: BaseProtocol): Promise<number> => {
  const { cycle } = props
  const schemaCycle = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycle.name })

  return client.result(
    `
      insert into ${schemaCycle}.node (country_iso, row_uuid, col_uuid, value)
      select currency.country_iso, c.row_uuid, c.uuid, jsonb_build_object('raw', currency.value -> 'raw')
      from ${schemaCycle}.node currency
               join ${schemaName}.row currency_row on currency_row.uuid = currency.row_uuid
               join ${schemaName}."table" currency_table on currency_table.uuid = currency_row.table_uuid
               cross join ${schemaName}.col c
               join ${schemaName}.row r on r.uuid = c.row_uuid
               join ${schemaName}."table" t on t.uuid = r.table_uuid
      where currency_table.props ->> 'name' = $(currencyTableName)
        and currency_table.props -> 'cycles' ? $(cycleUuid)
        and currency_row.props ->> 'variableName' = $(currency)
        and regexp_replace(currency.value ->> 'raw', $(whitespacePattern), '', 'g') <> ''
        and t.props ->> 'name' = $(tableName)
        and c.props ->> 'colName' = $(currency)
        and exists (select 1
                    from ${schemaCycle}.node n
                    where n.country_iso = currency.country_iso
                      and n.row_uuid = r.uuid
                      and regexp_replace(n.value ->> 'raw', $(whitespacePattern), '', 'g') <> '')
      on conflict (country_iso, col_uuid, row_uuid) do nothing
    `,
    { currency, currencyTableName, cycleUuid: cycle.uuid, tableName, whitespacePattern },
    (result) => result.rowCount
  )
}

const hideCurrencyTable = async (props: { cycles: Array<Cycle> }, client: BaseProtocol): Promise<void> => {
  const { cycles } = props
  const cycleUuids = cycles.map<CycleUuid>((cycle) => cycle.uuid)
  const params = { currencyTableName, cycleUuids }

  await client.query(
    `
      update ${schemaName}.col c
      set props = jsonb_set(c.props, '{cycles}', (c.props -> 'cycles') - $(cycleUuids)::text[])
      from ${schemaName}.row r
               join ${schemaName}."table" t on t.uuid = r.table_uuid
      where c.row_uuid = r.uuid
        and t.props ->> 'name' = $(currencyTableName)
    `,
    params
  )

  await client.query(
    `
      update ${schemaName}.row r
      set props = jsonb_set(r.props, '{cycles}', (r.props -> 'cycles') - $(cycleUuids)::text[])
      from ${schemaName}."table" t
      where r.table_uuid = t.uuid
        and t.props ->> 'name' = $(currencyTableName)
    `,
    params
  )

  await client.query(
    `
      update ${schemaName}."table" t
      set props = jsonb_set(t.props, '{cycles}', (t.props -> 'cycles') - $(cycleUuids)::text[])
      where t.props ->> 'name' = $(currencyTableName)
    `,
    params
  )
}

const getCurrencyCountryISOs = (props: { cycle: Cycle }, client: BaseProtocol): Promise<Array<CountryIso>> => {
  const { cycle } = props
  const schemaCycle = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycle.name })

  return client.map<CountryIso>(
    `
      select distinct n.country_iso
      from ${schemaCycle}.node n
               join ${schemaName}.col c on c.uuid = n.col_uuid
               join ${schemaName}.row r on r.uuid = c.row_uuid
               join ${schemaName}."table" t on t.uuid = r.table_uuid
      where t.props ->> 'name' = $(tableName)
        and c.props ->> 'colName' = $(currency)
    `,
    { currency, tableName },
    (row) => row.country_iso
  )
}

export default async (client: BaseProtocol): Promise<void> => {
  const assessment = await AssessmentController.getOne({ assessmentName }, client)
  const cycles = assessment.cycles.filter((cycle) => cycleNames.includes(cycle.name))

  await client.tx(async (t) => {
    const rows = await getRows(t)
    await Promises.each(rows, (row) => addCurrencyCol({ assessment, cycles, row }, t))
    await Promises.each(cycles, async (cycle) => {
      await updateColumnNames({ cycle }, t)
      await updateTotalPlaceholder({ cycle }, t)
      const colCount = await updateValidateFns({ cycle }, t)
      const nodeCount = await copyCurrency({ cycle }, t)
      Logger.info(
        `step-nwfp-currency-column: cycle ${cycle.name}: ${colCount} columns updated, ${nodeCount} currency nodes inserted`
      )
    })
    await hideCurrencyTable({ cycles }, t)
  })

  await CacheController.generateMetaCache({}, client)

  await Promises.each(cycles, async (cycle) => {
    const countryISOs = await getCurrencyCountryISOs({ cycle }, client)
    await Promises.each(countryISOs, (countryIso) =>
      DataRedisRepository.cacheCountryTable({ assessment, countryIso, cycle, force: true, tableName }, client)
    )
    Logger.info(
      `step-nwfp-currency-column: cycle ${cycle.name}: data cache refreshed for ${countryISOs.length} countries with a currency`
    )
  })
}
