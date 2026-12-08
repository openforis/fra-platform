import { AssessmentName } from 'meta/assessment/assessment'
import { CycleName } from 'meta/assessment/cycle'
import { ExplorerCountryOptions, ExplorerSelection } from 'meta/explorer/selection'

export type ExplorerSelectionState = Record<AssessmentName, Record<CycleName, ExplorerSelection>>

export const defaultExplorerCountryOptions: ExplorerCountryOptions = {
  showDeskStudy: false,
  showIso2: false,
  showIso3: false,
  showM49: false,
}
