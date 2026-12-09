import { useMemo } from 'react'

import { AxisType } from 'meta/explorer/selection'

import { useExplorerAxisSelection } from 'client/store/explorer/selection/hooks/axisSelection'
import { AxisValues } from 'client/pages/Explorer/ResultGrid/types'

type Props = {
  axisValues: AxisValues
  countryOptionFieldsCount: number
  extraCols: number
}

type Returned = string

export const useGridTemplateColumns = (props: Props): Returned => {
  const { axisValues, countryOptionFieldsCount, extraCols } = props
  const { x: xAxisSelection, y: yAxisSelection } = useExplorerAxisSelection()

  return useMemo<Returned>(() => {
    const headerCols = yAxisSelection
      .flatMap((axisType) => {
        if (axisType === AxisType.measures) return ['1fr']
        if (axisType === AxisType.countries) {
          // The country option columns (ISO3, M49, ...) come right after the countries column
          return ['minmax(200px, 240px)', ...Array<string>(countryOptionFieldsCount).fill('1fr')]
        }
        return ['minmax(160px, 240px)']
      })
      .join(' ')
    const selectedXAxisA = xAxisSelection[0]
    const selectedXAxisB = xAxisSelection[1]
    let xAxisColCount = 0
    if (xAxisSelection.length === 2) {
      const lengthA = axisValues[selectedXAxisA]?.length ?? 0
      const lengthB = axisValues[selectedXAxisB]?.length ?? 0
      xAxisColCount = lengthA * lengthB
    } else if (xAxisSelection.length === 1) {
      xAxisColCount = axisValues[selectedXAxisA]?.length ?? 0
    }
    const bodyCols = `repeat(${xAxisColCount + extraCols}, 1fr)`
    return `${headerCols} ${bodyCols}`
  }, [axisValues, countryOptionFieldsCount, extraCols, xAxisSelection, yAxisSelection])
}
