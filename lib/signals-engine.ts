import { Candle, ParsedRule, RuleCondition, Indicator, Signal, CalculatedIndicators } from '@/types';
import { calculateIndicators, extractIndicators, didCrossAbove, didCrossBelow } from './indicators';

/**
 * Signals Engine - Evaluates strategy rules against market data
 */

export interface EvaluationContext {
  currentCandles: Candle[];
  previousCandles: Candle[];
  indicators: CalculatedIndicators;
  previousIndicators: CalculatedIndicators;
  entryPrice?: number; // For exit rules that reference entry price
}

/**
 * Evaluate entry rules for a strategy
 */
export function evaluateEntryRules(
  rules: ParsedRule[],
  candles: Candle[],
  previousCandles: Candle[]
): { triggered: boolean; indicators: CalculatedIndicators; ruleLabel?: string } {
  const entryRules = rules.filter(r => r.type === 'entry');
  const labelRule = rules.find(r => r.type === 'label');

  if (entryRules.length === 0) {
    return { triggered: false, indicators: {} };
  }

  // Extract all indicators needed
  const allIndicators: Indicator[] = [];
  for (const rule of entryRules) {
    if (rule.condition) {
      allIndicators.push(...extractIndicators(rule.condition));
    }
  }

  // Calculate indicators for current and previous candles
  const indicators = calculateIndicators(candles, allIndicators);
  const previousIndicators = previousCandles.length > 0
    ? calculateIndicators(previousCandles, allIndicators)
    : {};

  const context: EvaluationContext = {
    currentCandles: candles,
    previousCandles,
    indicators,
    previousIndicators,
  };

  // Evaluate each entry rule
  for (const rule of entryRules) {
    if (rule.condition && evaluateCondition(rule.condition, context)) {
      return {
        triggered: true,
        indicators,
        ruleLabel: labelRule?.label || 'Unnamed Strategy',
      };
    }
  }

  return { triggered: false, indicators };
}

/**
 * Evaluate exit rules for a strategy
 */
export function evaluateExitRules(
  rules: ParsedRule[],
  candles: Candle[],
  previousCandles: Candle[],
  entryPrice: number
): { triggered: boolean; indicators: CalculatedIndicators; ruleLabel?: string } {
  const exitRules = rules.filter(r => r.type === 'exit');
  const labelRule = rules.find(r => r.type === 'label');

  if (exitRules.length === 0) {
    return { triggered: false, indicators: {} };
  }

  // Extract all indicators needed
  const allIndicators: Indicator[] = [];
  for (const rule of exitRules) {
    if (rule.condition) {
      allIndicators.push(...extractIndicators(rule.condition));
    }
  }

  // Calculate indicators
  const indicators = calculateIndicators(candles, allIndicators);
  const previousIndicators = previousCandles.length > 0
    ? calculateIndicators(previousCandles, allIndicators)
    : {};

  const context: EvaluationContext = {
    currentCandles: candles,
    previousCandles,
    indicators,
    previousIndicators,
    entryPrice,
  };

  // Evaluate each exit rule
  for (const rule of exitRules) {
    if (rule.condition && evaluateCondition(rule.condition, context)) {
      return {
        triggered: true,
        indicators,
        ruleLabel: labelRule?.label || 'Unnamed Strategy',
      };
    }
  }

  return { triggered: false, indicators };
}

/**
 * Recursively evaluate a condition tree
 */
function evaluateCondition(condition: RuleCondition, context: EvaluationContext): boolean {
  switch (condition.operator) {
    case 'and':
      return (
        evaluateCondition(condition.left as RuleCondition, context) &&
        evaluateCondition(condition.right as RuleCondition, context)
      );

    case 'or':
      return (
        evaluateCondition(condition.left as RuleCondition, context) ||
        evaluateCondition(condition.right as RuleCondition, context)
      );

    case 'not':
      return !evaluateCondition(condition.right as RuleCondition, context);

    case '<':
      return getValue(condition.left!, context) < getValue(condition.right!, context);

    case '>':
      return getValue(condition.left!, context) > getValue(condition.right!, context);

    case '<=':
      return getValue(condition.left!, context) <= getValue(condition.right!, context);

    case '>=':
      return getValue(condition.left!, context) >= getValue(condition.right!, context);

    case '==':
      return getValue(condition.left!, context) === getValue(condition.right!, context);

    case 'crosses_above': {
      const currentLeft = getValue(condition.left!, context);
      const currentRight = getValue(condition.right!, context);
      const prevLeft = getPreviousValue(condition.left!, context);
      const prevRight = getPreviousValue(condition.right!, context);

      if (prevLeft === null || prevRight === null) return false;

      return didCrossAbove(prevLeft, currentLeft, prevRight, currentRight);
    }

    case 'crosses_below': {
      const currentLeft = getValue(condition.left!, context);
      const currentRight = getValue(condition.right!, context);
      const prevLeft = getPreviousValue(condition.left!, context);
      const prevRight = getPreviousValue(condition.right!, context);

      if (prevLeft === null || prevRight === null) return false;

      return didCrossBelow(prevLeft, currentLeft, prevRight, currentRight);
    }

    default:
      console.error('Unknown operator:', condition.operator);
      return false;
  }
}

/**
 * Get the current value from a rule operand
 */
function getValue(operand: any, context: EvaluationContext): number {
  // If it's a number, return it
  if (typeof operand === 'number') {
    return operand;
  }

  // If it's an indicator, look it up in calculated indicators
  if (typeof operand === 'object' && 'type' in operand) {
    const indicator = operand as Indicator;
    const key = getIndicatorKey(indicator);
    return context.indicators[key] ?? 0;
  }

  // Handle special cases like EntryPrice
  if (typeof operand === 'string') {
    if (operand.toUpperCase().includes('ENTRYPRICE')) {
      return context.entryPrice ?? 0;
    }
  }

  return 0;
}

/**
 * Get the previous value from a rule operand (for crosses detection)
 */
function getPreviousValue(operand: any, context: EvaluationContext): number | null {
  // If it's a number, it doesn't change
  if (typeof operand === 'number') {
    return operand;
  }

  // If it's an indicator, look it up in previous indicators
  if (typeof operand === 'object' && 'type' in operand) {
    const indicator = operand as Indicator;
    const key = getIndicatorKey(indicator);
    return context.previousIndicators[key] ?? null;
  }

  return null;
}

/**
 * Generate indicator key for lookup
 */
function getIndicatorKey(indicator: Indicator): string {
  if (indicator.params && indicator.params.length > 0) {
    return `${indicator.type}(${indicator.params.join(',')})`;
  }
  return indicator.type;
}

/**
 * Get required candle count for a set of rules
 */
export function getRequiredCandleCount(rules: ParsedRule[]): number {
  let maxPeriod = 50; // Default minimum

  for (const rule of rules) {
    if (rule.condition) {
      const indicators = extractIndicators(rule.condition);
      for (const indicator of indicators) {
        if (indicator.params) {
          const period = Math.max(...indicator.params);
          if (period > maxPeriod) {
            maxPeriod = period;
          }
        }
      }
    }
  }

  // Add buffer for calculations
  return maxPeriod + 50;
}
