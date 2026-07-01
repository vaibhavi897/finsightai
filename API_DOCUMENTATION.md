# FinSight AI - API Documentation

All API endpoints are prefixed with `/api` and return standardized JSON responses.

---

## Authentication Flow

This API uses **JSON Web Tokens (JWT)** for securing endpoints. 

1. **Login/Registration**: When a user registers or logs in successfully, the backend signs a payload with the `JWT_SECRET` and returns a `token` to the client.
2. **Authorization Header**: For all protected endpoints, the client must include the token in the `Authorization` header:
   ```http
   Authorization: Bearer <your_jwt_token>
   ```
3. **Payload Hook**: The verified user ID from the JWT token is attached to `req.user.id` by the authentication middleware and used directly to scope queries.

---

## Endpoint Details

### 1. Authentication (`/api/auth`)

#### **POST /api/auth/register**
* **Auth Required:** No
* **Description:** Registers a new user.
* **Request Body:**
  ```json
  {
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "Password123",
    "user_type": "professional" 
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "user_type": "professional"
      },
      "token": "eyJhbGciOi..."
    }
  }
  ```

#### **POST /api/auth/login**
* **Auth Required:** No
* **Description:** Logs in an existing user.
* **Request Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "Password123"
  }
  ```
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "token": "eyJhbGciOi..."
    }
  }
  ```

---

### 2. Transactions (`/api/transactions`)

#### **GET /api/transactions**
* **Auth Required:** Yes
* **Description:** Retrieves all transactions for the logged-in user. Supports filtering by `type`, `category_id`, `startDate`, and `endDate`.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Transactions retrieved",
    "data": [
      {
        "id": 1,
        "user_id": 1,
        "category_id": 1,
        "category": "Food",
        "amount": "150.00",
        "type": "expense",
        "date": "2026-07-01T00:00:00.000Z",
        "description": "Lunch at restaurant"
      }
    ]
  }
  ```

#### **POST /api/transactions**
* **Auth Required:** Yes
* **Description:** Creates a new transaction.
* **Request Body:**
  ```json
  {
    "amount": 150.00,
    "transaction_type": "expense",
    "transaction_date": "2026-07-01",
    "category_id": 1,
    "description": "Lunch"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Transaction created",
    "data": {
      "id": 1,
      "transaction_id": 1,
      "amount": 150.00,
      "transaction_type": "expense",
      "transaction_date": "2026-07-01",
      "category_id": 1,
      "description": "Lunch"
    }
  }
  ```

#### **PUT /api/transactions/:id**
* **Auth Required:** Yes
* **Description:** Updates an existing transaction by ID.
* **Request Body:** Same as POST transaction.
* **Success Response (200 OK):** Standard success response containing the updated transaction data.

#### **DELETE /api/transactions/:id**
* **Auth Required:** Yes
* **Description:** Deletes a transaction by ID.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Transaction deleted",
    "data": {}
  }
  ```

---

### 3. Budgets (`/api/budgets`)

#### **GET /api/budgets**
* **Auth Required:** Yes
* **Description:** Retrieves all budgets set by the user. Can be filtered by query parameters `month` and `year`.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Budgets retrieved",
    "data": [
      {
        "id": 1,
        "user_id": 1,
        "category_id": 1,
        "amount": "500.00",
        "month": 7,
        "year": 2026,
        "category_name": "Food"
      }
    ]
  }
  ```

#### **POST /api/budgets**
* **Auth Required:** Yes
* **Description:** Sets a budget limit for a category.
* **Request Body:**
  ```json
  {
    "category_id": 1,
    "amount": 500.00,
    "month": 7,
    "year": 2026
  }
  ```
* **Success Response (201 Created):** Standard success response containing created budget details.

---

### 4. Analytics & Health Score (`/api/analytics`, `/api/health`)

#### **GET /api/analytics/dashboard**
* **Auth Required:** Yes
* **Description:** Fetches dashboard statistics (income, expense, savings, and savings rate for the current month).
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Dashboard summary retrieved",
    "data": {
      "totalIncome": 80000.00,
      "totalExpense": 20000.00,
      "savings": 60000.00,
      "savingsRate": 75.0
    }
  }
  ```

#### **GET /api/analytics/income-vs-expense**
* **Auth Required:** Yes
* **Description:** Gets a month-by-month income vs expense breakdown for the specified year.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Income vs Expense retrieved",
    "data": [
      { "month": "Jan", "income": 5000, "expense": 3000 },
      ...
    ]
  }
  ```

#### **GET /api/health/score**
* **Auth Required:** Yes
* **Description:** Computes the user's financial health score (0-100) based on savings rate and budget adherence. Saves results to MySQL.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Financial health score calculated",
    "data": {
      "score": 80,
      "status": "Excellent",
      "suggestions": "Keep up the good work!",
      "category": "Excellent",
      "id": 1
    }
  }
  ```

---

### 5. AI Advisor (`/api/ai`)

#### **POST /api/ai/generate-insights**
* **Auth Required:** Yes
* **Description:** Gathers live database reports for the user, triggers the Google Gemini AI analysis, and saves the insight to MySQL.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Financial insights generated successfully.",
    "data": {
      "id": 1,
      "userId": 1,
      "summary": "You are maintaining an excellent savings rate of 75%...",
      "recommendations": [
        "Continue allocating 75% to savings.",
        "Set up an emergency fund..."
      ],
      "risks": [],
      "budgetAdvice": "Adhere strictly to your utilities budget.",
      "savingOpportunities": "Excellent job keeping food costs minimal.",
      "goalSuggestion": "Invest 20% of your savings rate in index funds.",
      "isLatest": true,
      "generatedAt": "2026-07-01T09:40:00.000Z"
    }
  }
  ```

#### **GET /api/ai/latest-insight**
* **Auth Required:** Yes
* **Description:** Fetches the most recent generated insight for the user from MySQL.
* **Success Response (200 OK):** Returns the structured insight object in the same shape as `generate-insights` if available.

---

### 6. Predictions & Reports (`/api/predictions`, `/api/reports`)

#### **GET /api/predictions**
* **Auth Required:** Yes
* **Description:** Placeholder for the upcoming ML service predictions.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "ML prediction module coming in Version 2.0",
    "data": {
      "predicted_expense": null,
      "message": "ML prediction module coming in Version 2.0"
    }
  }
  ```

#### **GET /api/reports/monthly**
* **Auth Required:** Yes
* **Description:** Fetches the monthly report breakdown for the specified month and year.

#### **GET /api/reports/export/csv**
* **Auth Required:** Yes
* **Description:** Exports the user's transactions for the month as a downloadable CSV attachment.
