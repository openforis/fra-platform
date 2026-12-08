import { SectionName, SectionNames } from 'meta/assessment/section'
import { AxisSelection, AxisType } from 'meta/explorer/selection'

const _defaultAxisSelection: AxisSelection = {
  x: [AxisType.measures, AxisType.dimensions],
  y: [AxisType.countries],
}

const _defaultAxisSelectionBySection: Partial<Record<SectionName, AxisSelection>> = {
  // long format: one row per country and product
  [SectionNames.nonWoodForestProductsRemovals]: {
    x: [AxisType.dimensions],
    y: [AxisType.countries, AxisType.measures],
  },
}

const getDefaultAxisSelection = (sectionName: SectionName): AxisSelection =>
  _defaultAxisSelectionBySection[sectionName] ?? _defaultAxisSelection

export const Explorers = {
  getDefaultAxisSelection,
}
