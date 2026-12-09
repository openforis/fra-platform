import React from 'react'
import classNames from 'classnames'

import { DataTestId } from 'meta/dataTestId/id'

import { DataCell } from 'client/components/DataGrid'
import { CountryOptionField } from 'client/pages/Explorer/ResultGrid/types'

type Props = {
  countryOptionFields: Array<CountryOptionField>
  hasSecondaryXVariable: boolean
}

// Country option titles, e.g. ISO3 Code, Desk study
const CountryOptionTitles: React.FC<Props> = (props) => {
  const { countryOptionFields, hasSecondaryXVariable } = props

  return (
    <>
      {countryOptionFields.map((field) => (
        <DataCell
          key={field.key}
          className={classNames('country-option-title', {
            'primary-x-header': !hasSecondaryXVariable,
            'secondary-x-header': hasSecondaryXVariable,
          })}
          dataTestId={DataTestId.explorerYTitleHeader}
          header
        >
          {field.label}
        </DataCell>
      ))}
    </>
  )
}

export default CountryOptionTitles
