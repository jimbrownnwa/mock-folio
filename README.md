# Mockfolio

**AI-Assisted Paper Trading Platform**

Mockfolio is a personal, web-based paper trading application that lets you define trading strategies, generate signals from live market data, receive buy/sell alerts, execute virtual trades, and refine your strategy over time—all with zero real-money risk.

---

## 🎯 Core Principles

- **Safety**: Zero real-money execution. Clear "simulation only" banner on all signals and trades.
- **Clarity**: Every signal shows which rule fired and why, with full indicator values.
- **Iterate**: Weekly AI review suggests parameter tweaks based on results.
- **Control**: Pause strategies and silence alerts with one click.

---

## ✨ Features

### Strategy Creation
- **Plain-English DSL**: Define entry/exit rules using readable syntax
- **Supported Indicators**: SMA, EMA, RSI, MACD, Price, Volume
- **Risk Management**: Configure position sizing, stops, and targets
- **Version Control**: Track strategy changes over time

### Live Signals
- Real-time evaluation of strategy rules against market data
- Signal cards show which rule fired and all indicator values
- Alert throttling to prevent spam
- Market hours filtering

### Paper Trading
- Virtual $100,000 starting capital
- Realistic fills with optional slippage
- Position tracking with unrealized P&L
- Trade journal with notes

### Performance Analytics
- Equity curve and daily P&L
- Win rate, average gain/loss, max drawdown
- Per-ticker and per-strategy breakdowns
- Compare strategy versions side-by-side

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd mock-folio

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Building for Production

```bash
npm run build
npm start
```

---

## 📖 Strategy Rules DSL

Mockfolio uses a plain-English mini-language to define trading strategies.

### Syntax

**ENTRY** - Define when to enter a position:
```
ENTRY when RSI(14) < 30 and Price crosses_above EMA(50)
```

**EXIT** - Define when to exit a position:
```
EXIT when RSI(14) > 70 or Price < EMA(50)
```

**RISK** - Configure position sizing and stops:
```
RISK size=0.05 of_equity stop=2% target=4%
```

**LABEL** - Name your strategy:
```
LABEL "Momentum Pullback Long"
```

### Supported Indicators

| Indicator | Syntax | Example |
|-----------|--------|---------|
| Simple Moving Average | `SMA(period)` | `SMA(50)` |
| Exponential Moving Average | `EMA(period)` | `EMA(20)` |
| Relative Strength Index | `RSI(period)` | `RSI(14)` |
| MACD | `MACD(fast,slow,signal)` | `MACD(12,26,9)` |
| Price | `Price` | Current close price |
| Volume | `Volume` | Current volume |

### Operators

- **Comparison**: `<`, `>`, `<=`, `>=`, `==`
- **Logical**: `and`, `or`, `not`
- **Crossover**: `crosses_above`, `crosses_below`

### Example Strategies

**RSI Momentum**
```
LABEL "RSI Momentum"
ENTRY when RSI(14) < 30 and Volume > SMA(20)
EXIT when RSI(14) > 70
RISK size=0.05 of_equity stop=2% target=4%
```

**EMA Crossover**
```
LABEL "EMA Crossover"
ENTRY when EMA(20) crosses_above EMA(50)
EXIT when EMA(20) crosses_below EMA(50)
RISK size=100 stop=3%
```

**MACD Trend**
```
LABEL "MACD Trend"
ENTRY when MACD(12,26,9) crosses_above 0 and Price > EMA(200)
EXIT when MACD(12,26,9) crosses_below 0
RISK size=0.10 of_equity stop=2.5% target=5%
```

---

## 🏗️ Project Structure

```
mock-folio/
├── app/                      # Next.js app directory
│   ├── dashboard/           # Dashboard page
│   ├── strategies/          # Strategy management pages
│   ├── layout.tsx           # Root layout with safety banner
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # Reusable UI components
│   └── ui/                  # UI primitives
├── lib/                     # Core business logic
│   ├── dsl-parser.ts        # Strategy DSL parser
│   ├── indicators.ts        # Technical indicator calculations
│   └── signals-engine.ts    # Rule evaluation engine
├── types/                   # TypeScript type definitions
│   └── index.ts             # Core data entities
└── package.json
```

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 14](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: Supabase (planned)
- **Auth**: Supabase Auth (planned)

---

## 📊 Data Entities

### Core Tables

- **users**: User accounts and preferences
- **strategies**: Strategy definitions and settings
- **strategy_versions**: Version history of strategy rules
- **signals**: Generated trading signals
- **trades**: Virtual trade executions
- **positions**: Open and closed positions
- **metrics_daily**: Daily performance aggregates
- **ai_reviews**: AI-generated strategy reviews

See [types/index.ts](./types/index.ts) for detailed schemas.

---

## 🎨 User Interface

### Pages

- **Home** (`/`): Landing page with feature overview
- **Dashboard** (`/dashboard`): Equity overview, strategies, positions
- **Strategies** (`/strategies`): List of all strategies
- **Create Strategy** (`/strategies/new`): Step-by-step strategy wizard
- **Strategy Detail** (`/strategies/[id]`): View and edit strategy (planned)
- **Signals** (`/signals`): Signal feed (planned)
- **Positions** (`/positions`): Position tracking (planned)
- **Performance** (`/performance`): Analytics dashboard (planned)

---

## 🔒 Safety Features

1. **Visual Indicators**: Yellow banner on every page: "SIMULATION ONLY"
2. **No Real Connections**: Zero integration with real brokerages
3. **Virtual Money**: All trades use simulated $100,000 account
4. **Clear Labels**: Every UI element clearly marked as simulation
5. **Reset Option**: One-click sandbox reset with confirmation

---

## 🧪 Testing Strategy Rules

Use the Strategy Creator to test your DSL syntax. The validator will:
- Check for syntax errors
- Validate indicator parameters
- Ensure required rules (ENTRY, EXIT) are present
- Provide clear error messages with line numbers

---

## 📈 Future Enhancements

- [ ] Supabase integration for data persistence
- [ ] User authentication and multi-user support
- [ ] Live market data integration (Alpha Vantage, Polygon.io)
- [ ] Real-time signal generation with WebSocket
- [ ] AI-powered weekly strategy reviews
- [ ] Advanced charting with TradingView
- [ ] Mobile-responsive design improvements
- [ ] Export trades to CSV
- [ ] Strategy marketplace (community sharing)
- [ ] Backtesting on historical data

---

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome! Please open an issue to discuss any changes.

---

## 📝 License

ISC

---

## ⚠️ Disclaimer

Mockfolio is for **educational purposes only**. It simulates trading with virtual money and does not execute real trades. Past performance (even simulated) does not guarantee future results. Always consult a financial advisor before making real investment decisions.

---

## 🙏 Acknowledgments

Built with modern web technologies and inspired by the need for safe, transparent trading education tools.
