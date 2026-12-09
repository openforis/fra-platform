import './CountryOptions.scss'
import React from 'react'
import { useTranslation } from 'react-i18next'

import { ExplorerCountryOptions } from 'meta/explorer/selection'

import ButtonCheckbox, { ButtonCheckboxVariant } from 'client/components/Buttons/ButtonCheckbox'
import Flex from 'client/components/Layout/Flex'

import { useCheckboxes } from './hooks/useCheckboxes'

type Props = {
  options: ExplorerCountryOptions
  toggleOption: (key: keyof ExplorerCountryOptions) => void
}

const CountryOptions: React.FC<Props> = (props: Props) => {
  const { options, toggleOption } = props
  const { t } = useTranslation()

  const checkboxes = useCheckboxes()

  return (
    <>
      <h2 className="options-title">{t('common.countriesAreas')}</h2>
      <Flex alignItems="start" className="country-options" gap="8">
        {checkboxes.map(({ key, label }) => (
          <ButtonCheckbox
            key={key}
            checked={options[key]}
            label={label}
            onClick={() => toggleOption(key)}
            variant={ButtonCheckboxVariant.checkbox}
          />
        ))}
      </Flex>
    </>
  )
}

export default CountryOptions
