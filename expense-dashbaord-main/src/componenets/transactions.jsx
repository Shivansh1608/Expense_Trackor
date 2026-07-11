import React, { useState, useEffect } from "react";
import Title from "./title";
import { RiProgress3Line } from "react-icons/ri";
import { IoCheckmarkDoneCircle } from "react-icons/io5";
import { TiWarning } from "react-icons/ti";
import { 
  FiPlus, 
  FiSearch, 
  FiEdit2, 
  FiTrash2, 
  FiX, 
  FiDownload, 
  FiChevronLeft, 
  FiChevronRight, 
  FiArrowUp, 
  FiArrowDown,
  FiCamera,
  FiMail,
  FiCheckCircle
} from "react-icons/fi";
import useStore from "../store";

const Transactions = ({ isDashboard = false, setActiveTab }) => {
  const transactions = useStore((state) => state.transactions);
  const accounts = useStore((state) => state.accounts);
  const fetchTransactions = useStore((state) => state.fetchTransactions);
  const addTransaction = useStore((state) => state.addTransaction);
  const updateTransaction = useStore((state) => state.updateTransaction);
  const deleteTransaction = useStore((state) => state.deleteTransaction);
  
  // AI Actions from store
  const autoCategorizeDescription = useStore((state) => state.autoCategorizeDescription);
  const scanReceiptImage = useStore((state) => state.scanReceiptImage);

  // Filters State
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [accountId, setAccountId] = useState("");
  const [status, setStatus] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = isDashboard ? 5 : 10;

  // Sorting State
  const [sortColumn, setSortColumn] = useState("date");
  const [sortDirection, setSortDirection] = useState("desc");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    name: "",
    contact: "",
    status: "Completed",
    type: "Expense",
    category: "Other",
    amount: "",
    AccountId: "",
    ToAccountId: "",
  });

  // Success Notification / Budget warnings states
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptDetails, setReceiptDetails] = useState(null);
  const [budgetAlert, setBudgetAlert] = useState(null);

  // Fetch transactions when filters change
  useEffect(() => {
    if (!isDashboard) {
      fetchTransactions({ search, type, accountId, status });
    }
  }, [search, type, accountId, status, isDashboard, fetchTransactions]);

  // Handle auto-categorization when description input loses focus
  const handleDescriptionBlur = async (e) => {
    const desc = e.target.value;
    if (!desc || editingTx || formData.category !== "Other") return;
    
    const suggestedCategory = await autoCategorizeDescription(desc);
    if (suggestedCategory && suggestedCategory !== "Other") {
      setFormData(prev => ({ 
        ...prev, 
        category: suggestedCategory,
        // Auto adjust type based on category
        type: suggestedCategory === "Salary" ? "Income" : "Expense"
      }));
    }
  };

  // Handle Receipt Upload & Scanning
  const handleReceiptScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsScanning(true);
    setErrorMsg("");

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;
      const res = await scanReceiptImage(base64String);

      if (res.error) {
        setErrorMsg("Failed to read receipt: " + res.error);
        setIsScanning(false);
        return;
      }

      if (res.data) {
        setFormData(prev => ({
          ...prev,
          date: res.data.date || prev.date,
          name: res.data.name || prev.name,
          amount: res.data.amount ? res.data.amount.toString() : prev.amount,
          category: res.data.category || prev.category,
          type: res.data.category === "Salary" ? "Income" : "Expense"
        }));
      }
      setIsScanning(false);
    };
    reader.readAsDataURL(file);
  };

  // Open modal for add
  const handleOpenAdd = () => {
    setEditingTx(null);
    setErrorMsg("");
    setFormData({
      date: new Date().toISOString().split("T")[0],
      name: "",
      contact: "",
      status: "Completed",
      type: "Expense",
      category: "Other",
      amount: "",
      AccountId: accounts[0]?.id || "",
      ToAccountId: accounts[1]?.id || "",
    });
    setShowModal(true);
  };

  // Open modal for edit
  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    setErrorMsg("");
    setFormData({
      date: tx.date,
      name: tx.name,
      contact: tx.contact || "",
      status: tx.status,
      type: tx.type,
      category: tx.category || "Other",
      amount: tx.amount.toString(),
      AccountId: tx.AccountId.toString(),
      ToAccountId: tx.ToAccountId ? tx.ToAccountId.toString() : "",
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Auto adjust type based on category
    let extraUpdates = {};
    if (name === "category") {
      if (value === "Borrow") {
        extraUpdates.type = "Income";
      } else if (value === "Lend" || value === "Transfer") {
        extraUpdates.type = "Expense";
      }
    }

    setFormData({ ...formData, [name]: value, ...extraUpdates });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.amount || !formData.AccountId) {
      setErrorMsg("Please fill in Description, Amount, and Account fields.");
      return;
    }
    
    if (formData.category === "Transfer" && !formData.ToAccountId) {
      setErrorMsg("Please select a target account for transfer.");
      return;
    }

    setErrorMsg("");

    const payload = {
      ...formData,
      amount: parseFloat(formData.amount),
      AccountId: parseInt(formData.AccountId, 10),
      ToAccountId: formData.category === "Transfer" ? parseInt(formData.ToAccountId, 10) : null
    };

    let responseData;
    if (editingTx) {
      // We will read response payload from update/add transaction actions
      // To get extra flags, the store actions fetch stats but return true/false.
      // Let's modify our actions or capture API responses directly.
      // Wait, our store index.js returned true/false, but let's check:
      // We can intercept the returned payload if we adjust our addTransaction/updateTransaction to return the data,
      // or we can use custom request if needed. In store index.js, it returns true/false.
      // Let's look at store index.js lines 176-210:
      // It returns true. To keep it fully compatible, we can adjust the store to return the full res.data or success payload.
      // Let's write custom Axios request here, or since we have Zustand actions,
      // we can call the store actions. Wait, how do we get the notification email details?
      // Since our store addTransaction currently does:
      // await api.post("/transactions", transactionData); return true;
      // We can actually modify addTransaction in store to return res.data instead of true!
      // Wait, let's see if we did that or if we can handle it directly via the api helper:
      // Yes, we can import api from '../utils/api' or we can just fetch the response from the API call.
      // Wait, let's check: does addTransaction return true or response?
      // In store/index.js we have:
      // addTransaction: async (transactionData) => { ... return true; }
      // To be safe and avoid store rewrite, let's make the API call directly inside this component, 
      // or import useStore and run fetchStats/fetchTransactions afterwards! 
      // Let's call the backend API directly using the api helper! It's cleaner and gives us the exact return payload.
    }

    try {
      let res;
      // Import the api instance dynamically to avoid circular dependencies
      const api = (await import("../utils/api")).default;
      
      if (editingTx) {
        res = await api.put(`/transactions/${editingTx.id}`, payload);
      } else {
        res = await api.post("/transactions", payload);
      }

      const returnedData = res.data;

      // Update store states
      fetchTransactions();
      useStore.getState().fetchStats();
      if (useStore.getState().fetchAccounts) {
        useStore.getState().fetchAccounts();
      }

      setShowModal(false);

      // Handle custom Alerts/Receipts from backend
      if (returnedData.budgetWarning) {
        setBudgetAlert(returnedData.budgetWarning);
        setTimeout(() => setBudgetAlert(null), 8000); // Auto hide after 8s
      }

      if (returnedData.notification && returnedData.notification.details) {
        setReceiptDetails(returnedData.notification.details);
        setShowReceiptModal(true);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || "Failed to save transaction");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      await deleteTransaction(id);
    }
  };

  // CSV Export Action
  const exportToCSV = () => {
    if (transactions.length === 0) return;

    const headers = ["Date", "Description", "Category", "Type", "Amount", "Account", "Contact", "Status"];
    const rows = transactions.map((tx) => [
      tx.date,
      `"${tx.name.replace(/"/g, '""')}"`,
      tx.category,
      tx.type,
      tx.amount,
      tx.Account?.name || "Unknown",
      tx.contact || "",
      tx.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `my_finance_transactions_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle Header Click for Sorting
  const requestSort = (columnName) => {
    let direction = "asc";
    if (sortColumn === columnName && sortDirection === "asc") {
      direction = "desc";
    }
    setSortColumn(columnName);
    setSortDirection(direction);
  };

  // Sort transactions locally
  const sortedTransactions = [...transactions].sort((a, b) => {
    let aValue = a[sortColumn];
    let bValue = b[sortColumn];

    // Handle nested fields
    if (sortColumn === "account") {
      aValue = a.Account?.name || "";
      bValue = b.Account?.name || "";
    }

    if (aValue === undefined || aValue === null) return 1;
    if (bValue === undefined || bValue === null) return -1;

    if (typeof aValue === "string") {
      return sortDirection === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else {
      return sortDirection === "asc"
        ? aValue - bValue
        : bValue - aValue;
    }
  });

  // Paginated Data
  const displayedData = isDashboard 
    ? sortedTransactions.slice(0, 5) 
    : sortedTransactions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage) || 1;

  return (
    <div className={`py-10 w-full ${isDashboard ? "md:w-2/3" : "w-full"}`}>
      
      {/* Budget Limit Banner */}
      {budgetAlert && (
        <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 text-sm font-semibold animate-bounce shadow-md">
          <TiWarning size={20} />
          <div>
            <span>Warning: Spending in this category exceeds monthly budget! </span>
            <span className="underline">(Limit: ${budgetAlert.limit.toFixed(0)}, Project Spent: ${budgetAlert.spent.toFixed(2)})</span>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Title title={isDashboard ? "Latest Transactions" : "All Transactions"} />
        
        <div className="flex items-center gap-3">
          {!isDashboard && transactions.length > 0 && (
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl shadow-sm transition-all font-semibold cursor-pointer text-sm"
            >
              <FiDownload size={16} />
              <span>Export CSV</span>
            </button>
          )}

          {!isDashboard && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-2 px-4 py-2 bg-violet-750 hover:bg-violet-650 text-white rounded-xl shadow-md transition-all font-semibold cursor-pointer text-sm"
              style={{ backgroundColor: "#7c3aed" }}
            >
              <FiPlus size={18} />
              <span>Add Transaction</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters (Only visible on full tab) */}
      {!isDashboard && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 dark:bg-slate-800/20 border border-gray-150 dark:border-slate-800/40 rounded-2xl">
          {/* Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <FiSearch size={16} />
            </span>
            <input
              type="text"
              placeholder="Search description/contact..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 dark:text-white"
            />
          </div>

          {/* Type Filter */}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
          >
            <option value="">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          {/* Account Filter */}
          <select
            value={accountId}
            onChange={(e) => {
              setAccountId(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
          >
            <option value="">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
          >
            <option value="">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      )}

      {/* Table Card */}
      <div className="overflow-x-auto bg-white dark:bg-slate-900/10 border border-gray-150 dark:border-slate-800/40 rounded-2xl shadow-sm p-4">
        {displayedData.length === 0 ? (
          <div className="py-12 text-center text-gray-500 dark:text-gray-400">
            No transactions found.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-slate-800 dark:text-gray-400 font-semibold text-sm">
                <th onClick={() => requestSort("date")} className="py-3 px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <span>Date</span>
                    {sortColumn === "date" && (sortDirection === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />)}
                  </div>
                </th>
                <th onClick={() => requestSort("name")} className="py-3 px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <span>Description</span>
                    {sortColumn === "name" && (sortDirection === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />)}
                  </div>
                </th>
                <th onClick={() => requestSort("category")} className="py-3 px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <span>Category</span>
                    {sortColumn === "category" && (sortDirection === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />)}
                  </div>
                </th>
                <th onClick={() => requestSort("amount")} className="py-3 px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <span>Amount</span>
                    {sortColumn === "amount" && (sortDirection === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />)}
                  </div>
                </th>
                <th onClick={() => requestSort("account")} className="py-3 px-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <span>Account</span>
                    {sortColumn === "account" && (sortDirection === "asc" ? <FiArrowUp size={12} /> : <FiArrowDown size={12} />)}
                  </div>
                </th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedData.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-100 dark:border-gray-800 text-sm text-slate-800 dark:text-gray-300 hover:bg-gray-50/50 dark:hover:bg-slate-800/20">
                  <td className="py-3.5 px-4 whitespace-nowrap">{tx.date}</td>
                  <td className="py-3.5 px-4 font-medium text-black dark:text-white">
                    {tx.category === "Transfer" && tx.ToAccount ? (
                      <span className="flex flex-col">
                        <span>{tx.name}</span>
                        <span className="text-[10px] text-violet-500 font-semibold uppercase tracking-wider mt-0.5">
                          🔄 Transfer to {tx.ToAccount.name}
                        </span>
                      </span>
                    ) : (
                      tx.name
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 px-2.5 py-1 rounded-full text-xs font-semibold">
                      {tx.category || "Other"}
                    </span>
                  </td>
                  <td className={`py-3.5 px-4 font-bold whitespace-nowrap ${
                    tx.category === "Transfer"
                      ? "text-slate-600 dark:text-slate-400"
                      : tx.type === "Income"
                      ? "text-emerald-500"
                      : "text-red-500"
                  }`}>
                    {tx.category === "Transfer" ? "" : tx.type === "Income" ? "+" : "-"}${tx.amount.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">{tx.Account?.name || "N/A"}</td>
                  <td className="py-3.5 px-4 text-gray-500 max-w-[150px] truncate">{tx.contact || "—"}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex justify-center">
                      {tx.status === "Completed" && (
                        <span className="text-emerald-500 flex items-center gap-1 text-xs font-semibold">
                          <IoCheckmarkDoneCircle size={16} />
                          <span>Completed</span>
                        </span>
                      )}
                      {tx.status === "Pending" && (
                        <span className="text-amber-500 flex items-center gap-1 text-xs font-semibold">
                          <RiProgress3Line size={16} className="animate-spin" />
                          <span>Pending</span>
                        </span>
                      )}
                      {tx.status === "Rejected" && (
                        <span className="text-red-500 flex items-center gap-1 text-xs font-semibold">
                          <TiWarning size={16} />
                          <span>Rejected</span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => handleOpenEdit(tx)}
                        className="text-slate-550 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 p-1 cursor-pointer transition-colors"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="text-slate-550 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1 cursor-pointer transition-colors"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination Panel */}
        {!isDashboard && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 mt-4 pt-4 text-xs font-semibold text-gray-500">
            <span>Showing Page {currentPage} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <FiChevronLeft size={16} />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 🧾 Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 p-1 rounded-xl cursor-pointer"
            >
              <FiX size={20} />
            </button>

            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4">
              {editingTx ? "Edit Transaction" : "Add Transaction"}
            </h3>

            {/* Receipt scanner upload row (only when adding) */}
            {!editingTx && (
              <div className="mb-6 p-4 bg-violet-500/5 border border-violet-500/10 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-xl flex items-center justify-center">
                    <FiCamera size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-850 dark:text-slate-200">AI Receipt Scanner</h4>
                    <p className="text-[11px] text-gray-400">Scan details from receipt image</p>
                  </div>
                </div>
                <label className="px-3.5 py-1.5 bg-violet-100 hover:bg-violet-200 dark:bg-violet-950/40 dark:hover:bg-violet-900/40 text-violet-750 dark:text-violet-300 rounded-xl text-xs font-semibold cursor-pointer transition-all">
                  <span>{isScanning ? "Scanning..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptScan}
                    className="hidden"
                    disabled={isScanning}
                  />
                </label>
              </div>
            )}

            {isScanning && (
              <div className="mb-6 space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold text-violet-600">
                  <span>AI reading receipt items...</span>
                  <span className="animate-ping">●</span>
                </div>
                <div className="w-full h-1.5 bg-violet-100 dark:bg-violet-950 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-500 rounded-full animate-[loading_2s_infinite]" style={{ width: "60%" }}></div>
                </div>
              </div>
            )}

            {accounts.length === 0 ? (
              <div className="text-center py-6 space-y-4">
                <div className="text-amber-500 flex justify-center">
                  <TiWarning size={48} />
                </div>
                <p className="text-slate-600 dark:text-gray-400 font-medium">
                  You don't have any payment accounts configured yet. Please add an account first to log transactions.
                </p>
                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-semibold rounded-xl cursor-pointer transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      if (setActiveTab) {
                        setActiveTab(2);
                      }
                    }}
                    className="px-5 py-2.5 bg-violet-700 hover:bg-violet-600 text-white font-semibold rounded-xl shadow-lg shadow-violet-700/20 hover:shadow-violet-600/35 cursor-pointer transition-all text-sm"
                  >
                    Go to Accounts
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-sm font-semibold text-center">
                    {errorMsg}
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category Selection */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Category
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                    >
                      <option value="Food">Food</option>
                      <option value="Groceries">Groceries</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Transport">Transport</option>
                      <option value="Salary">Salary</option>
                      <option value="Rent">Rent</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Healthcare">Healthcare</option>
                      <option value="Borrow">Borrow (Income)</option>
                      <option value="Lend">Lend (Expense)</option>
                      <option value="Transfer">Account Transfer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Dynamic Type / Transfer accounts fields */}
                  {formData.category === "Transfer" ? (
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Transfer To
                      </label>
                      <select
                        name="ToAccountId"
                        value={formData.ToAccountId}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                      >
                        <option value="" disabled>Select Target Account</option>
                        {accounts
                          .filter(acc => acc.id.toString() !== formData.AccountId.toString())
                          .map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Type
                      </label>
                      <select
                        name="type"
                        value={formData.type}
                        onChange={handleInputChange}
                        disabled={formData.category === "Borrow" || formData.category === "Lend" || formData.category === "Salary"}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-855 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm disabled:opacity-60"
                      >
                        <option value="Expense">Expense</option>
                        <option value="Income">Income</option>
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    Description / Vendor Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. McDonalds, Freelance code, Monthly Rent..."
                    value={formData.name}
                    onChange={handleInputChange}
                    onBlur={handleDescriptionBlur}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                  />
                  {!editingTx && formData.category === "Other" && (
                    <span className="text-[9px] text-gray-400 mt-1 block">💡 AI auto-categorizes the field when you click out of this box.</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Amount ($)
                    </label>
                    <input
                      type="number"
                      name="amount"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      {formData.category === "Transfer" ? "Transfer From" : "Payment Account"}
                    </label>
                    <select
                      name="AccountId"
                      value={formData.AccountId}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-855 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                    >
                      <option value="" disabled>Select Account</option>
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} (${acc.balance.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      {(formData.category === "Borrow" || formData.category === "Lend") 
                        ? "Contact Email (Auto Notification)" 
                        : "Contact / Reference Notes (Optional)"}
                    </label>
                    <input
                      type="text"
                      name="contact"
                      placeholder={(formData.category === "Borrow" || formData.category === "Lend") ? "friend@example.com" : "e.g. Invoice #28, Bill ref"}
                      value={formData.contact}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500 text-sm"
                    />
                    {(formData.category === "Borrow" || formData.category === "Lend") && formData.contact && formData.contact.includes("@") && (
                      <span className="text-[10px] text-violet-600 dark:text-violet-400 mt-1 block font-semibold">
                        ✉️ Auto-message will be emailed to {formData.contact}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-850 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-semibold rounded-xl cursor-pointer transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-violet-700 hover:bg-violet-600 text-white font-semibold rounded-xl shadow-lg shadow-violet-700/20 hover:shadow-violet-600/35 cursor-pointer transition-all text-sm"
                    style={{ backgroundColor: "#7c3aed" }}
                  >
                    Save Transaction
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ✉️ Notification Email Dispatch simulated receipt modal */}
      {showReceiptModal && receiptDetails && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative">
            <button
              onClick={() => {
                setShowReceiptModal(false);
                setReceiptDetails(null);
              }}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 p-1 rounded-xl cursor-pointer"
            >
              <FiX size={20} />
            </button>

            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-md">
                <FiMail size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                {receiptDetails.status === "simulated" 
                  ? "Notification Simulated successfully" 
                  : "Notification Sent successfully"}
              </h3>
              <p className="text-xs text-gray-500">
                {receiptDetails.status === "simulated" 
                  ? "Simulation Mode: No real SMTP keys configured. Logged to server/notifications.log" 
                  : `Email successfully delivered to ${receiptDetails.recipient}`}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850/80 max-h-[300px] overflow-y-auto text-xs text-slate-700 dark:text-slate-300">
              <div className="pb-3 border-b border-slate-200/50 dark:border-slate-800 mb-3 space-y-1">
                <div><span className="font-semibold text-slate-500">To:</span> {receiptDetails.recipient}</div>
                <div><span className="font-semibold text-slate-500">Subject:</span> {receiptDetails.subject}</div>
              </div>
              {/* Render HTML preview inside container */}
              <div 
                className="email-body-preview"
                dangerouslySetInnerHTML={{ __html: receiptDetails.body }}
              />
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  setShowReceiptModal(false);
                  setReceiptDetails(null);
                }}
                className="px-6 py-2.5 bg-violet-700 hover:bg-violet-600 text-white font-semibold rounded-xl shadow-lg cursor-pointer text-sm"
                style={{ backgroundColor: "#7c3aed" }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
