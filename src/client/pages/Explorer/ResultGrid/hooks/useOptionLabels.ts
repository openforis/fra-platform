import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { ColType } from 'meta/assessment/col'
import { Cols } from 'meta/assessment/cols'
import { Table } from 'meta/assessment/table'
import { DimensionName } from 'meta/measurement/dimension'
import { Dimensions } from 'meta/measurement/dimensions'
import { MeasureName } from 'meta/measurement/measure'
import { Measures } from 'meta/measurement/measures'
import { Objects } from 'utils/objects'

import { useExplorerSectionMetadata } from 'client/store/explorer/metadata/hooks/metadata'
import { useCycle } from 'client/store/meta/hooks/cycles'
import { useTableSections } from 'client/store/meta/hooks/tableSections'
import { useSectionRouteParams } from 'client/hooks/routeParams'

type Returned = Record<MeasureName, Record<DimensionName, Map<string, string>>>

export const useOptionLabels = (): Returned => {
  const { t } = useTranslation()
  const cycle = useCycle()
  const { sectionName } = useSectionRouteParams()
  const tableSections = useTableSections({ sectionName })
  const { tableName } = useExplorerSectionMetadata() ?? {}

  return useMemo<Returned>(() => {
    const tables = tableSections.flatMap<Table>((tableSection) => tableSection.tables)
    const table = tables.find((candidate) => candidate.props.name === tableName)
    const rows = table?.rows ?? []

    return rows.reduce<Returned>((acc, row) => {
      const { variableName } = row.props
      if (Objects.isEmpty(variableName)) return acc

      const measureName = Measures.variableNameToMeasureName(tableName, variableName)

      row.cols.forEach((col) => {
        if (col.props.colType !== ColType.select) return

        const dimensionName = Dimensions.columnNameToDimensionName(tableName, col.props.colName)
        const { labelKeyPrefix } = Cols.getSelectProps({ col, cycle })
        const labels = new Map<string, string>()

        Cols.getSelectOptions({ col, cycle }).forEach((option) => {
          if (option.type === 'header') return
          labels.set(option.name, Cols.getSelectOptionLabel(option, t, labelKeyPrefix))
        })

        acc[measureName] ??= {}
        acc[measureName][dimensionName] = labels
      })

      return acc
    }, {})
  }, [cycle, t, tableName, tableSections])
}
