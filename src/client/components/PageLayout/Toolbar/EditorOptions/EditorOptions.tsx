import './EditorOptions.scss'
import React from 'react'

import { useCanViewHistoryLastApproved } from 'client/store/user/hooks/auth'
import { useUserHasRoleInCountry } from 'client/store/user/hooks/roles'
import ButtonHistory from 'client/components/PageLayout/Toolbar/ButtonHistory'
import UpdateRequest from 'client/components/PageLayout/Toolbar/EditorOptions/UpdateRequest'
import Lock from 'client/components/PageLayout/Toolbar/Lock'
import Status from 'client/components/PageLayout/Toolbar/Status'

const EditorOptions: React.FC = () => {
  const canViewHistory = useCanViewHistoryLastApproved()
  const userHasRoleInCountry = useUserHasRoleInCountry()

  return (
    <div className="toolbar-editor">
      <Lock />
      <div className="toolbar__separator" />
      {userHasRoleInCountry && <Status />}

      {canViewHistory && (
        <>
          <div className="toolbar__separator" />
          <ButtonHistory />
        </>
      )}
      <UpdateRequest />
    </div>
  )
}

export default EditorOptions
