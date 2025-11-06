import { ParsedRule, RuleCondition, Indicator } from '@/types';

/**
 * DSL Parser for Mockfolio Strategy Rules
 *
 * Examples:
 * - ENTRY when RSI(14) < 30 and Price crosses_above EMA(50)
 * - EXIT when RSI(14) > 70 or Price < EMA(50)
 * - RISK size=0.10 of_equity stop=2% target=4%
 * - LABEL "Momentum Pullback Long"
 */

export class DSLParseError extends Error {
  constructor(message: string, public line?: number) {
    super(message);
    this.name = 'DSLParseError';
  }
}

export function parseStrategyRules(rulesText: string): ParsedRule[] {
  const lines = rulesText.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  const rules: ParsedRule[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lineNumber = i + 1;

    try {
      const rule = parseLine(line);
      if (rule) {
        rules.push(rule);
      }
    } catch (error) {
      if (error instanceof DSLParseError) {
        throw new DSLParseError(error.message, lineNumber);
      }
      throw new DSLParseError(`Error parsing line ${lineNumber}: ${error}`, lineNumber);
    }
  }

  return rules;
}

function parseLine(line: string): ParsedRule | null {
  const upperLine = line.toUpperCase();

  // ENTRY rule
  if (upperLine.startsWith('ENTRY')) {
    const whenMatch = /^ENTRY\s+when\s+(.+)$/i.exec(line);
    if (!whenMatch) {
      throw new DSLParseError('ENTRY must be followed by "when" and a condition');
    }
    return {
      type: 'entry',
      condition: parseCondition(whenMatch[1]),
    };
  }

  // EXIT rule
  if (upperLine.startsWith('EXIT')) {
    const whenMatch = /^EXIT\s+when\s+(.+)$/i.exec(line);
    if (!whenMatch) {
      throw new DSLParseError('EXIT must be followed by "when" and a condition');
    }
    return {
      type: 'exit',
      condition: parseCondition(whenMatch[1]),
    };
  }

  // RISK rule
  if (upperLine.startsWith('RISK')) {
    const riskMatch = /^RISK\s+(.+)$/i.exec(line);
    if (!riskMatch) {
      throw new DSLParseError('RISK must be followed by parameters');
    }
    return {
      type: 'risk',
      riskSettings: parseRiskSettings(riskMatch[1]),
    };
  }

  // LABEL rule
  if (upperLine.startsWith('LABEL')) {
    const labelMatch = /^LABEL\s+"([^"]+)"$/i.exec(line) || /^LABEL\s+'([^']+)'$/i.exec(line);
    if (!labelMatch) {
      throw new DSLParseError('LABEL must be followed by a quoted string');
    }
    return {
      type: 'label',
      label: labelMatch[1],
    };
  }

  throw new DSLParseError(`Unknown rule type: ${line.split(' ')[0]}`);
}

function parseCondition(conditionStr: string): RuleCondition {
  // Handle logical operators (and, or)
  const andMatch = conditionStr.match(/^(.+)\s+and\s+(.+)$/i);
  if (andMatch) {
    return {
      operator: 'and',
      left: parseCondition(andMatch[1].trim()),
      right: parseCondition(andMatch[2].trim()),
    };
  }

  const orMatch = conditionStr.match(/^(.+)\s+or\s+(.+)$/i);
  if (orMatch) {
    return {
      operator: 'or',
      left: parseCondition(orMatch[1].trim()),
      right: parseCondition(orMatch[2].trim()),
    };
  }

  // Handle not operator
  const notMatch = conditionStr.match(/^not\s+(.+)$/i);
  if (notMatch) {
    return {
      operator: 'not',
      right: parseCondition(notMatch[1].trim()),
    };
  }

  // Handle comparison operators
  const crossesAboveMatch = conditionStr.match(/^(.+)\s+crosses_above\s+(.+)$/i);
  if (crossesAboveMatch) {
    return {
      operator: 'crosses_above',
      left: parseValue(crossesAboveMatch[1].trim()),
      right: parseValue(crossesAboveMatch[2].trim()),
    };
  }

  const crossesBelowMatch = conditionStr.match(/^(.+)\s+crosses_below\s+(.+)$/i);
  if (crossesBelowMatch) {
    return {
      operator: 'crosses_below',
      left: parseValue(crossesBelowMatch[1].trim()),
      right: parseValue(crossesBelowMatch[2].trim()),
    };
  }

  // Standard comparison operators
  const comparisonMatch = conditionStr.match(/^(.+)\s*(<=|>=|<|>|==)\s*(.+)$/);
  if (comparisonMatch) {
    const operator = comparisonMatch[2] as '<' | '>' | '<=' | '>=' | '==';
    return {
      operator,
      left: parseValue(comparisonMatch[1].trim()),
      right: parseValue(comparisonMatch[3].trim()),
    };
  }

  throw new DSLParseError(`Invalid condition: ${conditionStr}`);
}

