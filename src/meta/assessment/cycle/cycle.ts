import { UUID } from 'meta/uuid/uuid'

export type CycleName = string
export type CycleUuid = string

export enum CycleStatus {
  draft = 'draft',
  editing = 'editing',
  published = 'published',
}

export enum CycleType {
  base = 'base',
  newUpdate = 'newUpdate',
  update = 'update',
}

export type CycleNDPProps = {
  dataSources: {
    version: 1 | 2 // 1: vertical layout - 2: horizontal layout (same as table sections)
  }
}

export type CycleProps = {
  dashboard?: { region?: boolean }
  dateCreated: string
  datePublished?: string
  disabledReviewerEmailReminders?: boolean
  status: CycleStatus
  ndp?: CycleNDPProps
  type: CycleType
}

export interface Cycle {
  readonly assessmentUuid: UUID
  cycleUuidSource?: CycleUuid
  id: number
  name: CycleName
  props: CycleProps
  uuid: CycleUuid
}
