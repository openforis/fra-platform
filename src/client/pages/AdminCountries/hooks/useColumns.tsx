import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { CountrySummary } from 'meta/area/countrySummary'
import { CountriesOrderBy } from 'meta/tablePaginated/orderBy'
import { Dates } from 'utils/dates'

import { useRefreshActivities } from 'client/hooks/useRefreshActivities'
import CountryStatusIndicator from 'client/components/CountryStatusIndicator'
import CountryLink from 'client/components/Links/CountryLink'
import { Column } from 'client/components/TablePaginated'
import RefreshActivitiesButton from 'client/pages/AdminCountries/RefreshActivitiesButton'

const DateCell: React.FC<{ date: string }> = (props) => {
  const { date } = props
  const { t } = useTranslation()

  return <span>{date ? Dates.getRelativeDate(date, t) : '-'}</span>
}

type Returned = Array<Column<CountrySummary>>

export const useColumns = (): Returned => {
  const { t } = useTranslation()
  const { isRefreshing, refreshActivities } = useRefreshActivities()

  return useMemo<Returned>(
    () => [
      {
        component: ({ datum }) => <CountryLink countryIso={datum.countryIso} />,
        header: t('common.country'),
        key: 'country',
        orderByProperty: CountriesOrderBy.countryName,
      },
      {
        component: ({ datum: { status } }) => <CountryStatusIndicator status={status} />,
        header: t('common.status'),
        key: 'status',
        orderByProperty: CountriesOrderBy.status,
      },
      {
        component: ({ datum: { lastEdit } }) => <DateCell date={lastEdit} />,
        header: t('common.lastEdit'),
        key: 'lastEdit',
        orderByProperty: CountriesOrderBy.lastEdit,
      },
      {
        component: ({ datum: { lastInReview } }) => <DateCell date={lastInReview} />,
        header: t('common.submittedToReview'),
        key: 'lastInReview',
        orderByProperty: CountriesOrderBy.lastInReview,
      },
      {
        component: ({ datum: { lastInApproval } }) => <DateCell date={lastInApproval} />,
        header: t('common.submittedForApproval'),
        key: 'lastInApproval',
        orderByProperty: CountriesOrderBy.lastInApproval,
      },
      {
        component: ({ datum: { lastInAccepted } }) => <DateCell date={lastInAccepted} />,
        header: t('common.accepted'),
        key: 'lastInAccepted',
        orderByProperty: CountriesOrderBy.lastInAccepted,
      },
      {
        component: ({ datum }) => <span>{datum.usersCount}</span>,
        header: t('admin.usersCount'),
        key: 'usersCount',
        orderByProperty: CountriesOrderBy.usersCount,
      },
      {
        component: ({ datum }) => <span>{datum.invitationsSentCount}</span>,
        header: t('admin.invitationsSentCount'),
        key: 'invitationsSentCount',
        orderByProperty: CountriesOrderBy.invitationsSentCount,
      },
      {
        component: ({ datum }) => <span>{datum.invitationsAcceptedCount}</span>,
        header: t('admin.invitationsAcceptedCount'),
        key: 'invitationsAcceptedCount',
        orderByProperty: CountriesOrderBy.invitationsAcceptedCount,
      },
      {
        component: ({ datum }) => (
          <RefreshActivitiesButton
            disabled={isRefreshing}
            onClick={() => refreshActivities({ countryIso: datum.countryIso })}
          />
        ),
        header: t('landing.sections.recentActivity'),
        key: 'refreshActivities',
      },
    ],
    [isRefreshing, refreshActivities, t]
  )
}
