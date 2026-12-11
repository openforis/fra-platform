import { useMemo } from 'react'

import { useCycleRouteParams } from 'client/hooks/routeParams'
import { useIsPrintRoute } from 'client/hooks/routes'

export const useIsFooterVisible = (): boolean => {
  const { assessmentName, cycleName } = useCycleRouteParams()
  const { print } = useIsPrintRoute()

  return useMemo<boolean>(() => !print && !!cycleName && !!assessmentName, [assessmentName, cycleName, print])
}
