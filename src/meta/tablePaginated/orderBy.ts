export enum TablePaginatedOrderByDirection {
  asc = 'asc',
  desc = 'desc',
}

// Allow properties for sorting - validated in server/validators.ts
export enum TablePaginatedOrderByProperty {
  acceptedAt = 'accepted_at',
  access = 'access',
  code = 'code',
  countryName = 'country_name',
  createdAt = 'createdAt',
  fullName = 'full_name',
  invitationsAcceptedCount = 'invitations_accepted_count',
  invitationsSentCount = 'invitations_sent_count',
  invitedAt = 'invited_at',
  lastEdit = 'last_edit',
  lastInAccepted = 'last_in_accepted',
  lastInApproval = 'last_in_approval',
  lastInReview = 'last_in_review',
  link = 'link',
  linked = 'linked',
  name = 'name',
  role = 'role',
  status = 'status',
  userEmail = 'u.email',
  usersCount = 'users_count',
}

export type TablePaginatedOrderBy = {
  direction?: TablePaginatedOrderByDirection
  property?: string
}
