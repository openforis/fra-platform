import { ExplorerCountryOptions } from 'meta/explorer/selection'

const _defaultCountryOptions: ExplorerCountryOptions = {
  showDeskStudy: false,
  showIso2: false,
  showIso3: false,
  showM49: false,
}

export const getDefaultCountryOptions = (): ExplorerCountryOptions => _defaultCountryOptions
