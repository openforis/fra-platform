import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { TablePaginatedOrderByProperty } from 'meta/tablePaginated/orderBy'
import { UserInvitationSummary } from 'meta/user/invitationSummary'
import { Users } from 'meta/user/users'
import { Dates } from 'utils/dates'

import CountryLink from 'client/components/Links/CountryLink'
import { Column } from 'client/components/TablePaginated'
import Expired from 'client/pages/AdminInvitations/Expired'

const dateformat = 'yyyy-MM-dd HH:mm:ss'
const formatDateTime = (date: string): string => {
  if (!date) return '-'
  return Dates.format(Dates.parseISO(date), dateformat)
}

export const useColumns = (): Array<Column<UserInvitationSummary>> => {
  const { t } = useTranslation()

  return useMemo<Array<Column<UserInvitationSummary>>>(
    () => [
      {
        component: ({ datum }) => (datum.countryIso ? <CountryLink countryIso={datum.countryIso} /> : <span>-</span>),
        header: t('common.country'),
        key: 'country',
      },
      {
        component: ({ datum }) => <span>{datum.email}</span>,
        header: t('common.email'),
        key: 'email',
        orderByProperty: TablePaginatedOrderByProperty.userEmail,
      },
      {
        component: ({ datum }) => <span>{t(Users.getI18nRoleLabelKey(datum.role))}</span>,
        header: t('common.role'),
        key: 'role',
        orderByProperty: TablePaginatedOrderByProperty.role,
      },
      {
        component: ({ datum }) => <span>{formatDateTime(datum.invitedAt)}</span>,
        header: t('common.invited'),
        key: 'invited_at',
        orderByProperty: TablePaginatedOrderByProperty.invitedAt,
      },
      {
        component: ({ datum }) => <span>{formatDateTime(datum.acceptedAt)}</span>,
        header: t('common.accepted'),
        key: 'accepted_at',
        orderByProperty: TablePaginatedOrderByProperty.acceptedAt,
      },
      {
        component: ({ datum }) => <Expired userInvitation={datum} />,
        header: t('common.expired'),
        key: 'expired',
      },
    ],
    [t]
  )
}
