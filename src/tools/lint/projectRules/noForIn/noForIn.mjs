export const noForIn = {
  meta: {
    type: 'problem',
    messages: {
      forbidden: 'for..in loops iterate over the prototype chain; use Object.{keys,values,entries} instead.',
    },
    schema: [],
  },
  create: (context) => ({
    ForInStatement: (node) => context.report({ messageId: 'forbidden', node }),
  }),
}
