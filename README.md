# NHVPL Registration Portal — Prototype

New Haven Pickleball League registration and payment portal prototype.

## Launch (2 commands)

Open your terminal, navigate to this folder, then run:

```bash
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

## What you'll see

| Route | Description |
|---|---|
| Landing page | Hero with league info, register button |
| /register | Spring League event card with schedule |
| Registration form | Matches real NHVPL Google Form fields |
| Payment step | Simulated Stripe / Apple Pay / PayPal |
| Confirmation | Receipt page with division + payment details |
| Admin login | `admin@nhvpl.com` / `admin123` |
| Admin dashboard | Stats, charts, registrant table, CSV export |

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later (check: `node -v`)
- npm comes bundled with Node

## Files

```
NHVPL Payment Portal/
├── nhpl-portal.jsx     ← All app logic lives here
├── src/
│   ├── main.jsx        ← React entry point
│   └── index.css       ← Tailwind imports
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Tech

- React 18 + Vite (dev server + builds)
- Tailwind CSS (utility styling)
- Recharts (dashboard bar/pie charts)
- All data is in-memory mock data (no backend yet)
