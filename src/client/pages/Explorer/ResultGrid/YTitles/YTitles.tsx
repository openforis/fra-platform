import React from 'react'
import { useTranslation } from 'react-i18next'
import classNames from 'classnames'

import { DataTestId } from 'meta/dataTestId/id'
import { AxisType } from 'meta/explorer/selection'

import { DataCell } from 'client/components/DataGrid'
import { CountryOptionField } from 'client/pages/Explorer/ResultGrid/types'
import CountryOptionTitles from 'client/pages/Explorer/ResultGrid/YTitles/CountryOptionTitles'

const yTitleKeys: Record<AxisType, string> = {
  [AxisType.countries]: 'common.countriesAreas',
  [AxisType.dimensions]: 'common.column',
  [AxisType.measures]: 'common.variable',
}

type Props = {
  countryOptionFields: Array<CountryOptionField>
  hasSecondaryXVariable: boolean
  yAxisSelection: Array<AxisType>
}

// Y axis titles, e.g. Countries / Areas
// followed by the country option titles, e.g. ISO3 Code
const YTitles: React.FC<Props> = (props) => {
  const { countryOptionFields, hasSecondaryXVariable, yAxisSelection } = props
  const { t } = useTranslation()

  return (
    <>
      {yAxisSelection.map((axisType, idx) => (
        <React.Fragment key={axisType}>
          <DataCell
            className={classNames('corner-cell', {
              'primary-x-header': !hasSecondaryXVariable,
              'secondary-x-header': hasSecondaryXVariable,
              'secondary-y-header': idx === 1,
            })}
            dataTestId={DataTestId.explorerYTitleHeader}
            firstCol={idx === 0}
            header
          >
            {t(yTitleKeys[axisType])}
          </DataCell>

          {axisType === AxisType.countries && (
            <CountryOptionTitles
              countryOptionFields={countryOptionFields}
              hasSecondaryXVariable={hasSecondaryXVariable}
            />
          )}
        </React.Fragment>
      ))}
    </>
  )
}

export default YTitles
