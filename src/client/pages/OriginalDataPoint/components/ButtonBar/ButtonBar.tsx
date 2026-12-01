import './ButtonBar.scss'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Routes } from 'meta/routes/routes'

import { useIsOriginalDataPointUpdating } from 'client/store/data/originalDataPoint/hooks/originalDataPoint'
import { useOriginalDataPointRouteParams } from 'client/hooks/routeParams'
import Button, { ButtonSize, ButtonType, useButtonClassName } from 'client/components/Buttons/Button'
import Icon from 'client/components/Icon'
import { IconName } from 'client/components/Icon/types'
import { useIsEditODPEnabled } from 'client/pages/OriginalDataPoint/hooks/useIsEditODPEnabled'

import { useOnDelete } from './hooks/useOnDelete'

const ButtonBar: React.FC = () => {
  const { t } = useTranslation()
  const { assessmentName, countryIso, cycleName, sectionName } = useOriginalDataPointRouteParams()
  const isOriginalDataPointUpdating = useIsOriginalDataPointUpdating()
  const canEdit = useIsEditODPEnabled()

  const sectionLink = Routes.Section.generatePath({ countryIso, assessmentName, cycleName, sectionName })
  const disabled = isOriginalDataPointUpdating
  const doneClassName = useButtonClassName({ disabled, size: ButtonSize.m })
  const onDelete = useOnDelete({ sectionLink })

  if (!canEdit) {
    return null
  }

  return (
    <div className="odp__button-bar">
      <Link className={doneClassName} to={sectionLink}>
        <Icon name={IconName.checkbox} />
        {t('nationalDataPoint.doneEditing')}
      </Link>

      <div className="odp-v-divider" />

      <Button
        disabled={disabled}
        iconName={IconName.trashSimple}
        label={t('common.delete')}
        onClick={onDelete}
        size={ButtonSize.m}
        type={ButtonType.danger}
      />
    </div>
  )
}

export default ButtonBar
