'use client';

import Link from 'next/link';
import { useState } from 'react';

interface Strategy {
  id: string;
  name: string;
  description: string;
  status: 'running' | 'paused';
  version: string;
  tickers: string[];
  timeframe: string;
  pnl: number;
  winRate: number;
  lastSignal?: Date;
}

export default function Strategies() {
  // Mock data - will be replaced with real data from Supabase
  const [strategies] = useState<Strategy[]>([
    {
      id: '1',
      name: 'RSI Momentum',
      description: 'Buy oversold conditions on RSI, sell when overbought',
      status: 'running',
      version: 'v1.0',
      tickers: ['AAPL', 'MSFT', 'GOOGL'],
      timeframe: '1h',
      pnl: 2450,
      winRate: 62,
      lastSignal: new Date(Date.now() - 1000 * 60 * 15),
    },
    {
      id: '2',
      name: 'EMA Crossover',
      description: 'Classic moving average crossover strategy',
      status: 'paused',
      version: 'v1.2',
      tickers: ['SPY', 'QQQ'],
      timeframe: '1d',
      pnl: -320,
      winRate: 48,
    },
    {
      id: '3',
      name: 'MACD Trend',
      description: 'Trade MACD histogram divergences',
      status: 'running',
      version: 'v2.0',
      tickers: ['TSLA', 'NVDA'],
      timeframe: '4h',
      pnl: 1850,
      winRate: 58,
      lastSignal: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
  ]);

  const [filter, setFilter] = useState<'all' | 'running' | 'paused'>('all');

  const filteredStrategies = strategies.filter(s => {
    if (filter === 'all') return true;
    return s.status === filter;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Strategies</h1>
          <p className="text-gray-600">Manage your trading strategies</p>
        </div>
        <Link
          href="/strategies/new"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          + Create Strategy
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        <FilterButton
          label="All"
          active={filter === 'all'}
          count={strategies.length}
          onClick={() => setFilter('all')}
        />
        <FilterButton
          label="Running"
          active={filter === 'running'}
          count={strategies.filter(s => s.status === 'running').length}
          onClick={() => setFilter('running')}
        />
        <FilterButton
          label="Paused"
          active={filter === 'paused'}
          count={strategies.filter(s => s.status === 'paused').length}
          onClick={() => setFilter('paused')}
        />
      </div>

      {/* Strategies Grid */}
      {filteredStrategies.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="text-gray-400 text-5xl mb-4">📊</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No strategies found</h3>
          <p className="text-gray-600 mb-6">
            {filter === 'all'
              ? 'Get started by creating your first trading strategy'
              : `No ${filter} strategies`}
          </p>
          {filter === 'all' && (
            <Link
              href="/strategies/new"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Create Your First Strategy
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStrategies.map((strategy) => (
            <StrategyCard key={strategy.id} strategy={strategy} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterButton({ label, active, count, onClick }: { label: string; active: boolean; count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg font-medium text-sm transition ${
        active
          ? 'bg-blue-600 text-white'
          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
      }`}
    >
      {label} ({count})
    </button>
  );
}

function StrategyCard({ strategy }: { strategy: Strategy }) {
  const timeSinceSignal = strategy.lastSignal
    ? Math.floor((Date.now() - strategy.lastSignal.getTime()) / 1000 / 60)
    : null;

  return (
    <Link href={`/strategies/${strategy.id}`}>
      <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition cursor-pointer h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                strategy.status === 'running' ? 'bg-green-500' : 'bg-gray-400'
              }`}
            />
            <span className="text-xs text-gray-500 uppercase">{strategy.status}</span>
          </div>
          <span className="text-xs text-gray-500">{strategy.version}</span>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">{strategy.name}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{strategy.description}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Tickers:</span>
            <span className="font-medium text-gray-900">{strategy.tickers.join(', ')}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Timeframe:</span>
            <span className="font-medium text-gray-900">{strategy.timeframe}</span>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total P&L</span>
            <span
              className={`font-semibold ${
                strategy.pnl >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {strategy.pnl >= 0 ? '+' : ''}${strategy.pnl.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Win Rate</span>
            <span className="font-medium text-gray-900">{strategy.winRate}%</span>
          </div>
          {timeSinceSignal !== null && (
            <div className="text-xs text-gray-500 pt-2">
              Last signal {timeSinceSignal < 60 ? `${timeSinceSignal}m ago` : `${Math.floor(timeSinceSignal / 60)}h ago`}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
