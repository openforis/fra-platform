import { Section, SectionProps, SubSection, SubSectionProps } from 'meta/assessment/section'
import { UUID } from 'meta/uuid/uuid'
import { Objects } from 'utils/objects'

interface SectionDB {
  id: number
  uuid: string
  parent_uuid: null
  props: SectionProps & { cycles: Array<string> }
  sub_sections?: Array<SubSection>
}

interface SubSectionDB {
  id: number
  uuid: string
  parent_uuid?: UUID
  props: SubSectionProps & { cycles: Array<string> }
}

export const SubSectionAdapter = (subSection: SubSectionDB): SubSection => {
  const { parent_uuid, props, ...restSubSection } = subSection
  const { anchors, dataExport, descriptions, hidden, hints, labels, ...restProps } = props

  return {
    ...restSubSection,
    parentUuid: parent_uuid,
    props: {
      ...Objects.camelize(restProps),
      anchors,
      dataExport,
      descriptions,
      hidden,
      hints,
      labels,
    },
  }
}

export const SectionAdapter = (section: SectionDB): Section => {
  const { props, sub_sections, ...restSection } = section

  return {
    ...Objects.camelize(restSection),
    props,
    subSections: sub_sections?.map(SubSectionAdapter),
  }
}
