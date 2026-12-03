import { CountryIso } from 'meta/area/countryIso'
import { Assessment } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'
import {
  CommentableDescription,
  CommentableDescriptionName,
  CommentableDescriptionValue,
} from 'meta/assessment/descriptionValue'
import { DataSource } from 'meta/assessment/descriptionValue/dataSource'
import { UUID } from 'meta/uuid/uuid'
import { Htmls } from 'utils/htmls'
import { Objects } from 'utils/objects'

import { BaseProtocol, DB } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

type DescriptionValue = CommentableDescriptionValue | Array<DataSource>

type Props<T extends DescriptionValue> = {
  assessment: Assessment
  countryIso: CountryIso
  cycle: Cycle
  name: CommentableDescriptionName
  sectionName: string
  sectionUuid?: UUID
  value: T
}

const _sanitizeHtml = (html: string | undefined): string | undefined =>
  typeof html === 'string' ? Htmls.sanitize(html) : html

// reference is html, comments is plain text
const _sanitizeDataSource = (dataSource: DataSource): DataSource => ({
  ...dataSource,
  reference: _sanitizeHtml(dataSource.reference),
})

const _sanitizeValue = <T extends DescriptionValue>(value: T): T => {
  if (Array.isArray(value)) return value.map(_sanitizeDataSource) as T

  const sanitized: CommentableDescriptionValue = { ...value, text: _sanitizeHtml(value.text) }
  if (value.dataSources) sanitized.dataSources = value.dataSources.map(_sanitizeDataSource)
  return sanitized as T
}

type UpsertedDescription<T extends DescriptionValue> = Omit<CommentableDescription, 'value'> & { value: T }

export const upsert = async <T extends DescriptionValue>(
  props: Props<T>,
  client: BaseProtocol = DB
): Promise<UpsertedDescription<T>> => {
  const { assessment, countryIso, cycle, name, sectionName, sectionUuid, value } = props
  const { name: assessmentName } = assessment.props
  const { name: cycleName } = cycle
  const schemaCycle = Schemas.getSchemaAssessmentCycle({ assessmentName, cycleName })

  // insert new | on conflict update
  const query = `
      insert into
          ${schemaCycle}.descriptions (country_iso, section_name, section_uuid, name, value)
          values ($(countryIso), $(sectionName), $(sectionUuid), $(name), $(value)::jsonb)
      on conflict (country_iso, section_name, section_uuid, name) do update
            set value = $(value)::jsonb
      returning *;
    `

  return client.one<UpsertedDescription<T>>(
    query,
    { countryIso, sectionName, sectionUuid, name, value: JSON.stringify(_sanitizeValue(value)) },
    Objects.camelize
  )
}
