# FinSight AI — Personal Finance Intelligence Platform

FinSight AI is a professional personal finance management platform designed to help users track transactions, manage budgets, monitor financial health via gamified scoring, and receive automated financial insights powered by Google Gemini AI.

---

## Project Overview

Managing personal finances is often complex and overwhelming. FinSight AI addresses this by providing users with a unified web interface that aggregates income, expenses, category spending, and budgets. By integrating state-of-the-art Generative AI, the platform acts as an automated Certified Personal Financial Advisor, translating raw transaction numbers into actionable, structured advice, saving opportunities, and risk warnings.

---

## Key Features

* **Secure Authentication:** User sign-up and login secured with JWT (JSON Web Tokens) and bcrypt password hashing.
* **Transaction Management:** Complete CRUD functionality for user incomes and expenses with category assignments.
* **Smart Budgeting:** Set category-wise monthly budgets and monitor utilization rates in real-time.
* **Visual Analytics:** Interactive charts (Income vs Expense trends, Category Pie Charts) using Recharts.
* **Financial Health Score:** Gamified assessment engine rating the user's financial habits based on savings rate and budget discipline.
* **Gemini AI Financial Advisor:** End-to-end integration with Google Gemini API to analyze monthly data and generate comprehensive personal reports.
* **Export Utilities:** Download monthly transaction histories directly as CSV files.

---

## Technology Stack

### Frontend
* **Core:** React.js (Vite), JavaScript (ES6+), HTML5, CSS3
* **Charts:** Recharts
* **State & Transitions:** Framer Motion, Context API
* **Network client:** Axios

### Backend
* **Server:** Node.js, Express.js
* **Database Driver:** mysql2 (Connection Pooling)
* **Encryption:** bcrypt, jsonwebtoken

### Database
* **Engine:** MySQL 8.0

### AI Integration
* **Service:** Google Gemini SDK (`@google/generative-ai`)

---

## System Architecture

```text
       ┌───────────────────────────────┐
       │         Vite Frontend         │
       └───────────────┬───────────────┘
                       │ HTTP/HTTPS REST
                       ▼
       ┌───────────────────────────────┐
       │        Express Backend        │
       └──────┬────────────────┬───────┘
              │                │
              │ SQL queries    │ SDK Calls
              ▼                ▼
┌──────────────────────────┐ ┌──────────────────────────┐
│      MySQL Database      │ │     Google Gemini AI     │
│   (Budgets, Txns, Users) │ │     (Insight Engine)     │
└──────────────────────────┘ └──────────────────────────┘
```

---

## Project Folder Structure

```text
FinSightAI/
├── frontend/
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable layouts, charts, and tables
│   │   │   ├── layout/         # Sidebar, Navbar, ProtectedRoute
│   │   │   ├── charts/         # Recharts wrappers
│   │   │   ├── tables/         # Transaction rendering
│   │   │   └── ui/             # Reusable Card, Button, Spinner, Dialogs
│   │   ├── context/            # AuthContext (Auth State Provider)
│   │   ├── pages/              # App Pages (Dashboard, AI Advisor, Transactions, etc.)
│   │   ├── services/           # Axios API connectors
│   │   ├── styles/             # Global CSS rules and variable tokens
│   │   ├── App.jsx             # Main router configuration
│   │   └── main.jsx            # Entry point
│   ├── .env.example            # Frontend environment variable template
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/             # MySQL connection pool pool configuration
│   │   ├── controllers/        # Request handlers
│   │   ├── database/           # Schema dumps and migration SQL scripts
│   │   ├── middleware/         # JWT Authenticator and central error handler
│   │   ├── routes/             # API routes definition
│   │   ├── services/           # Business logic layer (Gemini, Budgets, Analytics)
│   │   ├── utils/              # JWT and Response helpers
│   │   ├── validators/         # Input request validation rules
│   │   └── app.js              # Express app bootstrap
│   ├── .env.example            # Backend environment variable template
│   ├── check_db.js             # Utility to inspect database users
│   ├── run_migration.js        # Script to run database migrations
│   └── package.json
└── README.md
```

---

## Database Overview

The MySQL database schema (`finsight_ai`) consists of the following key tables:
* **`users`:** Stores hashed credentials, email addresses, full name, and user type (`student`/`professional`).
* **`categories`:** Houses category names (e.g., Food, Travel, Rent, Utilities).
* **`transactions`:** Tracks user transactions with columns for category, amount, type (`income`/`expense`), description, and transaction date.
* **`budgets`:** Limits category expenses per month.
* **`financial_scores`:** Stores calculated financial health scores for gamification progress.
* **`ai_insights`:** Stores AI-generated insights, summaries, lists of recommendations, risks, budget advice, goals, and latest flags.

