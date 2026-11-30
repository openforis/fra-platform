import React from 'react'
import { Navigate } from 'react-router'

import { AssessmentNames } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'
import { CycleNames } from 'meta/assessment/cycle/names'
import { Routes } from 'meta/routes/routes'

import { useCanViewCycleData } from 'client/store/user/hooks/auth'
import { useIsDataExportView } from 'client/hooks/dataExport'
import { useCycleRouteParams } from 'client/hooks/routeParams'
import SectionWrapper from 'client/pages/Country/SectionWrapper'
import Section from 'client/pages/Section'

import { useGetTableSections } from './hooks/useGetTableSections'
import { DataExportView, ExplorerView } from './LazyComponents'

const explorerCycleNames: Array<CycleName> = [CycleNames._2025, CycleNames.latest, CycleNames.latest2]

const SectionAreaSwitch: React.FC = () => {
  useGetTableSections()
  const isDataExportView = useIsDataExportView()
  const canViewCycleData = useCanViewCycleData()

  const { assessmentName, cycleName } = useCycleRouteParams()
  const isFraExplorerCycle = assessmentName === AssessmentNames.fra && explorerCycleNames.includes(cycleName)
  const DataComponent = isFraExplorerCycle ? ExplorerView : DataExportView
  const Component = isDataExportView ? DataComponent : Section

  if (isDataExportView && !canViewCycleData) {
    return <Navigate replace to={Routes.Root.path.absolute} />
  }

  return (
    <SectionWrapper>
      <Component />
    </SectionWrapper>
  )
}

export default SectionAreaSwitch
