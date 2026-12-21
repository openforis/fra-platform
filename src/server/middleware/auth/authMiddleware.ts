import { NextFunction, Request, Response } from 'express'

import { _next } from 'server/middleware/auth/_next'
import { _tryCatch } from 'server/middleware/auth/_tryCatch'
import { requireAdmin } from 'server/middleware/auth/admin/admin'
import { requireEditCountryProps } from 'server/middleware/auth/country/edit'
import { requireHandleCountryUpdateRequest } from 'server/middleware/auth/country/handleUpdateRequest'
import { requireRequestCountryUpdate } from 'server/middleware/auth/country/requestUpdate'
import { requireViewCountryUpdateRequest } from 'server/middleware/auth/country/viewUpdateRequest'
import { requireEditDescriptions, requireEditTableData, requireEditTableDataOrDescriptions } from 'server/middleware/auth/data/edit'
import { requireVerifyLinks } from 'server/middleware/auth/data/verifyLinks'
import { requireViewCountries } from 'server/middleware/auth/data/viewCountries'
import { requireViewCountry } from 'server/middleware/auth/data/viewCountry'
import { requireViewCycle } from 'server/middleware/auth/data/viewCycle'
import { requireViewHistory } from 'server/middleware/auth/history/view'
import { requireDeleteTopicMessage } from 'server/middleware/auth/messageTopic/delete'
import { requireEditMessageTopic } from 'server/middleware/auth/messageTopic/edit'
import { requireResolveTopic } from 'server/middleware/auth/messageTopic/resolve'
import { requireEditRepositoryItem } from 'server/middleware/auth/repositoryItem/edit'
import { requireViewRepositoryItem } from 'server/middleware/auth/repositoryItem/view'
import { requireEditUser } from 'server/middleware/auth/user/edit'
import { requireInviteUser } from 'server/middleware/auth/user/invite'
import { requireRemoveUserRole } from 'server/middleware/auth/user/removeRole'
import { requireExportUsers, requireViewUser, requireViewUsers } from 'server/middleware/auth/user/view'
import { Requests } from 'server/utils'

/**
 * @deprecated.
 * This method is deprecated since it's used only in a legacy deprecated endpoint:
 * express.get(ApiEndPoint._Legacy.File.hidden(), AuthMiddleware.requireUser, getHiddenFile)
 * This endpoint will be removed in a later task
 */
const requireUser = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const user = Requests.getUser(req)

  _next(Boolean(user), next)
}

export const AuthMiddleware = {
  requireAdmin: _tryCatch(requireAdmin),
  requireRemoveUserRole: _tryCatch(requireRemoveUserRole),
  requireDeleteTopicMessage: _tryCatch(requireDeleteTopicMessage),
  requireEditRepositoryItem: _tryCatch(requireEditRepositoryItem),
  requireEditCountryProps: _tryCatch(requireEditCountryProps),
  requireEditDescriptions: _tryCatch(requireEditDescriptions),
  requireEditMessageTopic: _tryCatch(requireEditMessageTopic),
  requireEditTableData: _tryCatch(requireEditTableData),
  requireEditTableDataOrDescriptions: _tryCatch(requireEditTableDataOrDescriptions),
  requireEditUser: _tryCatch(requireEditUser),
  requireExportUsers: _tryCatch(requireExportUsers),
  requireHandleCountryUpdateRequest: _tryCatch(requireHandleCountryUpdateRequest),
  requireInviteUser: _tryCatch(requireInviteUser),
  requireRequestCountryUpdate: _tryCatch(requireRequestCountryUpdate),
  requireResolveTopic: _tryCatch(requireResolveTopic),
  requireUser: _tryCatch(requireUser),
  requireVerifyLinks: _tryCatch(requireVerifyLinks),
  requireViewCountries: _tryCatch(requireViewCountries),
  requireViewCountry: _tryCatch(requireViewCountry),
  requireViewCountryUpdateRequest: _tryCatch(requireViewCountryUpdateRequest),
  requireViewCycle: _tryCatch(requireViewCycle),
  requireViewHistory: _tryCatch(requireViewHistory),
  requireViewRepositoryItem: _tryCatch(requireViewRepositoryItem),
  requireViewUser: _tryCatch(requireViewUser),
  requireViewUsers: _tryCatch(requireViewUsers),
}
