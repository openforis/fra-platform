import { CopyProps } from 'server/controller/assessment/copyCountries/types'
import { BaseProtocol } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

export const _copyAreas = async (props: CopyProps, client: BaseProtocol): Promise<void> => {
  const { assessment, countryISOs, cycleSource, cycleTarget } = props

  const { name: assessmentName } = assessment.props
  const schemaSource = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleSource.name })
  const schemaTarget = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleTarget.name })

  await client.query(
    `
      delete
      from ${schemaTarget}.country_region
      where country_iso in ($(countryISOs:list));

      delete
      from ${schemaTarget}.country
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.country
        (country_iso, props, status, last_update, last_edit, last_edit_odp, last_in_editing,
         last_in_review, last_in_approval, last_in_accepted, last_in_published)
      select country_iso,
             props,
             status,
             last_update,
             last_edit,
             last_edit_odp,
             last_in_editing,
             last_in_review,
             last_in_approval,
             last_in_accepted,
             last_in_published
      from ${schemaSource}.country
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.country_region (country_iso, region_code)
      select country_iso, region_code
      from ${schemaSource}.country_region
      where country_iso in ($(countryISOs:list));
    `,
    { countryISOs }
  )
}
