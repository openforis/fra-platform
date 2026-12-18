import { canDisableUser } from 'meta/auth/authorizer/canDisableUser'
import { canEditCountryProps } from 'meta/auth/authorizer/canEditCountryProps'
import { canEditRepositoryItem } from 'meta/auth/authorizer/canEditRepositoryItem'
import { canEditSectionData } from 'meta/auth/authorizer/canEditSectionData'
import { canEditSomeData } from 'meta/auth/authorizer/canEditSomeData'
import { canEditUser, canEditUserRoleName } from 'meta/auth/authorizer/canEditUser'
import { canEditUserRolePermissions } from 'meta/auth/authorizer/canEditUserRolePermissions'
import { canEditUserRoleProps } from 'meta/auth/authorizer/canEditUserRoleProps'
import { canExportUsers } from 'meta/auth/authorizer/canExportUsers'
import { canHandleCountryUpdateRequest } from 'meta/auth/authorizer/canHandleCountryUpdateRequest'
import { canRequestCountryUpdate } from 'meta/auth/authorizer/canRequestCountryUpdate'
import { canVerifyLinks } from 'meta/auth/authorizer/canVerifyLinks'
import { canViewCountry } from 'meta/auth/authorizer/canViewCountry'
import { canViewCountryUpdateRequest } from 'meta/auth/authorizer/canViewCountryUpdateRequest'
import { canViewCycle } from 'meta/auth/authorizer/canViewCycle'
import { canViewCycleData } from 'meta/auth/authorizer/canViewCycleData'
import { canViewGeo } from 'meta/auth/authorizer/canViewGeo'
import { canViewHistory } from 'meta/auth/authorizer/canViewHistory'
import { canViewHistoryLastApproved } from 'meta/auth/authorizer/canViewHistoryLastApproved'
import { canViewRepositoryItem } from 'meta/auth/authorizer/canViewRepositoryItem'
import { canViewReview } from 'meta/auth/authorizer/canViewReview'
import { canViewUsers } from 'meta/auth/authorizer/canViewUsers'

export const Authorizer = {
  // ==== country
  // edit
  canEditCountryProps,
  // update request
  canHandleCountryUpdateRequest,
  canRequestCountryUpdate,
  canViewCountryUpdateRequest,

  // ==== data
  // edit
  canEditSectionData,
  canEditSomeData,
  // view
  canViewCountry,
  canViewCycle,
  canViewCycleData,
  // links
  canVerifyLinks,

  // ==== geo
  // view
  canViewGeo,

  // ==== history
  // view
  canViewHistory,
  canViewHistoryLastApproved,

  // ==== repository
  // edit
  canEditRepositoryItem,
  // view
  canViewRepositoryItem,

  // ==== review
  // view
  canViewReview,

  // ==== user
  // edit
  canDisableUser,
  canEditUser,
  canEditUserRoleName,
  canEditUserRolePermissions,
  canEditUserRoleProps,
  // export
  canExportUsers,
  // view
  canViewUsers,
}
