import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sequelize from "./config/db.js";
import authMiddleware from "./middleware/auth.js";

// Import models to ensure they synchronize
import "./models/Goal.js";
import "./models/Budget.js";
import "./models/Todo.js";

import { register, login } from "./controllers/authController.js";
import {
  getAccounts,
  createAccount,
  updateAccount,
  deleteAccount,
} from "./controllers/accountController.js";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getStats,
} from "./controllers/transactionController.js";

// AI, Goals, Budgets, Todos controllers
import { chatWithAdvisor, autoCategorize, scanReceipt } from "./controllers/aiController.js";
import { getGoals, createGoal, updateGoal, deleteGoal } from "./controllers/goalController.js";
import { getBudgets, createBudget, updateBudget, deleteBudget } from "./controllers/budgetController.js";
import { getTodos, createTodo, updateTodo, deleteTodo } from "./controllers/todoController.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" })); // Increase limit to support base64 receipt uploads

// API Routes

// 1. Auth routes
app.post("/api/auth/register", register);
app.post("/api/auth/login", login);

// 2. Account routes (Protected)
app.get("/api/accounts", authMiddleware, getAccounts);
app.post("/api/accounts", authMiddleware, createAccount);
app.put("/api/accounts/:id", authMiddleware, updateAccount);
app.delete("/api/accounts/:id", authMiddleware, deleteAccount);

// 3. Transaction routes (Protected)
app.get("/api/transactions/stats", authMiddleware, getStats); // Put stats before dynamic :id route
app.get("/api/transactions", authMiddleware, getTransactions);
app.post("/api/transactions", authMiddleware, createTransaction);
app.put("/api/transactions/:id", authMiddleware, updateTransaction);
app.delete("/api/transactions/:id", authMiddleware, deleteTransaction);

// 4. AI routes (Protected)
app.post("/api/ai/chat", authMiddleware, chatWithAdvisor);
app.post("/api/ai/categorize", authMiddleware, autoCategorize);
app.post("/api/ai/scan-receipt", authMiddleware, scanReceipt);

// 5. Savings Goals routes (Protected)
app.get("/api/goals", authMiddleware, getGoals);
app.post("/api/goals", authMiddleware, createGoal);
app.put("/api/goals/:id", authMiddleware, updateGoal);
app.delete("/api/goals/:id", authMiddleware, deleteGoal);

// 6. Category Budgets routes (Protected)
app.get("/api/budgets", authMiddleware, getBudgets);
app.post("/api/budgets", authMiddleware, createBudget);
app.put("/api/budgets/:id", authMiddleware, updateBudget);
app.delete("/api/budgets/:id", authMiddleware, deleteBudget);

// 7. Todo list routes (Protected)
app.get("/api/todos", authMiddleware, getTodos);
app.post("/api/todos", authMiddleware, createTodo);
app.put("/api/todos/:id", authMiddleware, updateTodo);
app.delete("/api/todos/:id", authMiddleware, deleteTodo);

// Sync Database and Start express server
sequelize
  .sync() 
  .then(() => {
    console.log("SQLite database synchronized successfully.");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Unable to synchronize SQLite database:", err);
  });
export default app;
