import { Assessment } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'

import { BaseProtocol } from 'server/db/db'
import { Schemas } from 'server/db/schemas'

type Props = {
  assessment: Assessment
  cycle: Cycle
}

export const removeMetadata = async (props: Props, client: BaseProtocol): Promise<void> => {
  const { assessment, cycle } = props
  const { uuid: cycleUuid } = cycle
  const { name: assessmentName } = assessment.props
  const schemaAssessment = Schemas.getSchemaAssessment({ assessmentName })

  const tableNames = ['section', 'table_section', 'table', 'row', 'col']
  const properties: Record<string, Array<string>> = {
    section: ['anchors', 'dataExport', 'descriptions', 'hidden', 'hints', 'labels'],
    table_section: ['descriptions', 'labels'],
    table: ['cellsExportAlways', 'columnNames', 'columnsExport', 'columnsExportAlways', 'disableErrorMessage', 'style'],
    row: ['calculateFn', 'calculateIf', 'chart', 'excludeFromDataExport', 'linkToSection', 'validateFns', 'withReview'],
    col: [
      'calculateFn',
      'classNames',
      'enableIf',
      'labels',
      'linkedNodes',
      'select',
      'style',
      'validateFns',
      'variableNo',
    ],
  }

  const query = tableNames.map((tableName) => {
    return `update ${schemaAssessment}.${tableName}
            set props =
                    (props
                        ${properties[tableName].map((prop) => `#- '{${prop},${cycleUuid}}'`).join(`
                         `)}
                        )
                        || jsonb_build_object('cycles', (props -> 'cycles') - '${cycleUuid}')`
  }).join(`;
  `)

  await client.query(query)
}