function parseValue(valueStr: string): Indicator | number | RuleCondition {
  // Check if it's a number
  const numMatch = valueStr.match(/^-?\d+(\.\d+)?$/);
  if (numMatch) {
    return parseFloat(valueStr);
  }

  // Check if it's an indicator
  const indicatorMatch = valueStr.match(/^([A-Za-z]+)\(([^)]+)\)$/);
  if (indicatorMatch) {
    return parseIndicator(indicatorMatch[1], indicatorMatch[2]);
  }

  // Special keywords
  if (valueStr.toUpperCase() === 'PRICE') {
    return { type: 'Price' };
  }

  if (valueStr.toUpperCase() === 'VOLUME') {
    return { type: 'Volume' };
  }

  // Check for price references like EntryPrice
  if (valueStr.match(/^EntryPrice\s*\*\s*[\d.]+$/i)) {
    // This is a special case we'll handle in evaluation
    return parseCondition(valueStr);
  }

  throw new DSLParseError(`Unknown value: ${valueStr}`);
}

function parseIndicator(name: string, paramsStr: string): Indicator {
  const upperName = name.toUpperCase();
  const params = paramsStr.split(',').map(p => {
    const trimmed = p.trim();
    const num = parseFloat(trimmed);
    if (isNaN(num)) {
      throw new DSLParseError(`Invalid indicator parameter: ${trimmed}`);
    }
    return num;
  });

  switch (upperName) {
    case 'SMA':
      if (params.length !== 1) {
        throw new DSLParseError('SMA requires exactly 1 parameter');
      }
      return { type: 'SMA', params };

    case 'EMA':
      if (params.length !== 1) {
        throw new DSLParseError('EMA requires exactly 1 parameter');
      }
      return { type: 'EMA', params };

    case 'RSI':
      if (params.length !== 1) {
        throw new DSLParseError('RSI requires exactly 1 parameter');
      }
      return { type: 'RSI', params };

    case 'MACD':
      if (params.length !== 3) {
        throw new DSLParseError('MACD requires exactly 3 parameters (fast, slow, signal)');
      }
      return { type: 'MACD', params };

    default:
      throw new DSLParseError(`Unknown indicator: ${name}`);
  }
}

function parseRiskSettings(riskStr: string) {
  const settings: any = { mode: 'fixed' };

  // Parse size parameter
  const sizeMatch = riskStr.match(/size\s*=\s*([\d.]+)/i);
  if (sizeMatch) {
    settings.size = parseFloat(sizeMatch[1]);
  }

  // Check if using percent of equity
  if (riskStr.match(/of_equity/i)) {
    settings.mode = 'percent_equity';
  }

  // Parse stop percentage
  const stopMatch = riskStr.match(/stop\s*=\s*([\d.]+)%/i);
  if (stopMatch) {
    settings.stopPct = parseFloat(stopMatch[1]);
  }

  // Parse target percentage
  const targetMatch = riskStr.match(/target\s*=\s*([\d.]+)%/i);
  if (targetMatch) {
    settings.targetPct = parseFloat(targetMatch[1]);
  }

  if (settings.size === undefined) {
    throw new DSLParseError('RISK must specify size parameter');
  }

  return settings;
}

/**
 * Validate parsed rules for basic correctness
 */
export function validateRules(rules: ParsedRule[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  const hasEntry = rules.some(r => r.type === 'entry');
  const hasExit = rules.some(r => r.type === 'exit');

  if (!hasEntry) {
    errors.push('Strategy must have at least one ENTRY rule');
  }

  if (!hasExit) {
    errors.push('Strategy must have at least one EXIT rule');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Convert parsed rules back to readable text for display
 */
export function rulesToText(rules: ParsedRule[]): string {
  return rules.map(rule => {
    switch (rule.type) {
      case 'entry':
        return `ENTRY when ${conditionToText(rule.condition!)}`;
      case 'exit':
        return `EXIT when ${conditionToText(rule.condition!)}`;
      case 'risk':
        return riskToText(rule.riskSettings!);
      case 'label':
        return `LABEL "${rule.label}"`;
      default:
        return '';
    }
  }).join('\n');
}

function conditionToText(condition: RuleCondition): string {
  if (['and', 'or'].includes(condition.operator)) {
    const left = typeof condition.left === 'object' && 'operator' in condition.left
      ? conditionToText(condition.left)
      : valueToText(condition.left!);
    const right = typeof condition.right === 'object' && 'operator' in condition.right
      ? conditionToText(condition.right)
      : valueToText(condition.right!);
    return `${left} ${condition.operator} ${right}`;
  }

  if (condition.operator === 'not') {
    return `not ${conditionToText(condition.right as RuleCondition)}`;
  }

  const left = valueToText(condition.left!);
  const right = valueToText(condition.right!);
  return `${left} ${condition.operator} ${right}`;
}

function valueToText(value: any): string {
  if (typeof value === 'number') {
    return value.toString();
  }

  if (typeof value === 'object' && 'type' in value) {
    const indicator = value as Indicator;
    if (indicator.params && indicator.params.length > 0) {
      return `${indicator.type}(${indicator.params.join(',')})`;
    }
    return indicator.type;
  }

  return String(value);
}

function riskToText(risk: any): string {
  let text = `RISK size=${risk.size}`;
  if (risk.mode === 'percent_equity') {
    text += ' of_equity';
  }
  if (risk.stopPct !== undefined) {
    text += ` stop=${risk.stopPct}%`;
  }
  if (risk.targetPct !== undefined) {
    text += ` target=${risk.targetPct}%`;
  }
  return text;
}
