import { AxisSelection, AxisType } from 'meta/explorer/selection'

// Static order on each axis: country, variable, column
const _axisTypeOrder: Array<AxisType> = [AxisType.countries, AxisType.measures, AxisType.dimensions]

const _sortAxisTypes = <T extends AxisSelection['x']>(axisTypes: T): T =>
  [...axisTypes].sort((a, b) => _axisTypeOrder.indexOf(a) - _axisTypeOrder.indexOf(b)) as T

export const sortAxisSelection = (axisSelection: AxisSelection): AxisSelection => ({
  x: _sortAxisTypes(axisSelection.x),
  y: _sortAxisTypes(axisSelection.y),
})
