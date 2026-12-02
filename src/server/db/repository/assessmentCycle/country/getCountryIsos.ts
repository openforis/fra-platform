import { CountryIso } from 'meta/area/countryIso'
import { Global } from 'meta/area/global'
import { RegionCode } from 'meta/area/regionCode'
import { Assessment } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'

import { BaseProtocol, DB } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

type Props = {
  assessment: Assessment
  cycle: Cycle
  regionCode?: RegionCode | Global.WO
}

export const getCountryIsos = async (props: Props, client: BaseProtocol = DB): Promise<Array<CountryIso>> => {
  const { assessment, cycle, regionCode } = props

  const { name: assessmentName } = assessment.props
  const { name: cycleName } = cycle
  const schemaCycle = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName })
  let where = ''
  if (regionCode)
    where = `and country_iso in (select country_iso from ${schemaCycle}.country_region where region_code = $1)`

  return client.map(
    `
      select country_iso
      from ${schemaCycle}.country
      where country_iso not ilike 'X%' ${where}
      order by 1
  `,
    [regionCode],
    (row) => row.country_iso
  )
}
