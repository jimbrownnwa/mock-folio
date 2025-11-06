import { Candle, Indicator, CalculatedIndicators } from '@/types';

/**
 * Calculate technical indicators from candle data
 */

export function calculateSMA(closes: number[], period: number): number | null {
  if (closes.length < period) return null;
  const slice = closes.slice(-period);
  const sum = slice.reduce((a, b) => a + b, 0);
  return sum / period;
}

export function calculateEMA(closes: number[], period: number): number | null {
  if (closes.length < period) return null;

  const multiplier = 2 / (period + 1);
  let ema = closes.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < closes.length; i++) {
    ema = (closes[i] - ema) * multiplier + ema;
  }

  return ema;
}

export function calculateRSI(closes: number[], period: number = 14): number | null {
  if (closes.length < period + 1) return null;

  const changes: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    changes.push(closes[i] - closes[i - 1]);
  }

  let avgGain = 0;
  let avgLoss = 0;

  // Initial average
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      avgGain += changes[i];
    } else {
      avgLoss += Math.abs(changes[i]);
    }
  }

  avgGain /= period;
  avgLoss /= period;

  // Smooth subsequent values
  for (let i = period; i < changes.length; i++) {
    const change = changes[i];
    if (change > 0) {
      avgGain = (avgGain * (period - 1) + change) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.abs(change)) / period;
    }
  }

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return rsi;
}

export function calculateMACD(
  closes: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: number; signal: number; histogram: number } | null {
  if (closes.length < slowPeriod + signalPeriod) return null;

  const fastEMA = calculateEMA(closes, fastPeriod);
  const slowEMA = calculateEMA(closes, slowPeriod);

  if (fastEMA === null || slowEMA === null) return null;

  const macdLine = fastEMA - slowEMA;

  // Calculate signal line (EMA of MACD)
  const macdValues: number[] = [];
  for (let i = slowPeriod - 1; i < closes.length; i++) {
    const slice = closes.slice(0, i + 1);
    const fast = calculateEMA(slice, fastPeriod);
    const slow = calculateEMA(slice, slowPeriod);
    if (fast !== null && slow !== null) {
      macdValues.push(fast - slow);
    }
  }

  const signalLine = calculateEMA(macdValues, signalPeriod);
  if (signalLine === null) return null;

  const histogram = macdLine - signalLine;

  return {
    macd: macdLine,
    signal: signalLine,
    histogram,
  };
}

/**
 * Calculate all indicators needed for a strategy rule
 */
export function calculateIndicators(
  candles: Candle[],
  indicators: Indicator[]
): CalculatedIndicators {
  const closes = candles.map(c => c.close);
  const volumes = candles.map(c => c.volume);
  const latest = candles[candles.length - 1];

  const results: CalculatedIndicators = {
    Price: latest.close,
    Volume: latest.volume,
  };

  for (const indicator of indicators) {
    const key = indicatorKey(indicator);

    switch (indicator.type) {
      case 'SMA':
        const sma = calculateSMA(closes, indicator.params![0]);
        if (sma !== null) results[key] = sma;
        break;

      case 'EMA':
        const ema = calculateEMA(closes, indicator.params![0]);
        if (ema !== null) results[key] = ema;
        break;

      case 'RSI':
        const rsi = calculateRSI(closes, indicator.params![0]);
        if (rsi !== null) results[key] = rsi;
        break;

      case 'MACD':
        const [fast, slow, signal] = indicator.params!;
        const macd = calculateMACD(closes, fast, slow, signal);
        if (macd !== null) {
          results[`MACD(${fast},${slow},${signal})`] = macd.macd;
          results[`MACD(${fast},${slow},${signal})_signal`] = macd.signal;
          results[`MACD(${fast},${slow},${signal})_histogram`] = macd.histogram;
        }
        break;

      case 'Price':
        results.Price = latest.close;
        break;

      case 'Volume':
        results.Volume = latest.volume;
        break;
    }
  }

  return results;
}

/**
 * Extract all indicators from parsed rules
 */
export function extractIndicators(condition: any): Indicator[] {
  const indicators: Indicator[] = [];

  function traverse(node: any) {
    if (!node) return;

    if (typeof node === 'object' && 'type' in node && node.type !== undefined) {
      // This is an indicator
      if (['SMA', 'EMA', 'RSI', 'MACD', 'Price', 'Volume'].includes(node.type)) {
        indicators.push(node as Indicator);
      }
    }

    // Recursively traverse condition tree
    if (node.left) traverse(node.left);
    if (node.right) traverse(node.right);
  }

  traverse(condition);
  return indicators;
}

/**
 * Generate a string key for an indicator (for storage and display)
 */
export function indicatorKey(indicator: Indicator): string {
  if (indicator.params && indicator.params.length > 0) {
    return `${indicator.type}(${indicator.params.join(',')})`;
  }
  return indicator.type;
}

/**
 * Check if a value crossed above another between previous and current
 */
export function didCrossAbove(
  prevValue: number,
  currentValue: number,
  prevThreshold: number,
  currentThreshold: number
): boolean {
  return prevValue <= prevThreshold && currentValue > currentThreshold;
}

/**
 * Check if a value crossed below another between previous and current
 */
export function didCrossBelow(
  prevValue: number,
  currentValue: number,
  prevThreshold: number,
  currentThreshold: number
): boolean {
  return prevValue >= prevThreshold && currentValue < currentThreshold;
}
