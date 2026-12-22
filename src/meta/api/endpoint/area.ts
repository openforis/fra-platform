import { apiPath } from 'meta/api/endpoint/_utils'

export const Area = {
  country: (): string => apiPath('area', 'country'),
  countryProp: (): string => apiPath('area', 'country', 'prop'),
  countryUpdateRequest: (): string => apiPath('area', 'country', 'update-request'),
  countryUpdateRequestApprove: (): string => apiPath('area', 'country', 'update-request', 'approve'),
  countryUpdateRequestReject: (): string => apiPath('area', 'country', 'update-request', 'reject'),
  areas: (): string => apiPath('area', 'areas'),
}
