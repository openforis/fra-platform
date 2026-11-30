import React from 'react'
import { useTranslation } from 'react-i18next'

import { Table } from 'meta/assessment/table'

import { useIsDataLocked } from 'client/store/ui/countryReport/hooks/datalock'
import { useIsPrintRoute } from 'client/hooks/routes'
import Button, { ButtonType } from 'client/components/Buttons/Button'
import { IconName } from 'client/components/Icon/types'

import { useOnClick } from './hooks/useOnClick'

type Props = {
  disabled?: boolean
  table: Table
  sectionName: string
}

const ButtonTableClear: React.FC<Props> = (props) => {
  const { disabled, sectionName, table } = props

  const { t } = useTranslation()
  const { print } = useIsPrintRoute()
  const isLocked = useIsDataLocked()
  const onClick = useOnClick({ sectionName, tableName: table.props.name })

  if (print) return null

  return (
    <Button
      disabled={!isLocked && disabled}
      iconName={IconName.trashSimple}
      inverse
      label={t('common.clearTable')}
      onClick={onClick}
      type={ButtonType.danger}
    />
  )
}

export default ButtonTableClear
