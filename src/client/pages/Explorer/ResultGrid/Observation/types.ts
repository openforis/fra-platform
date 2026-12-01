import { CountryIso } from 'meta/area/countryIso'
import { TableName } from 'meta/assessment/table'
import { RecordAssessmentData } from 'meta/data/recordData'
import { DimensionName } from 'meta/measurement/dimension'
import { MeasureName } from 'meta/measurement/measure'

export type ObservationProps = {
  countryIso: CountryIso
  data: RecordAssessmentData
  dimensionName: DimensionName
  lastCol?: boolean
  lastRow?: boolean
  measureName: MeasureName
  optionLabels?: Map<string, string>
  tableName: TableName
}
