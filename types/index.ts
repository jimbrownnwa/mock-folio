// Core data entities for Mockfolio

export interface User {
  id: string;
  email: string;
  tz: string;
  alertPrefs: AlertPreferences;
  createdAt: Date;
}

export interface AlertPreferences {
  email: boolean;
  push: boolean;
  inApp: boolean;
}

export interface Strategy {
  id: string;
  userId: string;
  name: string;
  description: string;
  timeframe: Timeframe;
  tickers: string[];
  status: StrategyStatus;
  version: string;
  risk: RiskSettings;
  createdAt: Date;
  updatedAt: Date;
}

export type StrategyStatus = 'paused' | 'running';
export type Timeframe = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1d';

export interface RiskSettings {
  size: number;
  mode: 'fixed' | 'percent_equity';
  stopPct?: number;
  targetPct?: number;
}

export interface StrategyVersion {
  id: string;
  strategyId: string;
  version: string;
  rulesText: string;
  rulesJson: ParsedRule[];
  notes?: string;
  createdAt: Date;
}

export interface ParsedRule {
  type: 'entry' | 'exit' | 'risk' | 'label';
  condition?: RuleCondition;
  riskSettings?: RiskSettings;
  label?: string;
}

export interface RuleCondition {
  operator: 'and' | 'or' | 'not' | '<' | '>' | '<=' | '>=' | '==' | 'crosses_above' | 'crosses_below';
  left?: RuleCondition | Indicator | number;
  right?: RuleCondition | Indicator | number;
}

export interface Indicator {
  type: 'SMA' | 'EMA' | 'RSI' | 'MACD' | 'Price' | 'Volume';
  params?: number[];
  field?: 'open' | 'high' | 'low' | 'close';
}

export interface Signal {
  id: string;
  strategyId: string;
  version: string;
  ticker: string;
  timeframe: Timeframe;
  triggeredAt: Date;
  ruleLabel: string;
  indicators: Record<string, number>;
  price: number;
  confidence?: number;
  throttled: boolean;
}

export interface Trade {
  id: string;
  strategyId: string;
  version: string;
  ticker: string;
  side: 'buy' | 'sell';
  qty: number;
  price: number;
  fees?: number;
  triggeredBySignalId?: string;
  note?: string;
  createdAt: Date;
}

export interface Position {
  id: string;
  strategyId: string;
  ticker: string;
  qty: number;
  avgPrice: number;
  openedAt: Date;
  closedAt?: Date;
  status: 'open' | 'closed';
}

export interface MetricsDaily {
  id: string;
  userId: string;
  date: Date;
  equity: number;
  pnlDay: number;
  maxDDToDate: number;
  winRateToDate: number;
}

export interface AIReview {
  id: string;
  strategyId: string;
  versionRange: string;
  summary: string;
  suggestions: string[];
  createdAt: Date;
}

export interface Settings {
  userId: string;
  marketHoursOnly: boolean;
  alertThrottle: {
    minutes: number;
  };
  notifications: AlertPreferences;
}

export interface Candle {
  ticker: string;
  timeframe: Timeframe;
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CalculatedIndicators {
  [key: string]: number;
}