---

## Authentication Flow

1. **Sign Up/Log In:** Users submit credentials to `/api/auth/register` or `/api/auth/login`.
2. **Token Generation:** The backend issues a JWT signed with `JWT_SECRET`.
3. **Storage:** The frontend client stores the token in local storage.
4. **Requests:** Subsequent API calls send the token via the `Authorization: Bearer <token>` header.
5. **Route Protection:** Backend routes verify the token using JWT authentication middleware to retrieve the scoped user data.

---

## AI (Gemini) Integration

FinSight AI utilizes the `@google/generative-ai` SDK (configured with model `"gemini-3.5-flash"`) to analyze a user's monthly income, expenses, budget targets, category spending, and monthly cash flow trend. The system sends structured prompts to Gemini, returning a standardized JSON output containing:
* A professional 2-3 sentence overview of their financial health.
* 5 personalized financial recommendations.
* Risks identified in their spending habits.
* Customized budget advice and savings goals.

The output is processed and archived in the MySQL database to retrieve the latest advice instantly without making duplicate, expensive AI calls.

---

## API List

Below is a summary of the core endpoints. For full details on payloads, see the [API Documentation](API_DOCUMENTATION.md).

| Module | Method | Endpoint | Auth Required | Purpose |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | POST | `/api/auth/register` | No | Register new user |
| | POST | `/api/auth/login` | No | Log in existing user |
| **Transactions**| GET | `/api/transactions` | Yes | Get transactions list |
| | POST | `/api/transactions` | Yes | Log new transaction |
| | PUT | `/api/transactions/:id` | Yes | Edit transaction |
| | DELETE| `/api/transactions/:id` | Yes | Delete transaction |
| **Budgets** | GET | `/api/budgets` | Yes | Get budget targets |
| | POST | `/api/budgets` | Yes | Create budget limit |
| **Analytics** | GET | `/api/analytics/dashboard`| Yes | Monthly summary statistics |
| | GET | `/api/analytics/income-vs-expense`| Yes | Monthly cash flow trend |
| **Health** | GET | `/api/health/score` | Yes | Calculate health score |
| **AI Advisor** | GET | `/api/ai/latest-insight` | Yes | Get latest stored insight |
| | POST | `/api/ai/generate-insights`| Yes | Generate fresh insights |

---

## Screenshots

*Placeholders for user interface visuals:*

#### 📊 Dashboard Overview
![Dashboard Overview Placeholder](https://via.placeholder.com/800x450.png?text=FinSight+AI+-+Dashboard+Overview)

#### 🤖 AI Advisor Portal
![AI Advisor Portal Placeholder](https://via.placeholder.com/800x450.png?text=FinSight+AI+-+AI+Financial+Advisor)

---

## Installation Guide

### Prerequisites
* **Node.js** (v18+)
* **npm** (v9+)
* **MySQL Server** (v8.0)

---

### Database Setup

1. Open your MySQL client and create a new schema:
   ```sql
   CREATE DATABASE finsight_ai;
   ```
2. Import the base schema from `backend/src/database/schema.sql`:
   ```bash
   mysql -u root -p finsight_ai < backend/src/database/schema.sql
   ```

---

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the environment by duplicating the example file and filling in details:
   ```bash
   cp .env.example .env
   ```
4. Run the database migration script to apply the latest tables and fields:
   ```bash
   node run_migration.js
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

---

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the base API endpoint by copying the environment template:
   ```bash
   cp .env.example .env
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```

---

## Testing APIs using Thunder Client

If you use VS Code, you can test the REST APIs using the **Thunder Client** extension:
1. Create a New Request to `http://localhost:5000/api/auth/register` (POST) to sign up a test user.
2. Store the returned JWT token.
3. Add a new request (e.g., `GET /api/transactions`) and add the token to the Headers section:
   - Header Name: `Authorization`
   - Header Value: `Bearer <your_token>`

---

## How to use the application

1. **Register** a new account and **Log In**.
2. Navigate to **Transactions** and record your current income (e.g. Salary) and expenses (e.g. Rent, Food, Utilities).
3. Navigate to **Budgets** and set monthly caps for specific categories.
4. View the **Dashboard** to see your Income vs Expense Recharts visualization and computed Health Score.
5. Click **Generate Insights** inside the AI Card to call Google Gemini and review your custom financial report on the **AI Advisor** page.

---

## Future Scope

### Machine Learning module (Coming Soon)
* **Expense Forecasting:** An upcoming Python microservice utilizing Scikit-Learn to forecast a user's expenses for the next month based on historical cash flow patterns.

---

## License

This project is licensed under the MIT License.
