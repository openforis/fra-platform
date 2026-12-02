import { CountryIso } from 'meta/area/countryIso'
import { Global } from 'meta/area/global'
import { RegionCode } from 'meta/area/regionCode'
import { Assessment } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'
import { RecordCountryData } from 'meta/data/recordData'
import { TablesCondition } from 'meta/data/tableCondition'

import { BaseProtocol, DB } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

type Props = {
  assessment: Assessment
  countryISOs: Array<CountryIso>
  regionCode: RegionCode | Global.WO
  cycle: Cycle
  tables: TablesCondition
}

// Only for regions
export const getFaoEstimateData = async (props: Props, client: BaseProtocol = DB): Promise<RecordCountryData> => {
  const { assessment, countryISOs, cycle, regionCode, tables } = props
  const { name: assessmentName } = assessment.props
  const { name: cycleName } = cycle
  const schemaCycle = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName })

  return client.one<RecordCountryData>(
    `
        with agg0 as (
        select 
               $(regionCode)                                                                        as country_iso
             , ne.props ->> 'tableName'                                                             as table_name
             , ne.props ->> 'variableName'                                                          as variable_name
             , ne.props ->> 'colName'                                                               as col_name
             , jsonb_build_object('raw', sum((ne.value ->> 'raw')::numeric), 'faoEstimate', true)   as value
          from ${schemaCycle}.node_ext ne
          where ((ne.type = 'node' and ne.value ->> 'faoEstimate' = 'true') or (ne.props ->> 'variableName' = 'totalLandArea'))
            and ne.props ->> 'tableName' in ($(tableNames:list))
            and ne.country_iso in ($(countryISOs:list))
          group by 1, 2, 3, 4
          order by 1, 2, 3),
            agg1 as (select a.country_iso, a.col_name, a.table_name, jsonb_object_agg(a.variable_name, a.value) as data from agg0 a group by 1, 2, 3),
            agg2 as (select a.country_iso, a.table_name, jsonb_object_agg(a.col_name, a.data) as data from agg1 a group by 1, 2),
            agg3 as (select a.country_iso, jsonb_object_agg(a.table_name, a.data) as data from agg2 a group by 1)

        select jsonb_object_agg(a.country_iso, a.data) as data
        from agg3 a;
    `,
    { countryISOs, regionCode, tableNames: Object.keys(tables) },
    ({ data }) => data
  )
}
