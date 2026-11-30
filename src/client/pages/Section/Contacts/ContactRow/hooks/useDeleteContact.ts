import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { Contact } from 'meta/cycleData/contact/contact'
import { ContactField } from 'meta/cycleData/contact/field'

import { ContactsActions } from 'client/store/data/contacts/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useSectionRouteParams } from 'client/hooks/routeParams'
import { useConfirm } from 'client/components/ConfirmDialog/context'

type Props = {
  contact: Contact
}

type Returned = () => Promise<void>

export const useDeleteContact = (props: Props): Returned => {
  const { contact } = props

  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const confirm = useConfirm()
  const { assessmentName, countryIso, cycleName, sectionName } = useSectionRouteParams<CountryIso>()

  return useCallback<Returned>(async () => {
    const user = `${contact[ContactField.name].value.raw} ${contact[ContactField.surname].value.raw}`
    const confirmed = await confirm({
      confirmLabel: t('common.remove'),
      message: t('userManagement.confirmDelete', { user }),
    })
    if (confirmed) {
      const deleteParams = { contact, assessmentName, cycleName, countryIso, sectionName }
      dispatch(ContactsActions.deleteContact(deleteParams))
    }
  }, [assessmentName, confirm, contact, countryIso, cycleName, dispatch, sectionName, t])
}
