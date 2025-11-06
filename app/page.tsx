import Link from "next/link";

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12 mt-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Welcome to Mockfolio
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            AI-assisted paper trading. Define strategies, get signals, trade virtually, and learn safely.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Get Started
            </Link>
            <Link
              href="/strategies"
              className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition"
            >
              View Strategies
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <FeatureCard
            icon="📊"
            title="Define Strategies"
            description="Create trading strategies using our plain-English DSL. No coding required."
          />
          <FeatureCard
            icon="🔔"
            title="Live Signals"
            description="Get real-time buy/sell signals based on your strategy rules and market data."
          />
          <FeatureCard
            icon="💰"
            title="Paper Trading"
            description="Execute virtual trades with $100,000 starting capital. Zero real money risk."
          />
          <FeatureCard
            icon="🤖"
            title="AI-Powered Reviews"
            description="Weekly AI analysis suggests parameter tweaks to improve your strategy."
          />
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">How It Works</h2>
          <div className="space-y-4">
            <Step number={1} title="Create a Strategy">
              Define your trading rules using simple English like "ENTRY when RSI(14) &lt; 30"
            </Step>
            <Step number={2} title="Get Signals">
              Our engine evaluates market data and alerts you when conditions match
            </Step>
            <Step number={3} title="Execute Trades">
              Review the signal and execute virtual trades to test your strategy
            </Step>
            <Step number={4} title="Track Performance">
              Monitor P&L, win rate, and get AI-powered suggestions to improve
            </Step>
          </div>
        </div>

        {/* Safety Notice */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <div className="text-3xl mb-2">🛡️</div>
          <h3 className="font-semibold text-gray-900 mb-2">100% Safe Sandbox</h3>
          <p className="text-gray-600">
            All trades are simulated. No real brokerage connections. Learn and experiment risk-free.
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
        {number}
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
        <p className="text-gray-600">{children}</p>
      </div>
    </div>
  );
}
