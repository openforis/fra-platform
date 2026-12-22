import { User } from 'meta/user/user'

export enum ActivityLogMessage {
  assessmentCreate = 'assessmentCreate',
  assessmentCycleCreate = 'assessmentCycleCreate',
  assessmentCycleDelete = 'assessmentCycleDelete',
  assessmentCycleRename = 'assessmentCycleRename',
  assessmentStatusUpdate = 'assessmentStatusUpdate',
  contactCreate = 'contactCreate',
  contactDelete = 'contactDelete',
  contactUpdate = 'contactUpdate',
  countryUpdateRequestApprove = 'countryUpdateRequestApprove',
  countryUpdateRequestCreate = 'countryUpdateRequestCreate',
  countryUpdateRequestReject = 'countryUpdateRequestReject',
  cyclePublish = 'cyclePublish',
  descriptionUpdate = 'descriptionUpdate',
  fileCreate = 'fileCreate',
  invitationAccept = 'invitationAccept',
  invitationAdd = 'invitationAdd',
  invitationRemove = 'invitationRemove',
  linksCheckComplete = 'linksCheckComplete',
  linksCheckFail = 'linksCheckFail',
  linksCheckStart = 'linksCheckStart',
  linkUpdate = 'linkUpdate',
  messageCreate = 'messageCreate',
  messageMarkDeleted = 'messageMarkDeleted',
  nodeValueCalculatedUpdate = 'nodeValueCalculatedUpdate',
  nodeValueImport = 'nodeValueImport',
  nodeValueEstimate = 'nodeValueEstimate',
  nodeValuesEstimationCreate = 'nodeValuesEstimationCreate',
  nodeValueUpdate = 'nodeValueUpdate',
  originalDataPointCreate = 'originalDataPointCreate',
  originalDataPointRemove = 'originalDataPointRemove',
  originalDataPointUpdateDataSources = 'originalDataPointUpdateDataSources',
  originalDataPointUpdateCommentExtentOfForest = 'originalDataPointUpdateCommentExtentOfForest',
  originalDataPointUpdateCommentForestCharacteristics = 'originalDataPointUpdateCommentForestCharacteristics',
  originalDataPointUpdateNationalClasses = 'originalDataPointUpdateNationalClasses',
  originalDataPointUpdateOriginalData = 'originalDataPointUpdateOriginalData',
  originalDataPointUpdateYear = 'originalDataPointUpdateYear',
  repositoryItemCreate = 'repositoryItemCreate',
  repositoryItemDelete = 'repositoryItemDelete',
  repositoryItemUpdate = 'repositoryItemUpdate',
  sectionCreate = 'sectionCreate',
  sectionDelete = 'sectionDelete',
  sectionUpdate = 'sectionUpdate',
  tableCreate = 'tableCreate',
  tableDelete = 'tableDelete',
  tableSectionCreate = 'tableSectionCreate',
  tableSectionDelete = 'tableSectionDelete',
  tableSectionUpdate = 'tableSectionUpdate',
  tableUpdate = 'tableUpdate',
  tableValuesClear = 'tableValuesClear',
  topicStatusChange = 'topicStatusChange',
  userPasswordChange = 'userPasswordChange',
  userRemove = 'userRemove',
  userRoleUpdatePermissions = 'userRoleUpdatePermissions',
  userRoleUpdateProps = 'userRoleUpdateProps',
  userRoleUpdateRole = 'userRoleUpdateRole',
  userRoleDeleteRole = 'userRoleDeleteRole',
  userRolesUpdate = 'userRolesUpdate',
  userUpdate = 'userUpdate',
  usersMerge = 'usersMerge',

  /** @deprecated No longer written, replaced by the originalDataPointUpdate* messages. Kept to read old logs. */
  originalDataPointUpdate = 'originalDataPointUpdate',
}

export interface ActivityLog<Target, Message extends ActivityLogMessage = ActivityLogMessage> {
  countryIso?: string
  id?: number
  message: Message
  nationalDataPointYear?: number | null
  section: string
  target: Target
  time?: string
  user: User
}
