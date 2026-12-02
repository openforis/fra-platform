import { ExpressionContext } from 'lib/expressionEvaluator/context'
import { ExpressionNodeEvaluator, ThisExpression } from 'lib/expressionEvaluator/node'

export class ThisEvaluator<C extends ExpressionContext> extends ExpressionNodeEvaluator<C, ThisExpression> {
  evaluate(): any {
    return 'this'
  }
}
