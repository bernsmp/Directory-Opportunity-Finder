# Directory Opportunity Finder

An AI-powered tool that analyzes market categories to discover profitable directory business opportunities.

## Features

- **AI-Powered Analysis**: Uses GPT-4o to generate and analyze business opportunities
- **Market Research**: Analyzes search volume, domain availability, SEO competition, and trends
- **Opportunity Scoring**: Weighted algorithm ranks opportunities by potential
- **Beautiful Reports**: Professional HTML reports with detailed insights
- **API-First Design**: Use as standalone tool or embed via API

## How It Works

1. **Generate Sub-Niches**: AI analyzes your category and creates 20 specific sub-niches
2. **Market Research**: Analyzes search volume, domain availability, SEO competition, and trends
3. **Score Opportunities**: Ranks using weighted algorithm (search volume, competition, domains, trends)
4. **Detailed Analysis**: Generates AI-powered insights for each opportunity with launch strategies

## Getting Started

### Prerequisites

- Node.js 18+
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Add your OpenAI API key to `.env.local`:
   ```
   OPENAI_API_KEY=your-key-here
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## Usage

### Standalone Web App

Visit the homepage and enter a category to analyze (e.g., "home and lifestyle", "sustainable fashion").

### API Endpoint

#### POST Request
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "category": "home and lifestyle",
    "targetCount": 20,
    "topN": 10
  }'
```

#### GET Request
```bash
curl "http://localhost:3000/api/analyze?category=home+and+lifestyle"
```

## Project Structure

```
directory-opportunity-finder/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts          # API endpoint
│   └── page.tsx                  # Main UI
├── lib/
│   └── analyzer/
│       ├── index.ts              # Main orchestrator
│       ├── types.ts              # TypeScript types
│       ├── generateNiches.ts     # Step 1: Generate sub-niches
│       ├── researchMarket.ts     # Step 2: Market research
│       ├── scoreOpportunities.ts # Step 3: Scoring & analysis
│       └── formatHTML.ts         # Step 4: HTML formatting
└── README.md
```

## Scoring Algorithm

Opportunities are scored on a 0-10 scale with the following weights:

- **Search Volume** (30%): Higher search volume = more potential traffic
- **Competition** (30%): Lower competition = easier to rank
- **Domain Quality** (20%): Availability of good domains
- **Trends** (10%): Market growth trajectory
- **Monetization** (10%): Revenue potential based on niche type

## Technologies

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **OpenAI GPT-4o** - AI analysis

## License

MIT
