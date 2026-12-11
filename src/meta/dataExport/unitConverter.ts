import { UnitFactors } from 'meta/dataExport/unitFactor'
import { Numbers } from 'utils/numbers'

export const UnitConverter = {
  convertValue: (value: number | string, unit: string, factor: string): string =>
    Numbers.format(Numbers.mul(value, UnitFactors[unit][factor])) as string,
}
