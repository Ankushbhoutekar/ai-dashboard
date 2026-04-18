#  DataMind AI — Intelligent Data Analysis Dashboard

A full-stack MERN application that lets you upload CSV files and analyze them using natural language powered by Claude AI.

---

##  Features

- **CSV Upload** — Drag & drop any CSV file (up to 10MB)
- **Natural Language Queries** — Ask questions in plain English
- **AI-Powered Analysis** — Claude AI interprets questions and generates query plans
- **Multiple Chart Types** — Bar, Line, Area, Pie charts with one-click switching
- **Smart Insights** — Auto-generated text summaries for every analysis
- **Query History** — Sidebar tracks all your questions per session
- **Data Preview** — Interactive table with column type detection and stats
- **Responsive Design** — Works on mobile, tablet, and desktop

---

##  Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| AI | Anthropic Claude API (claude-sonnet-4) |
| CSV Parsing | PapaParse |
| File Upload | Multer |
| Deployment | Vercel (frontend) + Render (backend) |

---

##  Project Structure

```
ai-dashboard/
├── backend/
│   ├── routes/
│   │   ├── upload.js       # CSV upload & parsing
│   │   ├── analyze.js      # AI analysis endpoint
│   │   └── data.js         # Data retrieval routes
│   ├── utils/
│   │   ├── dataStore.js    # In-memory session store
│   │   └── csvProcessor.js # CSV parsing & stats
│   ├── server.js           # Express app entry
│   ├── .env.example        # Environment variables template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx      # Drag & drop uploader
│   │   │   ├── QueryBar.jsx        # AI question input
│   │   │   ├── ChartPanel.jsx      # Chart renderer + insights
│   │   │   ├── DataPreview.jsx     # CSV table preview
│   │   │   ├── Sidebar.jsx         # History + session info
│   │   │   ├── Navbar.jsx          # Top navigation
│   │   │   ├── HeroSection.jsx     # Landing page
│   │   │   └── AnalyzingSkeleton.jsx # Loading state
│   │   ├── utils/
│   │   │   └── api.js              # Axios API client
│   │   ├── App.jsx                 # Main app component
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

##  Quick Start

### Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### 1. Clone and setup

```bash
git clone <your-repo>
cd ai-dashboard
```

### 2. Setup Backend

```bash
cd backend
npm install


cp .env.example .env


npm run dev
# Backend runs on http://localhost:5000
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:3000
```

### 4. Open the app

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

##  Environment Variables

### Backend `.env`

```env
PORT=5000
ANTHROPIC_API_KEY=sk-ant-your-key-here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000   # for production CORS
```

### Frontend `.env` (optional)

```env
VITE_API_URL=http://localhost:5000/api   # if not using Vite proxy
```

---

##  Example CSV Format

Your CSV should have a header row. Example:

```csv
date,product,region,revenue,quantity,category
2024-01,Widget A,North,12500,250,Electronics
2024-01,Widget B,South,8300,166,Electronics
2024-02,Widget A,North,14200,284,Electronics
2024-02,Widget C,East,6700,134,Furniture
```

**Supported column types:**
- **Numeric** — integers, decimals (auto-detected)
- **Date** — ISO dates, month strings (auto-detected)
- **String** — categories, names, regions

---

## 💬 Example Questions

| Question | Chart Type |
|----------|-----------|
| Show monthly sales trend | Line / Area |
| Top 5 products by revenue | Bar |
| Sales distribution by region | Pie |
| Average order value | Stats (Bar) |
| Which category has most orders? | Bar |
| Compare revenue across regions | Bar |
| Total revenue over time | Area |

---

##  Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build

# Deploy to Vercel
npx vercel --prod
```

Set environment variable in Vercel:
- `VITE_API_URL` = your Render backend URL

### Backend → Render

1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo
3. Set **Build Command**: `cd backend && npm install`
4. Set **Start Command**: `cd backend && node server.js`
5. Add environment variables:
   - `ANTHROPIC_API_KEY` = your key
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` = your Vercel frontend URL

---

##  How It Works

```
User uploads CSV
       ↓
Backend parses CSV with PapaParse
Detects column types, computes stats
Stores in memory (session-based)
       ↓
User asks a question
       ↓
Backend sends question + dataset summary to Claude API
Claude returns a JSON "query plan":
  { operation, groupByColumn, valueColumn, aggregation, chartType, insight }
       ↓
Backend executes query plan against raw data
Returns: { chartData[], chartType, insight, keyMetrics[] }
       ↓
Frontend renders chart with Recharts
Shows AI insight text
```

---

## 📈 Roadmap

- [ ] MongoDB persistence for sessions
- [ ] Export charts as PNG/PDF
- [ ] Multiple CSV comparison
- [ ] Custom chart color themes
- [ ] Share analysis links
- [ ] PostgreSQL for large datasets

---

## 📄 License

MIT — free to use, modify, and deploy.
