import { CycleNames } from 'meta/assessment/cycle/names'
import { SectionNames } from 'meta/assessment/section'
import { TableNames } from 'meta/assessment/table'

import { buildSeedValues, type TableLocation, type TableSeedValue } from 'test/e2e/api/table'

const nwfp = {
  cycleName: CycleNames.latest,
  sectionName: SectionNames.nonWoodForestProductsRemovals,
  tableName: TableNames.nonWoodForestProductsRemovals,
} as const
const otherLandWithTreeCover = {
  cycleName: CycleNames.latest,
  sectionName: 'otherLandWithTreeCover',
  tableName: TableNames.otherLandWithTreeCover,
} as const

export const nwfpValues: Array<TableSeedValue> = [
  { colName: 'key_species', value: 'Chanterelle', variableName: 'product_1' },
  { colName: 'product_name', value: 'Mushrooms', variableName: 'product_1' },
  { colName: 'quantity', value: '250', variableName: 'product_1' },
]

export const otherLandWithTreeCoverValues: Array<TableSeedValue> = buildSeedValues(['2020'], { tree_orchards: '10' })

export const x04Nwfp: TableLocation = { countryIso: 'X04', ...nwfp }
export const x04OtherLandWithTreeCover: TableLocation = { countryIso: 'X04', ...otherLandWithTreeCover }

export const x05Nwfp: TableLocation = { countryIso: 'X05', ...nwfp }

export const x06Nwfp: TableLocation = { countryIso: 'X06', ...nwfp }
export const x06OtherLandWithTreeCover: TableLocation = { countryIso: 'X06', ...otherLandWithTreeCover }

export const x07Nwfp: TableLocation = { countryIso: 'X07', ...nwfp }

export const x08OtherLandWithTreeCover: TableLocation = { countryIso: 'X08', ...otherLandWithTreeCover }

export const x09Nwfp: TableLocation = { countryIso: 'X09', ...nwfp }
export const x09OtherLandWithTreeCover: TableLocation = { countryIso: 'X09', ...otherLandWithTreeCover }
