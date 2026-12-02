import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

import { CountryIso } from 'meta/area/countryIso'
import { Contact } from 'meta/cycleData/contact/contact'
import { ContactField } from 'meta/cycleData/contact/field'

import { ContactsActions } from 'client/store/data/contacts/actions'
import { useAppDispatch } from 'client/store/hooks'
import { useSectionRouteParams } from 'client/hooks/routeParams'
import { ButtonType } from 'client/components/Buttons/Button'
import { useConfirmDialog } from 'client/components/ConfirmDialog/hooks/useConfirmDialog'

type Props = {
  contact: Contact
}

type Returned = () => Promise<void>

export const useDeleteContact = (props: Props): Returned => {
  const { contact } = props

  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const openConfirmDialog = useConfirmDialog()
  const { assessmentName, countryIso, cycleName, sectionName } = useSectionRouteParams<CountryIso>()

  return useCallback<Returned>(async () => {
    const user = `${contact[ContactField.name].value.raw} ${contact[ContactField.surname].value.raw}`
    const confirmed = await openConfirmDialog({
      confirmButtonType: ButtonType.danger,
      confirmLabel: t('common.remove'),
      message: t('userManagement.confirmDelete', { user }),
    })
    if (confirmed) {
      const deleteParams = { contact, assessmentName, cycleName, countryIso, sectionName }
      dispatch(ContactsActions.deleteContact(deleteParams))
    }
  }, [assessmentName, contact, countryIso, cycleName, dispatch, openConfirmDialog, sectionName, t])
}
