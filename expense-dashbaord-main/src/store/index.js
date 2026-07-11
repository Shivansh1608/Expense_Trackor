import { create } from "zustand";
import api from "../utils/api";

const safeJsonParse = (key) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
};

const useStore = create((set, get) => ({
  // Theme state
  theme: localStorage.getItem("theme") ?? "light",
  setTheme: (value) => set({ theme: value }),

  // Auth state
  user: safeJsonParse("user"),
  token: localStorage.getItem("token") || null,
  authLoading: false,
  authError: null,

  // Finance states
  accounts: [],
  transactions: [],
  goals: [],
  budgets: [],
  todos: [],
  stats: {
    summary: {
      totalBalance: 0,
      totalIncome: 0,
      totalExpense: 0,
      balanceGrowth: 10.9,
      incomeGrowth: 8.9,
      expenseGrowth: -10.9,
    },
    chartData: [],
    doughnutData: [],
  },
  loading: false,
  error: null,

  // Auth actions
  login: async (email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token, user, authLoading: false });
      return true;
    } catch (err) {
      set({
        authError: err.response?.data?.error || "Login failed",
        authLoading: false,
      });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const res = await api.post("/auth/register", { name, email, password });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ token, user, authLoading: false });
      return true;
    } catch (err) {
      set({
        authError: err.response?.data?.error || "Registration failed",
        authLoading: false,
      });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({
      user: null,
      token: null,
      accounts: [],
      transactions: [],
      goals: [],
      budgets: [],
      todos: [],
      stats: {
        summary: {
          totalBalance: 0,
          totalIncome: 0,
          totalExpense: 0,
          balanceGrowth: 10.9,
          incomeGrowth: 8.9,
          expenseGrowth: -10.9,
        },
        chartData: [],
        doughnutData: [],
      },
    });
  },

  // Finance actions
  fetchStats: async () => {
    try {
      const res = await api.get("/transactions/stats");
      set({ stats: res.data });
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to fetch stats" });
    }
  },

  fetchAccounts: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/accounts");
      set({ accounts: res.data, loading: false });
    } catch (err) {
      set({
        error: err.response?.data?.error || "Failed to fetch accounts",
        loading: false,
      });
    }
  },

  addAccount: async (accountData) => {
    try {
      await api.post("/accounts", accountData);
      await get().fetchAccounts();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to add account" });
      return false;
    }
  },

  updateAccount: async (id, accountData) => {
    try {
      await api.put(`/accounts/${id}`, accountData);
      await get().fetchAccounts();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to update account" });
      return false;
    }
  },

  deleteAccount: async (id) => {
    try {
      await api.delete(`/accounts/${id}`);
      await get().fetchAccounts();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to delete account" });
      return false;
    }
  },

  fetchTransactions: async (filters = {}) => {
    set({ loading: true });
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const url = queryParams ? `/transactions?${queryParams}` : "/transactions";
      const res = await api.get(url);
      set({ transactions: res.data, loading: false });
    } catch (err) {
      set({
        error: err.response?.data?.error || "Failed to fetch transactions",
        loading: false,
      });
    }
  },

  addTransaction: async (transactionData) => {
    try {
      await api.post("/transactions", transactionData);
      await get().fetchTransactions();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to add transaction" });
      return false;
    }
  },

  updateTransaction: async (id, transactionData) => {
    try {
      await api.put(`/transactions/${id}`, transactionData);
      await get().fetchTransactions();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to update transaction" });
      return false;
    }
  },

  deleteTransaction: async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      await get().fetchTransactions();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to delete transaction" });
      return false;
    }
  },

  // Goals actions
  fetchGoals: async () => {
    try {
      const res = await api.get("/goals");
      set({ goals: res.data });
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to fetch goals" });
    }
  },

  addGoal: async (goalData) => {
    try {
      await api.post("/goals", goalData);
      await get().fetchGoals();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to add goal" });
      return false;
    }
  },

  updateGoal: async (id, goalData) => {
    try {
      await api.put(`/goals/${id}`, goalData);
      await get().fetchGoals();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to update goal" });
      return false;
    }
  },

  deleteGoal: async (id) => {
    try {
      await api.delete(`/goals/${id}`);
      await get().fetchGoals();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to delete goal" });
      return false;
    }
  },

  // Budgets actions
  fetchBudgets: async () => {
    try {
      const res = await api.get("/budgets");
      set({ budgets: res.data });
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to fetch budgets" });
    }
  },

  addBudget: async (budgetData) => {
    try {
      await api.post("/budgets", budgetData);
      await get().fetchBudgets();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to add budget" });
      return false;
    }
  },

  updateBudget: async (id, budgetData) => {
    try {
      await api.put(`/budgets/${id}`, budgetData);
      await get().fetchBudgets();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to update budget" });
      return false;
    }
  },

  deleteBudget: async (id) => {
    try {
      await api.delete(`/budgets/${id}`);
      await get().fetchBudgets();
      await get().fetchStats();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to delete budget" });
      return false;
    }
  },

  // Todos actions
  fetchTodos: async () => {
    try {
      const res = await api.get("/todos");
      set({ todos: res.data });
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to fetch todos" });
    }
  },

  addTodo: async (todoData) => {
    try {
      await api.post("/todos", todoData);
      await get().fetchTodos();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to add todo" });
      return false;
    }
  },

  updateTodo: async (id, todoData) => {
    try {
      await api.put(`/todos/${id}`, todoData);
      await get().fetchTodos();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to update todo" });
      return false;
    }
  },

  deleteTodo: async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      await get().fetchTodos();
      return true;
    } catch (err) {
      set({ error: err.response?.data?.error || "Failed to delete todo" });
      return false;
    }
  },

  // AI actions
  sendAiMessage: async (message) => {
    try {
      const res = await api.post("/ai/chat", { message });
      return res.data.reply;
    } catch (err) {
      return err.response?.data?.error || "Failed to get response from AI";
    }
  },

  autoCategorizeDescription: async (name) => {
    try {
      const res = await api.post("/ai/categorize", { name });
      return res.data.category;
    } catch (err) {
      return "Other";
    }
  },

  scanReceiptImage: async (base64Image) => {
    try {
      const res = await api.post("/ai/scan-receipt", { image: base64Image });
      return res.data;
    } catch (err) {
      return { error: err.response?.data?.error || "Failed to scan receipt" };
    }
  },
}));

// Listener for auth expiration from interceptor
if (typeof window !== "undefined") {
  window.addEventListener("unauthorized", () => {
    useStore.getState().logout();
  });
}

export default useStore;
