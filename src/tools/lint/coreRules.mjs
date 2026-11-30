// ESLint core rules that oxlint has no native version of, loaded through oxlint jsPlugins
import { builtinRules } from 'eslint/use-at-your-own-risk'

export default {
  meta: { name: 'core' },
  rules: Object.fromEntries(
    ['camelcase', 'lines-between-class-members', 'no-restricted-syntax'].map((name) => [name, builtinRules.get(name)])
  ),
}
