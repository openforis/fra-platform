export enum CountryUpdateRequestStatus {
  approved = 'approved',
  pending = 'pending',
  rejected = 'rejected',
}

export type CountryUpdateRequestSummary = {
  status: CountryUpdateRequestStatus
}
