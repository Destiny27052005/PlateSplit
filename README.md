# PlateSplit

**A 30:30:30:10 hospitality ledger and menu engineering matrix, built for restaurants, caterers, and event hosts.**

PlateSplit is a fully client-side web app for budgeting, variance auditing, and menu engineering. It applies the industry-standard **30:30:30:10 financial rule** (30% COGS, 30% Labor, 30% Operating Overhead, 10% Net Profit) together with a volume-weighted **Kasavana-Smith Menu Engineering Matrix**. It supports Naira (`₦`) formatting, itemized energy and fuel overhead, `localStorage` snapshots, and instant CSV/JSON export. There is no backend and no database.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](#license)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Core Formulas](#core-formulas)
- [How the Menu Matrix Classifies Items](#how-the-menu-matrix-classifies-items)
- [Data & Privacy](#data--privacy)
- [License](#license)

---

## Features

### 1. 30:30:30:10 Budget & Variance Audit

- **Target vs. actual diagnostic:** compares gross sales against the 30% COGS, 30% Labor, 30% Overhead, and 10% Net Profit benchmarks.
- **Prime cost ceiling alert:** tracks COGS + Labor against the 60% prime cost limit, with live variance in naira.
- **Inventory-adjusted COGS drawer:** net food cost = beginning inventory + purchases (proteins/produce, dry goods/spices, packaging) − closing inventory.
- **Labor and energy overhead drawers:** separates kitchen and service wages from staff logistics, and itemizes generator fuel/diesel, cooking gas (LPG), venue/rent, dispatch, and POS fees.
- **Reverse-pricing engine:** computes the minimum selling price that keeps any single plate at a 30% food cost.

### 2. Multi-Dish Blended Menu Matrix

- **Volume-weighted blended COGS %:** reflects the real mix of high-cost proteins and high-margin drinks or sides, based on portions actually sold.
- **Kasavana-Smith classification:** every item is labeled **Star**, **Plowhorse**, **Puzzle**, or **Dog** using the 70% popularity rule and the weighted average contribution margin.
- **One-click audit sync:** pushes blended sales and COGS totals into the 30:30:30:10 ledger for a full event P&L simulation.

### 3. Local Persistence & Portability

- **Auto-saving draft:** active edits persist in `localStorage`.
- **Named snapshots:** save, reload, and compare multiple events or monthly audits in the browser.
- **Exports and backups:** download itemized ledgers and menu matrices as `.csv`, or back up and restore the whole workspace as `.json` across devices.

---

## Tech Stack

| Layer | Choice |
| --- | --- |
| Framework | React + TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Storage & export | Browser `localStorage` and native `Blob` downloads (CSV/JSON) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Destiny27052005/platesplit.git
cd platesplit

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

### Production build

```bash
npm run build
```

The static output is generated in `dist/` and can be hosted on any static host (Vercel, Netlify, GitHub Pages, etc.).

---

## Project Structure

```text
platesplit/
├── public/
├── src/
│   ├── components/
│   │   ├── AuditLedgerTab.tsx        # 30:30:30:10 audit, itemized drawers, reverse pricer
│   │   ├── BlendedMenuMatrixTab.tsx  # Multi-dish menu matrix and quadrant classifier
│   │   └── SnapshotManagerBar.tsx    # Save/load snapshots, JSON backup/restore
│   ├── hooks/
│   │   └── useHospitalityStorage.ts  # localStorage auto-save and snapshot persistence
│   ├── App.tsx                       # Two-tab workspace and menu-to-audit sync logic
│   ├── index.css                     # Tailwind CSS v4 import
│   └── main.tsx                      # React entry point
├── index.html
├── package.json
└── vite.config.ts
```

---

## Core Formulas

**Inventory-adjusted COGS**

$$
\text{Net COGS} = \text{Beginning Inventory} + \text{Purchases} - \text{Closing Inventory}
$$

**Prime cost percentage** (target ≤ 60%)

$$
\text{Prime Cost \%} = \frac{\text{Net COGS} + \text{Total Labor}}{\text{Gross Revenue}} \times 100
$$

**Blended menu COGS percentage**

$$
\text{Blended COGS \%} = \frac{\sum \left(\text{Unit Cost}_i \times \text{Units Sold}_i\right)}{\sum \left(\text{Selling Price}_i \times \text{Units Sold}_i\right)} \times 100
$$

**Minimum plate selling price** (30% food cost)

$$
\text{Selling Price} = \frac{\text{Raw Ingredient Cost} + \text{Packaging Cost}}{0.30}
$$

---

## How the Menu Matrix Classifies Items

Each dish is scored on two axes: popularity and profitability.

| | **High contribution margin** | **Low contribution margin** |
| --- | --- | --- |
| **High popularity** | ⭐ **Star**: keep, promote, protect quality | 🐴 **Plowhorse**: reprice or trim portion cost |
| **Low popularity** | 🧩 **Puzzle**: reposition or promote harder | 🐕 **Dog**: rework or remove |

- **Popular** means the item's share of units sold meets the 70% rule: at least 70% of an even share (1 ÷ number of items).
- **High margin** means the item's contribution margin (selling price − unit cost) is at or above the menu's weighted average contribution margin.

---

## Data & Privacy

All data stays in your browser. PlateSplit makes no network calls and has no accounts, so clearing site data removes your drafts and snapshots. Use **JSON backup** regularly if your audits matter.

---

## License

Released under the **MIT License**. Free to use, adapt, and deploy for personal or commercial culinary operations.
