# NL2SQL Studio

**Natural Language → SQL** powered by Gemini + LangGraph + FastAPI + React

---

## Architecture

```
nl2sql/
├── backend/                    # FastAPI + LangGraph
│   ├── app/
│   │   ├── agents/
│   │   │   └── nl2sql_agent.py     # LangGraph multi-step agent
│   │   ├── api/
│   │   │   ├── auth.py             # JWT login/register
│   │   │   ├── query.py            # NL2SQL query endpoint
│   │   │   └── schema.py           # Schema introspection & AI summary
│   │   ├── core/
│   │   │   ├── config.py           # Pydantic settings
│   │   │   └── security.py         # JWT utils, role guards
│   │   ├── db/
│   │   │   ├── database.py         # Async SQLAlchemy
│   │   │   └── seed.py             # Demo data seeder
│   │   ├── models/                 # SQLAlchemy ORM models
│   │   ├── schemas/                # Pydantic request/response schemas
│   │   └── services/               # Business logic
│   ├── main.py
│   └── requirements.txt
│
└── frontend/                   # React + Vite + Tailwind
    └── src/
        ├── components/
        │   ├── auth/               # Login / Register
        │   ├── chat/               # AgentSteps, ResultTable
        │   └── layout/             # Sidebar, AppLayout
        ├── pages/                  # ChatPage, SchemaPage, HistoryPage, AdminPage
        ├── store/                  # Zustand auth store
        └── utils/                  # Axios client, TypeScript types
```

---

## LangGraph Agent Flow

```
plan_query → generate_sql → execute_sql ──→ optimize_query → END
                  ↑              │ (error + retry < 2)
                  └──────────────┘
```

**Steps:**
1. **Plan** — Gemini analyzes the question + schema to create a query plan
2. **Generate SQL** — Gemini writes SQLite-compatible SQL
3. **Execute** — Run against SQLite, capture results
4. **Auto-correct** — On error, retry up to 2× with error context fed back
5. **Optimize** — Gemini suggests index/rewrite improvements

---

## Setup

### 1. Backend

```bash
cd backend

# Copy env file and fill in your Gemini API key
cp .env.example .env
# Edit .env → set GEMINI_API_KEY

# Install deps
pip install -r requirements.txt

# Start
uvicorn main:app --reload --port 8000
```

The backend will:
- Auto-create the `users` + `query_history` SQLite DB on first run
- Seed a rich demo database (`demo_data.db`) with 6 tables, ~100 rows

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register with email + password |
| POST | `/api/auth/login` | ❌ | Login, get JWT |
| GET | `/api/auth/me` | ✅ | Current user info |
| GET | `/api/auth/users` | 🔒 Admin | List all users |
| POST | `/api/query/ask` | ✅ | Run NL2SQL query |
| GET | `/api/query/history` | ✅ | Query history |
| GET | `/api/schema/analyze` | ✅ | Schema + AI summary |
| DELETE | `/api/schema/cache` | ✅ | Clear schema cache |

---

## Demo Database Schema

| Table | Description |
|-------|-------------|
| `employees` | 15 employees with dept, salary, hire date |
| `departments` | 5 depts with budget and location |
| `products` | 10 products with category, price, stock |
| `orders` | 12 orders with customer and status |
| `order_items` | Line items linking orders to products |
| `sales_targets` | Quarterly targets vs. achieved |

### Example questions to try:
- *"Show all employees in Engineering with salary above 80,000"*
- *"What is the total revenue by month in 2024?"*
- *"Which department has the highest average salary?"*
- *"List top 5 products by total units sold"*
- *"Find orders placed in Q1 2024 with status completed"*
- *"Show employees who joined after 2021, ordered by salary desc"*

---

## Roles

| Role | Access |
|------|--------|
| `viewer` | Query chat, schema explorer, own history |
| `admin` | All above + user management panel |

Set role during registration or update directly in DB.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key (required) |
| `SECRET_KEY` | JWT signing key (change in prod!) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL (default 60) |
| `DATABASE_URL` | App DB — users + history (default: SQLite) |
| `DEMO_DB_URL` | Demo data DB path (default: SQLite) |
