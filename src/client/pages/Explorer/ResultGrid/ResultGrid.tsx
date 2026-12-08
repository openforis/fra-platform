import './ResultGrid.scss'
import React from 'react'
import { useTranslation } from 'react-i18next'
import classNames from 'classnames'

import { CountryIso } from 'meta/area/countryIso'
import { DataTestId } from 'meta/dataTestId/id'
import { Axis, AxisType } from 'meta/explorer/selection'
import { Objects } from 'utils/objects'

import { useGetExplorerSectionData } from 'client/store/explorer/data/hooks/data'
import { useExplorerSectionMetadata } from 'client/store/explorer/metadata/hooks/metadata'
import { DataCell, DataGrid } from 'client/components/DataGrid'
import { useHideGrid } from 'client/pages/Explorer/hooks/useHideGrid'
import MeasureTitle from 'client/pages/Explorer/ResultGrid/MeasureTitle/MeasureTitle'
import Observation from 'client/pages/Explorer/ResultGrid/Observation/Observation'
import { CountryEntry } from 'client/pages/Explorer/ResultGrid/types'
import { ExplorerGridProps } from 'client/pages/Explorer/types'

import { useDeferredGridData } from './hooks/useDeferredGridData'
import { useOptionLabels } from './hooks/useOptionLabels'
import { useRenderLabel } from './hooks/useRenderLabel'
import { useTrackFirstColRowWidth } from './hooks/useTrackFirstColRowWidth'
import Instructions from './Instructions/Instructions'

const yTitleKeys: Record<AxisType, string> = {
  [AxisType.countries]: 'common.countriesAreas',
  [AxisType.dimensions]: 'common.column',
  [AxisType.measures]: 'common.variable',
}

const _getCombinationStringValue = <T extends string = string>(value: string | CountryEntry): T => {
  if (typeof value === 'string') return value as T
  if (!Objects.isEmpty(value?.countryIso)) return value.countryIso as T
  return null
}

