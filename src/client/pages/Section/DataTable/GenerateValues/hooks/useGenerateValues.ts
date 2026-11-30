import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { AssessmentName } from 'meta/assessment/assessment'
import { ColType } from 'meta/assessment/col'
import { CycleName } from 'meta/assessment/cycle'
import { Row, RowType } from 'meta/assessment/row'
import { RecordAssessmentData } from 'meta/data/recordData'
import { RecordAssessmentDatas } from 'meta/data/recordDatas'
import { Objects } from 'utils/objects'

import { EstimationsActions } from 'client/store/data/tableData/estimations/actions'
import { useRecordAssessmentDataWithOdp } from 'client/store/data/tableData/nodeValues/hooks/data'
import { useAppDispatch } from 'client/store/hooks'
import { useCycle } from 'client/store/meta/hooks/cycles'
import { useCountryIso } from 'client/hooks/country'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'
import { GenerateValuesField } from 'client/pages/Section/DataTable/GenerateValues/field'
import { Method, Methods } from 'client/pages/Section/DataTable/GenerateValues/method'

export interface UseGenerateValues {
  method: Method
  fields: Array<GenerateValuesField>
  generateValues: () => Promise<boolean>
  setFields: (fields: Array<GenerateValuesField>) => void
  setMethod: (method: Method) => void
  valid: boolean
}

export const useGenerateValues = (
  assessmentName: AssessmentName,
  cycleName: CycleName,
  sectionName: string,
  tableName: string,
  rows: Array<Row>,
  data: RecordAssessmentData
): UseGenerateValues => {
  const dispatch = useAppDispatch()
  const countryIso = useCountryIso()
  const cycle = useCycle()
  const { t } = useTranslation()
  const openConfirmDialog = useConfirmDialog()
  const currentData = useRecordAssessmentDataWithOdp()

  const [method, setMethod] = useState<Method>(null)
  const [fields, setFields] = useState<Array<GenerateValuesField>>(
    rows
      .filter((row) => row.props.type === RowType.data && !row.props.calculateFn?.[cycle.uuid] && !row.props.readonly)
      .map((row) => {
        const { variableName } = row.props
        const colHeader = row.cols.find((col) => col.props.colType === ColType.header)
        const { key } = colHeader.props.labels[cycle.uuid]
        return {
          variableName,
          labelKey: key,
          selected: false,
          annualChangeRates: { past: '', future: '' },
        }
      })
  )

  const generateValues = async (): Promise<boolean> => {
    const fieldsToUpdate = fields.filter((field) => field.selected === true)
    const tableData = RecordAssessmentDatas.getTableData({
      assessmentName,
      countryIso,
      cycleName,
      data: currentData,
      tableName,
    })
    const hasValuesToOverride = Object.values(tableData).some((columnData) =>
      fieldsToUpdate.some((field) => {
        const nodeValue = columnData[field.variableName]
        const hasValue = !Objects.isEmpty(nodeValue?.raw)
        const isFromNationalDataPoint = !Objects.isNil(nodeValue?.odpId)
        return hasValue && !isFromNationalDataPoint
      })
    )
    const shouldGenerate =
      !hasValuesToOverride ||
      (await openConfirmDialog({
        confirmButtonType: ButtonType.primary,
        confirmLabel: t('tableWithOdp.generateFraValues'),
        message: t('tableWithOdp.confirmGenerateFraValues'),
      }))
    if (shouldGenerate) {
      const changeRates =
        method === Method.annualChange
          ? fieldsToUpdate.reduce((changeRatesAccumulator, field) => {
              const { annualChangeRates, variableName } = field
              const { future: rateFuture, past: ratePast } = annualChangeRates
              return { ...changeRatesAccumulator, [variableName]: { ratePast, rateFuture } }
            }, {})
          : null

      dispatch(
        EstimationsActions.postEstimate({
          countryIso,
          assessmentName,
          cycleName: cycle.name,
          method,
          sectionName,
          tableName,
          fields: fields
            .filter((f) => f.selected)
            .map(({ annualChangeRates, variableName }) => ({
              annualChangeRates,
              variableName,
              changeRates,
            })),
        })
      )
    }

    return shouldGenerate
  }

  const valid = Methods.isValid({ data: data?.[assessmentName]?.[cycleName][countryIso]?.[tableName], method, fields })

  return {
    method,
    setMethod,
    fields,
    setFields,
    valid,
    generateValues,
  }
}
