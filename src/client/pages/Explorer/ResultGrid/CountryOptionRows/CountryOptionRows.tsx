import React from 'react'

import { DataTestId } from 'meta/dataTestId/id'

import { DataCell } from 'client/components/DataGrid'
import { Combination, CountryEntry, CountryOptionField } from 'client/pages/Explorer/ResultGrid/types'

type Props = {
  countryOptionFields: Array<CountryOptionField>
  hasSecondaryYVariable: boolean
  xCombinations: Array<Combination>
}

// One row per country option, e.g. ISO3 Code, with countries on the X axis
// Country is always the first X variable: one cell per column, repeated per country
const CountryOptionRows: React.FC<Props> = (props) => {
  const { countryOptionFields, hasSecondaryYVariable, xCombinations } = props

  return (
    <>
      {countryOptionFields.map((field) => (
        <React.Fragment key={field.key}>
          <DataCell firstCol header>
            {field.label}
          </DataCell>
          {hasSecondaryYVariable && <DataCell className="secondary-y-header" header />}

          {xCombinations.map((colCombination, colIdx) => (
            <DataCell
              key={colCombination.map((value) => (typeof value === 'string' ? value : value.countryIso)).join('-')}
              className="country-option"
              dataTestId={DataTestId.explorerCountryOption}
              header
              lastCol={colIdx === xCombinations.length - 1}
            >
              {field.getValue(colCombination[0] as CountryEntry)}
            </DataCell>
          ))}
        </React.Fragment>
      ))}
    </>
  )
}

export default CountryOptionRows
