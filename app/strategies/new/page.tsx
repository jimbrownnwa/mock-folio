'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseStrategyRules, validateRules, DSLParseError } from '@/lib/dsl-parser';

type WizardStep = 'basics' | 'rules' | 'risk' | 'alerts';

export default function NewStrategy() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<WizardStep>('basics');
  const [errors, setErrors] = useState<string[]>([]);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [tickers, setTickers] = useState('AAPL, MSFT');
  const [timeframe, setTimeframe] = useState<string>('1h');
  const [rulesText, setRulesText] = useState(
    `LABEL "My Strategy"
ENTRY when RSI(14) < 30 and Price crosses_above EMA(50)
EXIT when RSI(14) > 70 or Price < EMA(50)
RISK size=0.05 of_equity stop=2% target=4%`
  );
  const [alertEmail, setAlertEmail] = useState(true);
  const [alertInApp, setAlertInApp] = useState(true);
  const [throttleMinutes, setThrottleMinutes] = useState(15);
  const [marketHoursOnly, setMarketHoursOnly] = useState(true);

  const handleValidateRules = () => {
    try {
      const parsed = parseStrategyRules(rulesText);
      const validation = validateRules(parsed);

      if (!validation.valid) {
        setErrors(validation.errors);
        return false;
      }

      setErrors([]);
      return true;
    } catch (error) {
      if (error instanceof DSLParseError) {
        setErrors([`Line ${error.line || '?'}: ${error.message}`]);
      } else {
        setErrors([String(error)]);
      }
      return false;
    }
  };

  const handleNext = () => {
    setErrors([]);

    if (currentStep === 'basics') {
      if (!name.trim()) {
        setErrors(['Strategy name is required']);
        return;
      }
      if (!tickers.trim()) {
        setErrors(['At least one ticker is required']);
        return;
      }
      setCurrentStep('rules');
    } else if (currentStep === 'rules') {
      if (handleValidateRules()) {
        setCurrentStep('risk');
      }
    } else if (currentStep === 'risk') {
      setCurrentStep('alerts');
    }
  };

  const handleBack = () => {
    setErrors([]);
    if (currentStep === 'rules') setCurrentStep('basics');
    else if (currentStep === 'risk') setCurrentStep('rules');
    else if (currentStep === 'alerts') setCurrentStep('risk');
  };

  const handleSave = async () => {
    if (!handleValidateRules()) return;

    // TODO: Save to database
    console.log('Saving strategy:', {
      name,
      description,
      tickers: tickers.split(',').map(t => t.trim()),
      timeframe,
      rulesText,
      alertEmail,
      alertInApp,
      throttleMinutes,
      marketHoursOnly,
    });

    // Redirect to strategies list
    router.push('/strategies');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Strategy</h1>
        <p className="text-gray-600">Define your trading rules and risk parameters</p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <StepIndicator
            number={1}
            label="Basics"
            active={currentStep === 'basics'}
            completed={['rules', 'risk', 'alerts'].includes(currentStep)}
          />
          <div className="flex-1 h-1 bg-gray-200 mx-2">
            <div
              className={`h-full transition-all ${['rules', 'risk', 'alerts'].includes(currentStep) ? 'bg-blue-600' : 'bg-gray-200'}`}
            />
          </div>
          <StepIndicator
            number={2}
            label="Rules"
            active={currentStep === 'rules'}
            completed={['risk', 'alerts'].includes(currentStep)}
          />
          <div className="flex-1 h-1 bg-gray-200 mx-2">
            <div
              className={`h-full transition-all ${['alerts'].includes(currentStep) ? 'bg-blue-600' : 'bg-gray-200'}`}
            />
          </div>
          <StepIndicator
            number={3}
            label="Risk & Alerts"
            active={['risk', 'alerts'].includes(currentStep)}
            completed={false}
          />
        </div>
      </div>

      {/* Error Display */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="font-medium text-red-900 mb-2">Please fix the following errors:</div>
          <ul className="list-disc list-inside text-red-700 text-sm space-y-1">
            {errors.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Form Content */}
      <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
        {currentStep === 'basics' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Strategy Basics</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Strategy Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., RSI Momentum Strategy"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Briefly describe your strategy approach..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tickers (comma-separated) *
              </label>
              <input
                type="text"
                value={tickers}
                onChange={(e) => setTickers(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="AAPL, MSFT, GOOGL"
              />
              <p className="mt-1 text-sm text-gray-500">Which stocks should this strategy monitor?</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timeframe *
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="30m">30 Minutes</option>
                <option value="1h">1 Hour</option>
                <option value="4h">4 Hours</option>
                <option value="1d">1 Day</option>
              </select>
            </div>
          </div>
        )}

        {currentStep === 'rules' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Strategy Rules</h2>
              <p className="text-gray-600 text-sm mb-4">
                Define your entry and exit conditions using our DSL
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rules (DSL)
              </label>
              <textarea
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                rows={12}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">DSL Examples:</h3>
              <div className="text-sm text-blue-800 space-y-1 font-mono">
                <div>ENTRY when RSI(14) &lt; 30 and Price crosses_above EMA(50)</div>
                <div>EXIT when RSI(14) &gt; 70 or Price &lt; EMA(50)</div>
                <div>RISK size=0.05 of_equity stop=2% target=4%</div>
                <div>LABEL "Momentum Strategy"</div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 'risk' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Risk & Position Sizing</h2>
            <p className="text-gray-600 text-sm mb-6">
              These settings are defaults. You can override them in your RISK rule.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <div className="text-sm text-gray-700">
                Position sizing and stops are configured in your RISK rule above.
                The current rule will determine your actual position size and risk parameters.
              </div>
            </div>
          </div>
        )}

        {currentStep === 'alerts' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Alert Settings</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Alert Channels
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={alertInApp}
                    onChange={(e) => setAlertInApp(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">In-App Notifications</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Email Alerts</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Throttle (minutes)
              </label>
              <input
                type="number"
                value={throttleMinutes}
                onChange={(e) => setThrottleMinutes(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
                max="120"
              />
              <p className="mt-1 text-sm text-gray-500">
                Maximum 1 signal per ticker every {throttleMinutes} minutes
              </p>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={marketHoursOnly}
                  onChange={(e) => setMarketHoursOnly(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm font-medium text-gray-700">Only during market hours</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        {currentStep !== 'basics' && (
          <button
            onClick={handleBack}
            className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Back
          </button>
        )}
        <div className="ml-auto flex gap-3">
          <button
            onClick={() => router.push('/strategies')}
            className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          {currentStep === 'alerts' ? (
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
            >
              Save Strategy
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StepIndicator({ number, label, active, completed }: { number: number; label: string; active: boolean; completed: boolean }) {
  return (
    <div className="flex items-center">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
          active ? 'bg-blue-600 text-white' : completed ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
        }`}
      >
        {completed ? '✓' : number}
      </div>
      <div className={`ml-2 text-sm font-medium ${active ? 'text-blue-600' : 'text-gray-600'}`}>
        {label}
      </div>
    </div>
  );
}
