import { useMemo } from 'react'

import { Axis, AxisSelection } from 'meta/explorer/selection'

import { getCountryAxis } from './useCountryAxis'

type Props = {
  axisSelection: AxisSelection
}

type Returned = boolean

// TODO: This hook will be removed next PR
export const useCountryOptionsEnabled = (props: Props): Returned => {
  const { axisSelection } = props

  return useMemo<Returned>(() => {
    const { x: xAxisSelection } = axisSelection ?? {}
    const countryAxis = getCountryAxis(axisSelection)

    if (countryAxis === Axis.x) return xAxisSelection.length === 1
    return countryAxis === Axis.y
  }, [axisSelection])
}
