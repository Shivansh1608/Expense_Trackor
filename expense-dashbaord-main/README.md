# My-Finance: Full-Stack Personal Finance Tracker & Dashboard

A premium, full-stack personal finance tracker built to manage multiple payment methods, log cash flow, analyze historical transaction activity, and view visual breakdowns of expenses. 

---

## 🛠️ Technology Stack

* **Frontend**: React (Vite), Tailwind CSS (for modern UI styling), Recharts (for line and pie graphs), Zustand (for centralized state management).
* **Backend**: Node.js, Express.js.
* **Database & Persistence**: SQLite (local database stored at `/server/database.sqlite`), Sequelize ORM.
* **Security & Auth**: JSON Web Tokens (JWT) for secure user sessions, `bcryptjs` for secure password hashing.

---

## 📐 Architecture Diagram

```mermaid
graph TD
    subgraph Frontend [React Client]
        UI[React Components / Modals] <--> Zustand[Zustand Store]
        Zustand <--> Axios[Axios Helper]
    end

    subgraph Backend [Express Server]
        Axios <--> API[Express Routes / Controllers]
        API <--> AuthMiddleware[Auth Middleware / JWT Verification]
        API <--> Sequelize[Sequelize Models]
        Sequelize <--> SQLite[(SQLite Database: database.sqlite)]
    end
```

---

## 🗄️ Database Schema & ER Design

The database contains three main relational tables:

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : "owns"
    USER ||--o{ TRANSACTION : "records"
    ACCOUNT ||--o{ TRANSACTION : "funds"

    USER {
        int id PK
        string name
        string email UK
        string password
    }

    ACCOUNT {
        int id PK
        string name
        string accountNumber
        string type
        float initialBalance
        int UserId FK
    }

    TRANSACTION {
        int id PK
        string date
        string name
        string contact
        string status
        string type
        string category
        float amount
        int AccountId FK
        int UserId FK
    }
```

### Associations
1. **User ➡️ Accounts**: A user can own multiple payment accounts (Crypto, Credit Card, PayPal, etc.). Deleting a user cascade-deletes their accounts.
2. **User ➡️ Transactions**: A user records individual transactions.
3. **Account ➡️ Transactions**: A transaction is drawn from/credited to a specific account. Deleting an account cascade-deletes all its transactions.

---

## 🚀 Setup & Installation

Follow these steps to run the application locally on your machine.

### Prerequisites
* [Node.js](https://nodejs.org/) installed (v16.0.0+ recommended)

---

### Step 1: Backend Setup
1. Open your terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install all node dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` configuration file. You can copy the sample configuration:
   ```bash
   copy .env.example .env
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
   *The backend will boot on port `5000` and automatically create the SQLite database file (`server/database.sqlite`).*

---

### Step 2: Frontend Setup
1. Open a new terminal and navigate to the project root:
   ```bash
   npm install
   ```
2. Run the Vite development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to the printed dev URL (usually `http://localhost:5173`).

---

## 🧪 Demonstration & Seed Data

To make testing and demonstration instant, registering a new account automatically seeds the dashboard with sample data:
* **Default Accounts**: Crypto (balance: $85,345), Visa Debit Card (balance: $15,345), MasterCard (balance: $55,345), and PayPal (balance: $35,345).
* **Sample Transactions**: Real-world transactions labeled across various categories like *Food*, *Groceries*, *Utilities*, *Entertainment*, *Transport*, *Shopping*, *Salary*, and *Other*.

Simply click **Sign Up Now** on the login page, create a new username/email, and the dashboard will load fully pre-populated.

---

## 💡 Viva / Presentation Key Talking Points

If presenting this project, keep these core backend implementations in mind:
1. **Zero-Setup Database Architecture**: SQLite acts as a serverless database that writes directly to a local file, removing standard database deployment overhead while supporting full SQL queries.
2. **On-the-Fly Balance Computation**: Rather than storing changing account balances statically, the backend dynamically calculates an account's balance by adding/subtracting non-rejected transaction amounts from the account's initial deposit balance.
3. **MoM Growth Metric Formulas**: Growth metrics (total balance, income, expense) are dynamically computed by comparing transaction sums of the current calendar month against the preceding month.
4. **Expense-by-Category Aggregations**: The `/stats` endpoint aggregates expense records into their respective categories, preparing visual charts for spending analysis.
