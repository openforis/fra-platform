import React from 'react'
import { useTranslation } from 'react-i18next'

const UnderReview: React.FC = () => {
  const { t } = useTranslation()

  return <div>{t('assessment.updateRequest.underReview')}</div>
}

export default UnderReview
