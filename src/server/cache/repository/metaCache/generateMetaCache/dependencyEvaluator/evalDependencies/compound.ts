import { ExpressionContext } from 'lib/expressionEvaluator/context'
import { CompoundExpression, ExpressionNodeEvaluator } from 'lib/expressionEvaluator/node'

export class CompoundEvaluator<C extends ExpressionContext> extends ExpressionNodeEvaluator<C, CompoundExpression> {
  evaluate(): any {
    throw new Error(`compound not supported`)
  }
}
