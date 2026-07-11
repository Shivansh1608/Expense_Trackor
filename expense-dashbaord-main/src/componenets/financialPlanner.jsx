import React, { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiTarget, FiActivity, FiCheckSquare, FiSquare, FiAlertCircle } from "react-icons/fi";
import useStore from "../store";
import Title from "./title";

const FinancialPlanner = () => {
  const goals = useStore((state) => state.goals);
  const fetchGoals = useStore((state) => state.fetchGoals);
  const addGoal = useStore((state) => state.addGoal);
  const deleteGoal = useStore((state) => state.deleteGoal);
  const updateGoal = useStore((state) => state.updateGoal);

  const budgets = useStore((state) => state.budgets);
  const fetchBudgets = useStore((state) => state.fetchBudgets);
  const addBudget = useStore((state) => state.addBudget);
  const deleteBudget = useStore((state) => state.deleteBudget);

  const todos = useStore((state) => state.todos);
  const fetchTodos = useStore((state) => state.fetchTodos);
  const addTodo = useStore((state) => state.addTodo);
  const updateTodo = useStore((state) => state.updateTodo);
  const deleteTodo = useStore((state) => state.deleteTodo);

  const transactions = useStore((state) => state.transactions);

  // Forms states
  const [newGoal, setNewGoal] = useState({ title: "", targetAmount: "", currentAmount: "", deadline: "" });
  const [newBudget, setNewBudget] = useState({ category: "Food", limitAmount: "" });
  const [newTodo, setNewTodo] = useState("");

  const categories = [
    "Food", "Groceries", "Utilities", "Entertainment", "Transport",
    "Salary", "Rent", "Shopping", "Healthcare", "Other"
  ];

  useEffect(() => {
    fetchGoals();
    fetchBudgets();
    fetchTodos();
  }, [fetchGoals, fetchBudgets, fetchTodos]);

  // Goal handlers
  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) return;
    const success = await addGoal({
      title: newGoal.title,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: parseFloat(newGoal.currentAmount || 0),
      deadline: newGoal.deadline,
    });
    if (success) {
      setNewGoal({ title: "", targetAmount: "", currentAmount: "", deadline: "" });
    }
  };

  const handleUpdateGoalProgress = async (goal, adjustAmount) => {
    const amount = parseFloat(adjustAmount);
    if (isNaN(amount)) return;
    const nextAmount = Math.max(0, goal.currentAmount + amount);
    await updateGoal(goal.id, { currentAmount: nextAmount });
  };

  // Budget handlers
  const handleAddBudget = async (e) => {
    e.preventDefault();
    if (!newBudget.limitAmount) return;
    const success = await addBudget({
      category: newBudget.category,
      limitAmount: parseFloat(newBudget.limitAmount),
    });
    if (success) {
      setNewBudget({ category: "Food", limitAmount: "" });
    }
  };

  // Todo handlers
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    const success = await addTodo({ task: newTodo });
    if (success) {
      setNewTodo("");
    }
  };

  const handleToggleTodo = async (todo) => {
    await updateTodo(todo.id, { completed: !todo.completed });
  };

  // Calculate dynamic spending per category for current month
  const getCategorySpending = (categoryName) => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = String(now.getMonth() + 1).padStart(2, "0");

    let total = 0;
    transactions.forEach((tx) => {
      if (tx.status !== "Rejected" && tx.type === "Expense" && tx.category === categoryName) {
        const [year, month] = tx.date.split("-");
        if (year === String(curYear) && month === curMonth) {
          total += tx.amount;
        }
      }
    });
    return total;
  };

  return (
    <div className="py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
      
      {/* 🎯 Savings Goals Widget */}
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white dark:bg-slate-900/10 border border-gray-150 dark:border-slate-800/40 rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 rounded-xl flex items-center justify-center">
              <FiTarget size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Savings Goals</h3>
              <p className="text-xs text-gray-500">Log and track milestones</p>
            </div>
          </div>

          {/* Goal List */}
          <div className="space-y-6">
            {goals.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No savings goals created yet.</p>
            ) : (
              goals.map((g) => {
                const pct = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) || 0;
                return (
                  <div key={g.id} className="p-4 bg-gray-50 dark:bg-slate-800/40 rounded-xl border border-gray-100 dark:border-slate-800/60">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-slate-800 dark:text-slate-200">{g.title}</h4>
                        <span className="text-[11px] text-gray-400">Target Deadline: {g.deadline}</span>
                      </div>
                      <button
                        onClick={() => deleteGoal(g.id)}
                        className="text-gray-400 hover:text-red-500 p-1 cursor-pointer transition-colors"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 mt-3">
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                        <span>${g.currentAmount.toFixed(2)} saved</span>
                        <span className="font-semibold">{pct}% of ${g.targetAmount.toFixed(2)}</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Quick Adjust Buttons */}
                    <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => handleUpdateGoalProgress(g, -50)}
                        className="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer"
                      >
                        -$50
                      </button>
                      <button
                        onClick={() => handleUpdateGoalProgress(g, 50)}
                        className="px-2.5 py-1 text-xs bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-lg cursor-pointer font-semibold"
                      >
                        +$50
                      </button>
                      <button
                        onClick={() => {
                          const input = prompt("Enter additional amount to save ($):");
                          if (input) handleUpdateGoalProgress(g, input);
                        }}
                        className="px-3 py-1 text-xs bg-violet-650 hover:bg-violet-600 text-white rounded-lg cursor-pointer font-semibold"
                        style={{ backgroundColor: "#8b5cf6" }}
                      >
                        Custom Deposit
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Goal Form */}
          <form onSubmit={handleAddGoal} className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-850 space-y-4">
            <h4 className="font-bold text-sm text-slate-700 dark:text-slate-350">Create New Savings Goal</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Goal Title (e.g. Travel, Laptop)"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
                required
              />
              <input
                type="number"
                placeholder="Target Amount ($)"
                value={newGoal.targetAmount}
                onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
                required
              />
              <input
                type="number"
                placeholder="Initial Deposit ($) - Optional"
                value={newGoal.currentAmount}
                onChange={(e) => setNewGoal({ ...newGoal, currentAmount: e.target.value })}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
              />
              <input
                type="date"
                value={newGoal.deadline}
                onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-violet-750 hover:bg-violet-650 text-white rounded-xl shadow-md transition-all font-medium cursor-pointer"
              style={{ backgroundColor: "#7c3aed" }}
            >
              <FiPlus size={16} />
              <span>Create Savings Goal</span>
            </button>
          </form>
        </div>

        {/* ⏱️ Category Budgets Widget */}
        <div className="bg-white dark:bg-slate-900/10 border border-gray-150 dark:border-slate-800/40 rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-xl flex items-center justify-center">
              <FiActivity size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Category Budgets</h3>
              <p className="text-xs text-gray-500">Monthly category spending limits</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Budgets List */}
            <div className="space-y-4">
              {budgets.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">No budgets configured.</p>
              ) : (
                budgets.map((b) => {
                  const spent = getCategorySpending(b.category);
                  const pct = Math.round((spent / b.limitAmount) * 100) || 0;
                  
                  // Color codes: green (<50%), orange (50-80%), red (>80%)
                  let barColor = "bg-emerald-500";
                  let textColor = "text-slate-800 dark:text-slate-200";
                  if (pct >= 80) {
                    barColor = "bg-red-500";
                    textColor = "text-red-600 dark:text-red-400 font-semibold animate-pulse";
                  } else if (pct >= 50) {
                    barColor = "bg-amber-500";
                  }

                  return (
                    <div key={b.id} className="p-3 bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{b.category}</span>
                        <div className="flex items-center gap-2">
                          <span className={textColor}>
                            ${spent.toFixed(2)} / ${b.limitAmount.toFixed(0)} ({pct}%)
                          </span>
                          <button
                            onClick={() => deleteBudget(b.id)}
                            className="text-gray-400 hover:text-red-500 p-0.5 cursor-pointer"
                          >
                            <FiTrash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barColor} rounded-full transition-all duration-300`}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Set Budget Form */}
            <form onSubmit={handleAddBudget} className="bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/60 p-4 rounded-2xl space-y-4">
              <h4 className="font-bold text-xs text-slate-700 dark:text-slate-350 uppercase tracking-wider">Set Monthly Limit</h4>
              <div>
                <label className="text-[10px] text-gray-500 uppercase block mb-1">Select Category</label>
                <select
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm dark:text-white"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-500 uppercase block mb-1">Limit Amount ($)</label>
                <input
                  type="number"
                  placeholder="e.g. 300"
                  value={newBudget.limitAmount}
                  onChange={(e) => setNewBudget({ ...newBudget, limitAmount: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-violet-650 hover:bg-violet-600 text-white text-sm font-semibold rounded-xl transition-all cursor-pointer"
                style={{ backgroundColor: "#8b5cf6" }}
              >
                Save Budget
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* 📝 User To-Do List (Task Manager) Widget */}
      <div className="bg-white dark:bg-slate-900/10 border border-gray-150 dark:border-slate-800/40 rounded-2xl shadow-sm p-6 h-fit">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-xl flex items-center justify-center">
            <FiCheckSquare size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Task List</h3>
            <p className="text-xs text-gray-500">Financial checklist & chores</p>
          </div>
        </div>

        {/* Task Items */}
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {todos.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No tasks scheduled. Relax!</p>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-xl hover:shadow-sm transition-all"
              >
                <div
                  onClick={() => handleToggleTodo(todo)}
                  className="flex items-start gap-3 cursor-pointer flex-1"
                >
                  <span className="text-violet-600 dark:text-violet-400 mt-0.5">
                    {todo.completed ? <FiCheckSquare size={17} /> : <FiSquare size={17} />}
                  </span>
                  <span
                    className={`text-sm text-slate-700 dark:text-slate-300 transition-all break-words ${
                      todo.completed ? "line-through text-gray-400 dark:text-gray-500" : ""
                    }`}
                  >
                    {todo.task}
                  </span>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-gray-400 hover:text-red-500 p-1 cursor-pointer transition-colors"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleAddTodo} className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-850 flex gap-2">
          <input
            type="text"
            placeholder="Add a new financial task..."
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            required
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-violet-650 hover:bg-violet-600 text-white rounded-xl font-bold flex items-center justify-center cursor-pointer transition-all"
            style={{ backgroundColor: "#8b5cf6" }}
          >
            <FiPlus size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default FinancialPlanner;
