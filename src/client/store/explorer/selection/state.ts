import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'
import { SectionName, SectionNames } from 'meta/assessment/section'
import { AxisSelection, AxisType, ExplorerCountryOptions, ExplorerSelection } from 'meta/explorer/selection'

export type ExplorerSelectionState = Record<AssessmentName, Record<CycleName, ExplorerSelection>>

export const defaultAxisSelection: AxisSelection = {
  x: [AxisType.measures, AxisType.dimensions],
  y: [AxisType.countries],
}

export const defaultAxisSelectionBySection: Partial<Record<SectionName, AxisSelection>> = {
  // long format: one row per country and product
  [SectionNames.nonWoodForestProductsRemovals]: {
    x: [AxisType.dimensions],
    y: [AxisType.countries, AxisType.measures],
  },
}

export const defaultExplorerCountryOptions: ExplorerCountryOptions = {
  showDeskStudy: false,
  showIso2: false,
  showIso3: false,
  showM49: false,
}
