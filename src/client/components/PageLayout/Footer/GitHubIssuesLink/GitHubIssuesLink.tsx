import React from 'react'
import { useTranslation } from 'react-i18next'

import { Users } from 'meta/user/users'

import { useCycle } from 'client/store/meta/hooks/cycles'
import { useUser } from 'client/store/user/hooks/user'
import Icon from 'client/components/Icon'
import { IconName } from 'client/components/Icon/types'

const GitHubIssuesLink: React.FC = () => {
  const { t } = useTranslation()
  const cycle = useCycle()
  const user = useUser()

  if (!user) return null
  const reviewer = Users.isAdministrator(user) || (cycle && Users.isAReviewer(user, cycle))
  if (!reviewer) return null

  return (
    <>
      <div className="separator" />
      <a className="footer__github" href="https://github.com/openforis/fra-platform/issues" rel="noreferrer" target="_blank">
        <Icon className="footer__github-icon" name={IconName.github} />
        {t('common.issues')}
      </a>
    </>
  )
}

export default GitHubIssuesLink
