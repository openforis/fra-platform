import { ExpressionContext } from 'lib/expressionEvaluator/context'
import { ExpressionNodeEvaluator, LiteralExpression } from 'lib/expressionEvaluator/node'

export class LiteralEvaluator<C extends ExpressionContext> extends ExpressionNodeEvaluator<C, LiteralExpression> {
  evaluate(expressionNode: LiteralExpression): LiteralExpression['raw'] {
    return expressionNode.raw
  }
}
