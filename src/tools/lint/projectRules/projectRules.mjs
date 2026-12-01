// Project linting rules for oxlint that have no native version
// loaded through oxlint jsPlugins
import { noForIn } from './noForIn/noForIn.mjs'

export default {
  meta: { name: 'project' },
  rules: {
    'no-for-in': noForIn,
  },
}
