import React from 'react'

import { DataTestId } from 'meta/dataTestId/id'

import { DataCell } from 'client/components/DataGrid'
import { CountryEntry, CountryOptionField } from 'client/pages/Explorer/ResultGrid/types'

type Props = {
  countryEntry: CountryEntry
  countryOptionFields: Array<CountryOptionField>
  lastRow: boolean
}

// One cell per country option, e.g. ISO3 Code, Desk study
const CountryOptionCells: React.FC<Props> = (props) => {
  const { countryEntry, countryOptionFields, lastRow } = props

  return (
    <>
      {countryOptionFields.map((field) => (
        <DataCell
          key={field.key}
          className="country-option"
          dataTestId={DataTestId.explorerCountryOption}
          header
          lastRow={lastRow}
        >
          {field.getValue(countryEntry)}
        </DataCell>
      ))}
    </>
  )
}

export default CountryOptionCells