export const ResultGrid: React.FC<ExplorerGridProps> = (props: ExplorerGridProps) => {
  const { gridRef } = props
  const { t } = useTranslation()
  const date = new Date()

  const { tableName } = useExplorerSectionMetadata() ?? {}

  useGetExplorerSectionData()
  const {
    axisValues,
    cellsExportAlways,
    cellsExportAlwaysAxis,
    countryAxis,
    countryOptionFields,
    data,
    gridTemplateColumns,
    xAxisSelection,
    xCombinations,
    yAxisSelection,
    yCombinations,
  } = useDeferredGridData()
  const renderLabel = useRenderLabel()
  const optionLabels = useOptionLabels()

  const xAxisVariableCount = xAxisSelection.length
  const hasSecondaryXVariable = xAxisVariableCount === 2
  const yAxisVariableCount = yAxisSelection.length
  const hasSecondaryYVariable = yAxisVariableCount === 2
  const yCountryOptionCount = countryAxis === Axis.y ? countryOptionFields.length : 0

  const hideGrid = useHideGrid()

  useTrackFirstColRowWidth({ gridRef, gridTemplateColumns, hideGrid, xAxisSelection, yAxisSelection })

  if (hideGrid) return <Instructions />

  const titleRowClasses = { 'primary-x-header': !hasSecondaryXVariable, 'secondary-x-header': hasSecondaryXVariable }

  // Country option titles, e.g. ISO3 Code, Desk study
  const countryOptionTitles = countryOptionFields.map((field) => (
    <DataCell
      key={`${field.key}-country-option-title`}
      className={classNames('country-option-title', titleRowClasses)}
      dataTestId={DataTestId.explorerYTitleHeader}
      header
    >
      {field.label}
    </DataCell>
  ))

  // Y axis titles, e.g. Countries / Areas
  // followed by the country option titles, e.g. ISO3 Code
  const yTitles = yAxisSelection.flatMap((axisType, idx) => {
    const title = (
      <DataCell
        key={`${axisType}-y-title`}
        className={classNames('corner-cell', titleRowClasses, { 'secondary-y-header': idx === 1 })}
        dataTestId={DataTestId.explorerYTitleHeader}
        firstCol={idx === 0}
        header
      >
        {t(yTitleKeys[axisType])}
      </DataCell>
    )
    if (axisType !== AxisType.countries) return [title]
    return [title, ...countryOptionTitles]
  })

  const renderYCountryOptions = (countryEntry: CountryEntry, lastRow: boolean): Array<React.ReactElement> =>
    countryOptionFields.map((field) => (
      <DataCell
        key={`${countryEntry.countryIso}-${field.key}-country-option`}
        className="country-option observation"
        dataTestId={DataTestId.explorerCountryOption}
        lastRow={lastRow}
      >
        {field.getValue(countryEntry)}
      </DataCell>
    ))

  return (
    <DataGrid ref={gridRef} className="explorer-result-grid" gridTemplateColumns={gridTemplateColumns}>
      {/* Empty corner cells above the Y titles when there are two X header rows, one per Y column */}
      {hasSecondaryXVariable &&
        Array.from({ length: yAxisVariableCount + yCountryOptionCount }, (_, idx) => (
          <DataCell key={`corner-${idx}`} className="corner-cell primary-x-header" firstCol={idx === 0} header />
        ))}
      {!hasSecondaryXVariable && yTitles}

      {/* Cells export always on the X axis - empty top header row, the title is in the row above the data */}
      {!Objects.isEmpty(cellsExportAlways) &&
        cellsExportAlwaysAxis === Axis.x &&
        cellsExportAlways.map(({ dimensionName, measureName }) => (
          <DataCell
            key={`${measureName}-${dimensionName}-x-cell-export-always-corner`}
            className="export-always-x-header"
            header
          />
        ))}

      {/* Primary X headers, repeated on every column, e.g. Forest area | Forest area */}
      {hasSecondaryXVariable &&
        xCombinations.map((combination, idx) => {
          const axisType = xAxisSelection[0]
          return (
            <DataCell
              key={`${combination.map(_getCombinationStringValue).join('-')}-primary-x-variable-header`}
              className={classNames('primary-x-header', { 'country-header': axisType === AxisType.countries })}
              header
              lastCol={idx === xCombinations.length - 1}
            >
              {renderLabel({ axisType, value: combination[0] })}
            </DataCell>
          )
        })}

      {hasSecondaryXVariable && yTitles}

      {/* Cells export always on the X axis - Headers */}
      {!Objects.isEmpty(cellsExportAlways) &&
        cellsExportAlwaysAxis === Axis.x &&
        cellsExportAlways.map(({ dimensionName, measureName }) => (
          <DataCell
            key={`${measureName}-${dimensionName}-x-cell-export-always-header`}
            className="secondary-x-header"
            header
          >
            <MeasureTitle measureName={measureName} />
          </DataCell>
        ))}

      {xCombinations.map((combination, idx) => {
        const isPrimaryVariable = xAxisVariableCount === 1
        const axisType = xAxisSelection[isPrimaryVariable ? 0 : 1]
        return (
          <DataCell
            key={`${combination.map(_getCombinationStringValue).join('-')}-x-header`}
            className={classNames(
              { 'primary-x-header': isPrimaryVariable },
              { 'secondary-x-header': !isPrimaryVariable },
              { 'country-header': axisType === AxisType.countries }
            )}
            header
            lastCol={idx === xCombinations.length - 1}
          >
            {renderLabel({
              // If there are two X variables selected, render only the secondary variable header
              axisType,
              value: combination[xAxisVariableCount - 1],
            })}
          </DataCell>
        )
      })}

      {countryAxis === Axis.x &&
        countryOptionFields.map((field) => (
          <React.Fragment key={`${field.key}-country-option-row`}>
            <DataCell firstCol gridColumn="span 2" header>
              {field.label}
            </DataCell>
            {xCombinations.map((colCombination, colIdx) => {
              const countryEntry = colCombination[0] as CountryEntry
              return (
                <DataCell
                  key={`${countryEntry.countryIso}-${field.key}-country-option`}
                  className="country-option observation"
                  lastCol={colIdx === xCombinations.length - 1}
                >
                  {field.getValue(countryEntry)}
                </DataCell>
              )
            })}
          </React.Fragment>
        ))}

      {/* Cells export always on the Y axis */}
      {!Objects.isEmpty(cellsExportAlways) &&
        cellsExportAlwaysAxis === Axis.y &&
        cellsExportAlways.map(({ dimensionName, measureName }) => {
          const countries = axisValues[AxisType.countries]
          return (
            <React.Fragment key={`${measureName}-${dimensionName}-cell-export-always`}>
              <DataCell firstCol header>
                <MeasureTitle measureName={measureName} />
              </DataCell>
              <DataCell className="secondary-y-header" header />

              {countries.map(({ countryIso }, colIdx) => {
                return (
                  <Observation
                    key={`${countryIso}-${measureName}-${dimensionName}`}
                    countryIso={countryIso}
                    data={data}
                    dimensionName={dimensionName}
                    lastCol={colIdx === countries.length - 1}
                    measureName={measureName}
                    optionLabels={optionLabels[measureName]?.[dimensionName]}
                    tableName={tableName}
                  />
                )
              })}
            </React.Fragment>
          )
        })}

      {yCombinations.map((rowCombination, rowIdx) => {
        const lastRow = rowIdx === yCombinations.length - 1
        const primaryVariable = rowCombination[0]
        const secondaryVariable = rowCombination[1]

        const rowMap = Object.fromEntries(yAxisSelection.map((axis, i) => [axis, rowCombination[i]])) as Record<
          AxisType,
          string | CountryEntry
        >

        return (
          <React.Fragment key={`${rowCombination.map(_getCombinationStringValue).join('-')}-fragment`}>
            <DataCell
              key={`${rowCombination.map(_getCombinationStringValue).join('-')}-primary-y-header`}
              className={classNames({ 'country-header': yAxisSelection[0] === AxisType.countries })}
              dataTestId={DataTestId.explorerPrimaryYHeader}
              firstCol
              header
              lastRow={lastRow}
            >
              {renderLabel({
                axisType: yAxisSelection[0],
                value: primaryVariable,
              })}
            </DataCell>

            {yAxisSelection[0] === AxisType.countries &&
              renderYCountryOptions(primaryVariable as CountryEntry, lastRow)}

            {hasSecondaryYVariable && (
              <DataCell
                key={`${rowCombination.map(_getCombinationStringValue).join('-')}-secondary-y-header`}
                className={classNames('secondary-y-header', {
                  'country-header': yAxisSelection[1] === AxisType.countries,
                })}
                header
                lastRow={lastRow}
              >
                {renderLabel({
                  axisType: yAxisSelection[1],
                  value: secondaryVariable,
                })}
              </DataCell>
            )}

            {yAxisSelection[1] === AxisType.countries &&
              renderYCountryOptions(secondaryVariable as CountryEntry, lastRow)}

            {/* Cells export always on the X axis - Observations */}
            {!Objects.isEmpty(cellsExportAlways) &&
              cellsExportAlwaysAxis === Axis.x &&
              cellsExportAlways.map(({ dimensionName, measureName }) => {
                const countryIso = _getCombinationStringValue<CountryIso>(rowMap[AxisType.countries])

                return (
                  <Observation
                    key={`${countryIso}-${measureName}-${dimensionName}`}
                    countryIso={countryIso}
                    data={data}
                    dimensionName={dimensionName}
                    lastRow={lastRow}
                    measureName={measureName}
                    optionLabels={optionLabels[measureName]?.[dimensionName]}
                    tableName={tableName}
                  />
                )
              })}

            {xCombinations.map((colCombination, colIdx) => {
              const colMap = Object.fromEntries(xAxisSelection.map((axis, i) => [axis, colCombination[i]])) as Record<
                AxisType,
                string | CountryEntry
              >
              const countryIso = _getCombinationStringValue<CountryIso>(
                colMap[AxisType.countries] ?? rowMap[AxisType.countries]
              )
              const measureName = _getCombinationStringValue(colMap[AxisType.measures] ?? rowMap[AxisType.measures])
              const dimensionName = _getCombinationStringValue(
                colMap[AxisType.dimensions] ?? rowMap[AxisType.dimensions]
              )

              return (
                <Observation
                  key={`${countryIso}-${measureName}-${dimensionName}-observation`}
                  countryIso={countryIso}
                  data={data}
                  dimensionName={dimensionName}
                  lastCol={colIdx === xCombinations.length - 1}
                  lastRow={lastRow}
                  measureName={measureName}
                  optionLabels={optionLabels[measureName]?.[dimensionName]}
                  tableName={tableName}
                />
              )
            })}
          </React.Fragment>
        )
      })}

      <DataCell firstCol noBorder>
        &copy; FRA {`${date.getFullYear()}`}
      </DataCell>
    </DataGrid>
  )
}

export default ResultGrid
