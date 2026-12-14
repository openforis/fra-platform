import { CopyProps } from 'server/controller/assessment/copyCountries/types'
import { BaseProtocol } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

// Replaces the countries data in the target cycle
// Persist uuid-fields
export const _copyData = async (props: CopyProps, client: BaseProtocol): Promise<void> => {
  const { assessment, countryISOs, cycleSource, cycleTarget } = props

  const { name: assessmentName } = assessment.props
  const schemaSource = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleSource.name })
  const schemaTarget = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName: cycleTarget.name })

  await client.query(
    `
      delete
      from ${schemaTarget}.node
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.node (uuid, country_iso, row_uuid, col_uuid, value)
      select uuid, country_iso, row_uuid, col_uuid, value
      from ${schemaSource}.node
      where country_iso in ($(countryISOs:list));

      delete
      from ${schemaTarget}.node_ext
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.node_ext (uuid, country_iso, parent_uuid, props, type, value)
      select uuid, country_iso, parent_uuid, props, type, value
      from ${schemaSource}.node_ext
      where country_iso in ($(countryISOs:list));

      delete
      from ${schemaTarget}.node_values_estimation
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.node_values_estimation (uuid, country_iso, table_uuid, created_at, method, variables)
      select uuid, country_iso, table_uuid, created_at, method, variables
      from ${schemaSource}.node_values_estimation
      where country_iso in ($(countryISOs:list));

      -- === NDPs
      delete
      from ${schemaTarget}.original_data_point
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.original_data_point
        (uuid, country_iso, year, comments_extentofforest, comments_forestcharacteristics, national_classes, values, id_legacy)
      select uuid,
             country_iso,
             year,
             comments_extentofforest,
             comments_forestcharacteristics,
             national_classes,
             values,
             id_legacy
      from ${schemaSource}.original_data_point
      where country_iso in ($(countryISOs:list));

      -- === Descriptions
      delete
      from ${schemaTarget}.descriptions
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.descriptions (country_iso, section_name, section_uuid, name, value)
      select country_iso, section_name, section_uuid, name, value
      from ${schemaSource}.descriptions
      where country_iso in ($(countryISOs:list));

      -- === Repository
      delete
      from ${schemaTarget}.repository
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.repository
        (uuid, country_iso, file_uuid, link, props, folder_name, parent_uuid, description, created_at)
      select uuid, country_iso, file_uuid, link, props, folder_name, parent_uuid, description, created_at
      from ${schemaSource}.repository
      where country_iso in ($(countryISOs:list));

      -- === Link
      delete
      from ${schemaTarget}.link
      where country_iso in ($(countryISOs:list));

      insert into ${schemaTarget}.link (uuid, country_iso, link, locations, props, visits)
      select uuid, country_iso, link, locations, props, visits
      from ${schemaSource}.link
      where country_iso in ($(countryISOs:list));
    `,
    {
      countryISOs,
    }
  )
}
