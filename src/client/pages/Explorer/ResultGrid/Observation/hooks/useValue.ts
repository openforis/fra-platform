import { useMemo } from 'react'

import { RecordAssessmentDatas } from 'meta/data/recordDatas'
import { Dimensions } from 'meta/measurement/dimensions'
import { Measure } from 'meta/measurement/measure'
import { Measures } from 'meta/measurement/measures'
import { Observations } from 'meta/measurement/observations'
import { SystemOfMeasurementName } from 'meta/measurement/systemOfMeasurement'
import { Units } from 'meta/measurement/units'
import { Objects } from 'utils/objects'

import { useExplorerSectionMetadata } from 'client/store/explorer/metadata/hooks/metadata'
import { useExplorerUnits } from 'client/store/explorer/selection/hooks/units'
import { useSectionRouteParams } from 'client/hooks/routeParams'
import { ObservationProps } from 'client/pages/Explorer/ResultGrid/Observation/types'

type Returned = string

export const useValue = (props: ObservationProps): Returned => {
  const { countryIso, data, dimensionName, measureName, optionLabels, tableName } = props

  const { assessmentName, cycleName } = useSectionRouteParams()

  const { measures, systemsOfMeasurements } = useExplorerSectionMetadata() ?? {}

  const selectedUnits = useExplorerUnits()

  const measure = useMemo<Measure | undefined>(
    () => measures?.find((m) => m.name === measureName),
    [measureName, measures]
  )

  return useMemo<Returned>(() => {
    if (Objects.isEmpty(data)) return ''

    const rawValue = RecordAssessmentDatas.getDatum({
      assessmentName,
      colName: Dimensions.dimensionNameToColumnName(dimensionName),
      countryIso,
      cycleName,
      data,
      tableName,
      variableName: Measures.measureNameToVariableName(measureName),
    })

    if (Objects.isEmpty(rawValue)) return rawValue

    const optionName = String(rawValue)
    if (optionLabels?.has(optionName)) return optionLabels.get(optionName)

    let valueToFormat = rawValue
    let systemName: SystemOfMeasurementName | undefined

    if (!Objects.isEmpty(measure)) {
      const system = systemsOfMeasurements?.[measure.systemName]
      if (!Objects.isEmpty(system)) {
        const unitName = selectedUnits?.[measureName] ?? system.baseUnitName
        valueToFormat = Units.convertValue(rawValue, unitName, system)
        systemName = system.name
      }
    }

    // TODO: Handle special case: growingStockPercent
    if (dimensionName === 'growingStockPercent') {
      systemName = SystemOfMeasurementName.percent
    }

    return Observations.formatValue({ systemName, value: valueToFormat })
  }, [
    assessmentName,
    countryIso,
    cycleName,
    data,
    dimensionName,
    measure,
    measureName,
    optionLabels,
    selectedUnits,
    systemsOfMeasurements,
    tableName,
  ])
}
