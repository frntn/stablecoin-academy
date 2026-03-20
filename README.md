# Stablecoin Academy

An interactive learning platform that teaches consulting professionals about stablecoins — covering blockchain fundamentals, regulation, risk management, accounting, and strategic use cases.

**Live site:** [https://frntn.github.io/stablecoin-academy/](https://frntn.github.io/stablecoin-academy/)

## What's Inside

9 comprehensive modules with structured lessons and interactive flash cards:

| # | Module | Topics |
|---|--------|--------|
| 1 | Blockchain & Crypto Fundamentals | Consensus, Smart Contracts, Wallets, L1/L2 Ecosystems |
| 2 | Types of Stablecoins | Fiat-collateralized, Crypto-collateralized, Algorithmic, Tokenized Deposits |
| 3 | Mechanical Techniques | Mint/Burn, Reserve Management, Oracles, Smart Contract Architecture |
| 4 | Regulation & Compliance | MiCA (EU), US Regulatory Landscape, AML/KYC, Travel Rule, CBDC |
| 5 | Risk & Risk Management | Depeg Scenarios, Counterparty Risk, Smart Contract Security |
| 6 | Accounting, Audit & Taxes | IFRS/US GAAP, Proof of Reserves, Smart Contract Audits |
| 7 | Use Cases & Strategy | Cross-border Payments, DeFi, Treasury Management, Trade Finance |
| 8 | Ecosystem & Key Actors | Circle, Tether, PayPal, Banking Initiatives, Infrastructure |
| 9 | Differentiated Big 4 Skills | Due Diligence, Business Case Modeling, Target Operating Models |

## Features

- **Lesson-based learning** — expandable content organized by module
- **Flash cards** — interactive Q&A cards with flip animations for spaced repetition
- **Progress tracking** — real-time tracking of lessons read and cards mastered
- **Module completion badges** — visual indicators when a module is finished
- **Dark mode** — automatic detection of system theme preference
- **Fully static** — no backend, runs entirely in the browser

## Tech Stack

- [React](https://react.dev/) 19
- [Vite](https://vite.dev/) 8
- CSS custom properties with light/dark theme support
- Deployed via [GitHub Pages](https://pages.github.com/)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the app locally.

## Build & Deploy

```bash
npm run build    # outputs to /dist
npm run preview  # preview the production build locally
```

Deployment to GitHub Pages is automated via GitHub Actions on every push to `main`.

## License

MIT
