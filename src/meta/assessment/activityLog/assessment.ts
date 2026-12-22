import { CountryStatus } from 'meta/area/countryStatus'
import { CountryUpdateRequest } from 'meta/area/countryUpdateRequest'
import { ActivityLog, ActivityLogMessage } from 'meta/assessment/activityLog'
import { ActivityLogTarget } from 'meta/assessment/activityLog/target'
import { Assessment, AssessmentBase } from 'meta/assessment/assessment'
import { Cycle } from 'meta/assessment/cycle'

export type AssessmentTargets = {
  [ActivityLogMessage.assessmentCreate]: AssessmentBase
  [ActivityLogMessage.assessmentCycleCreate]: Assessment
  [ActivityLogMessage.assessmentCycleDelete]: Cycle
  [ActivityLogMessage.assessmentCycleRename]: Cycle
  [ActivityLogMessage.assessmentStatusUpdate]: { status: CountryStatus }
  [ActivityLogMessage.countryUpdateRequestApprove]: CountryUpdateRequest
  [ActivityLogMessage.countryUpdateRequestCreate]: CountryUpdateRequest
  [ActivityLogMessage.countryUpdateRequestReject]: CountryUpdateRequest
  [ActivityLogMessage.cyclePublish]: Cycle
}

export type ActivityLogAssessmentCreate = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.assessmentCreate>,
  ActivityLogMessage.assessmentCreate
>

export type ActivityLogCycleCreate = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.assessmentCycleCreate>,
  ActivityLogMessage.assessmentCycleCreate
>

export type ActivityLogCycleDelete = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.assessmentCycleDelete>,
  ActivityLogMessage.assessmentCycleDelete
>

export type ActivityLogCycleRename = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.assessmentCycleRename>,
  ActivityLogMessage.assessmentCycleRename
>

export type ActivityLogAssessmentStatusUpdate = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.assessmentStatusUpdate>,
  ActivityLogMessage.assessmentStatusUpdate
>

export type ActivityLogCyclePublish = ActivityLog<ActivityLogTarget<ActivityLogMessage.cyclePublish>, ActivityLogMessage.cyclePublish>

export type ActivityLogCountryUpdateRequestCreate = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.countryUpdateRequestCreate>,
  ActivityLogMessage.countryUpdateRequestCreate
>

export type ActivityLogCountryUpdateRequestReject = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.countryUpdateRequestReject>,
  ActivityLogMessage.countryUpdateRequestReject
>

export type ActivityLogCountryUpdateRequestApprove = ActivityLog<
  ActivityLogTarget<ActivityLogMessage.countryUpdateRequestApprove>,
  ActivityLogMessage.countryUpdateRequestApprove
>
