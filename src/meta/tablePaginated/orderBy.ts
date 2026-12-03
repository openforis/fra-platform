export enum TablePaginatedOrderByDirection {
  asc = 'asc',
  desc = 'desc',
}

// Allowed sort properties per table - validated in server/validators.ts
export enum CountriesOrderBy {
  countryName = 'country_name',
  invitationsAcceptedCount = 'invitations_accepted_count',
  invitationsSentCount = 'invitations_sent_count',
  lastEdit = 'last_edit',
  lastInAccepted = 'last_in_accepted',
  lastInApproval = 'last_in_approval',
  lastInReview = 'last_in_review',
  status = 'status',
  usersCount = 'users_count',
}

export enum InvitationsOrderBy {
  acceptedAt = 'accepted_at',
  invitedAt = 'invited_at',
  role = 'role',
  userEmail = 'u.email',
}

export enum LinksOrderBy {
  code = 'code',
  link = 'link',
}

export enum RepositoryOrderBy {
  access = 'access',
  createdAt = 'createdAt',
  linked = 'linked',
  name = 'name',
}

export enum UsersOrderBy {
  fullName = 'full_name',
}

export type TablePaginatedOrderByProperty =
  | CountriesOrderBy
  | InvitationsOrderBy
  | LinksOrderBy
  | RepositoryOrderBy
  | UsersOrderBy

export type TablePaginatedOrderBy = {
  direction?: TablePaginatedOrderByDirection
  property?: string
}
