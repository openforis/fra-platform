import { CountryIso } from 'meta/area/countryIso'
import { CycleUuid } from 'meta/assessment/cycle'
import { UUID } from 'meta/uuid/uuid'

export enum CountryUpdateRequestStatus {
  approved = 'approved',
  pending = 'pending',
  rejected = 'rejected',
}

export type CountryUpdateRequest = {
  countryIso: CountryIso
  createdAt: string
  cycleUuid: CycleUuid
  handledAt?: string
  id: number
  messageHandler?: string
  messageRequester?: string
  status: CountryUpdateRequestStatus
  userUuidHandler?: UUID
  userUuidRequester: UUID
  uuid: UUID
}

export type CountryUpdateRequestSummary = Omit<CountryUpdateRequest, 'messageHandler' | 'messageRequester'>
