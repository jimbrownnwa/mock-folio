'use client';

import Link from 'next/link';
import { useState } from 'react';

interface Strategy {
  id: string;
  name: string;
  status: 'running' | 'paused';
  lastSignal?: Date;
  pnl: number;
}

interface Position {
  ticker: string;
  qty: number;
  avgPrice: number;
  currentPrice: number;
  unrealizedPnl: number;
}

export default function Dashboard() {
  // Mock data - will be replaced with real data from Supabase
  const [equity] = useState(103250);
  const [dayPnl] = useState(1250);
  const [strategies] = useState<Strategy[]>([
    { id: '1', name: 'RSI Momentum', status: 'running', pnl: 2450 },
    { id: '2', name: 'EMA Crossover', status: 'paused', pnl: -320 },
  ]);
  const [positions] = useState<Position[]>([
    { ticker: 'AAPL', qty: 10, avgPrice: 175.50, currentPrice: 178.25, unrealizedPnl: 27.50 },
    { ticker: 'MSFT', qty: 5, avgPrice: 380.00, currentPrice: 375.50, unrealizedPnl: -22.50 },
  ]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Monitor your strategies and performance</p>
      </div>

      {/* Equity Overview */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Equity"
          value={`$${equity.toLocaleString()}`}
          change={dayPnl >= 0 ? `+$${dayPnl}` : `-$${Math.abs(dayPnl)}`}
          positive={dayPnl >= 0}
        />
        <StatCard
          title="Day P&L"
          value={`${dayPnl >= 0 ? '+' : ''}$${dayPnl.toLocaleString()}`}
          change={`${((dayPnl / equity) * 100).toFixed(2)}%`}
          positive={dayPnl >= 0}
        />
        <StatCard
          title="Open Positions"
          value={positions.length.toString()}
          change={`${strategies.filter(s => s.status === 'running').length} active strategies`}
        />
      </div>

      {/* Strategies Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Strategies</h2>
          <Link
            href="/strategies/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            + New Strategy
          </Link>
        </div>

        {strategies.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-4xl mb-3">📊</div>
            <p className="text-gray-600 mb-4">No strategies yet</p>
            <Link
              href="/strategies/new"
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Create Your First Strategy
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {strategies.map((strategy) => (
              <StrategyCard key={strategy.id} strategy={strategy} />
            ))}
          </div>
        )}
      </div>

      {/* Open Positions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Open Positions</h2>
          <Link href="/positions" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All →
          </Link>
        </div>

        {positions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No open positions
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr className="text-left text-sm text-gray-600">
                  <th className="pb-3 font-medium">Ticker</th>
                  <th className="pb-3 font-medium">Qty</th>
                  <th className="pb-3 font-medium">Avg Price</th>
                  <th className="pb-3 font-medium">Current</th>
                  <th className="pb-3 font-medium text-right">Unrealized P&L</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {positions.map((position) => (
                  <tr key={position.ticker} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 font-medium">{position.ticker}</td>
                    <td className="py-3">{position.qty}</td>
                    <td className="py-3">${position.avgPrice.toFixed(2)}</td>
                    <td className="py-3">${position.currentPrice.toFixed(2)}</td>
                    <td className={`py-3 text-right font-medium ${position.unrealizedPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {position.unrealizedPnl >= 0 ? '+' : ''}${position.unrealizedPnl.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, change, positive }: { title: string; value: string; change: string; positive?: boolean }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="text-sm text-gray-600 mb-1">{title}</div>
      <div className="text-2xl font-bold text-gray-900 mb-2">{value}</div>
      <div className={`text-sm ${positive === undefined ? 'text-gray-600' : positive ? 'text-green-600' : 'text-red-600'}`}>
        {change}
      </div>
    </div>
  );
}

function StrategyCard({ strategy }: { strategy: Strategy }) {
  return (
    <Link href={`/strategies/${strategy.id}`}>
      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition cursor-pointer">
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full ${strategy.status === 'running' ? 'bg-green-500' : 'bg-gray-400'}`} />
          <div>
            <div className="font-medium text-gray-900">{strategy.name}</div>
            <div className="text-sm text-gray-500 capitalize">{strategy.status}</div>
          </div>
        </div>
        <div className="text-right">
          <div className={`font-semibold ${strategy.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {strategy.pnl >= 0 ? '+' : ''}${strategy.pnl.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500">Total P&L</div>
        </div>
      </div>
    </Link>
  );
}
