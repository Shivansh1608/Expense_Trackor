import React, { useState } from "react";
import { FaBtc, FaCcMastercard, FaPaypal, FaUniversity, FaMoneyBillWave, FaMobileAlt } from "react-icons/fa";
import { RiVisaLine } from "react-icons/ri";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiDollarSign } from "react-icons/fi";
import Title from "./title";
import useStore from "../store";

const getAccountIcon = (type, name) => {
  const t = type?.toLowerCase();
  const n = name?.toLowerCase();

  if (t === "crypto" || n.includes("crypto") || n.includes("btc")) {
    return (
      <div className="w-12 h-12 bg-amber-600 text-white flex items-center justify-center rounded-full shadow-md">
        <FaBtc size={26} />
      </div>
    );
  }
  if (t === "paypal" || n.includes("paypal")) {
    return (
      <div className="w-12 h-12 bg-blue-700 text-white flex items-center justify-center rounded-full shadow-md">
        <FaPaypal size={22} />
      </div>
    );
  }
  if (n.includes("visa")) {
    return (
      <div className="w-12 h-12 bg-blue-600 text-white flex items-center justify-center rounded-full shadow-md">
        <RiVisaLine size={26} />
      </div>
    );
  }
  if (n.includes("master") || n.includes("mastercard")) {
    return (
      <div className="w-12 h-12 bg-rose-600 text-white flex items-center justify-center rounded-full shadow-md">
        <FaCcMastercard size={26} />
      </div>
    );
  }
  if (t === "bank" || n.includes("bank") || n.includes("transfer")) {
    return (
      <div className="w-12 h-12 bg-indigo-600 text-white flex items-center justify-center rounded-full shadow-md">
        <FaUniversity size={22} />
      </div>
    );
  }
  if (t === "cash" || n.includes("cash")) {
    return (
      <div className="w-12 h-12 bg-emerald-600 text-white flex items-center justify-center rounded-full shadow-md">
        <FaMoneyBillWave size={22} />
      </div>
    );
  }
  if (t === "upi" || n.includes("upi")) {
    return (
      <div className="w-12 h-12 bg-violet-600 text-white flex items-center justify-center rounded-full shadow-md">
        <FaMobileAlt size={22} />
      </div>
    );
  }
  return (
    <div className="w-12 h-12 bg-slate-650 text-white flex items-center justify-center rounded-full shadow-md">
      <FiDollarSign size={24} />
    </div>
  );
};

const formatCurrency = (val) => {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val || 0);
};

const Accounts = ({ isDashboard = false }) => {
  const accounts = useStore((state) => state.accounts);
  const addAccount = useStore((state) => state.addAccount);
  const updateAccount = useStore((state) => state.updateAccount);
  const deleteAccount = useStore((state) => state.deleteAccount);

  const [showModal, setShowModal] = useState(false);
  const [editingAcc, setEditingAcc] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    accountNumber: "",
    type: "card",
    initialBalance: "",
  });

  const handleOpenAdd = () => {
    setEditingAcc(null);
    setFormData({
      name: "",
      accountNumber: "",
      type: "card",
      initialBalance: "",
    });
    setShowModal(true);
  };

  const handleOpenEdit = (acc) => {
    setEditingAcc(acc);
    setFormData({
      name: acc.name,
      accountNumber: acc.accountNumber,
      type: acc.type,
      initialBalance: acc.initialBalance.toString(),
    });
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.accountNumber || !formData.type) {
      alert("Please fill in Name, Account Number and Type.");
      return;
    }

    const payload = {
      ...formData,
      initialBalance: parseFloat(formData.initialBalance) || 0.0,
    };

    let success;
    if (editingAcc) {
      success = await updateAccount(editingAcc.id, payload);
    } else {
      success = await addAccount(payload);
    }

    if (success) {
      setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this account? This will delete all transactions associated with this account."
      )
    ) {
      await deleteAccount(id);
    }
  };

  return (
    <div
      className={`py-10 ${
        isDashboard ? "mt-10 md:mt-0 md:w-1/3" : "w-full"
      } transition-all`}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <Title title="Accounts" />
          <span className="text-xs text-gray-500 dark:text-gray-550 block mt-1">
            {isDashboard
              ? "View your active accounts"
              : "Manage and update your financial sources"}
          </span>
        </div>

        {!isDashboard && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-violet-700 hover:bg-violet-600 text-white rounded-xl shadow-md transition-all font-medium cursor-pointer"
          >
            <FiPlus size={18} />
            <span>Add Account</span>
          </button>
        )}
      </div>

      <div
        className={`${
          isDashboard ? "flex flex-col gap-6" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        } mt-6`}
      >
        {accounts.length === 0 ? (
          <div className="py-8 text-center text-gray-500 dark:text-gray-400 col-span-full">
            No accounts configured yet.
          </div>
        ) : (
          accounts.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between p-5 rounded-2xl bg-gray-50 dark:bg-slate-800/40 border border-gray-150 dark:border-slate-800/80 shadow-sm hover:scale-[1.01] transition-transform duration-200`}
            >
              <div className="flex items-center gap-4">
                {getAccountIcon(item.type, item.name)}
                <div className="text-left">
                  <p className="text-black dark:text-gray-300 font-semibold text-lg leading-tight">
                    {item.name}
                  </p>
                  <span className="text-gray-500 dark:text-gray-500 text-xs mt-1 block">
                    {item.accountNumber}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xl text-black dark:text-gray-300 font-bold leading-tight">
                  ${formatCurrency(item.balance)}
                </p>
                <span className="text-xs text-violet-700 dark:text-violet-400 block mt-1 font-medium">
                  Current Balance
                </span>

                {!isDashboard && (
                  <div className="flex items-center justify-end gap-3 mt-3">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="text-slate-500 hover:text-violet-600 p-1 hover:bg-slate-100 dark:hover:bg-slate-700/60 rounded-md cursor-pointer transition-colors"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-500 hover:text-rose-600 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md cursor-pointer transition-colors"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Account Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              {editingAcc ? "Edit Account" : "Add Account"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                  Account Name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Visa Debit Card, Crypto, PayPal..."
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                  Account Number / Email Identifier
                </label>
                <input
                  type="text"
                  name="accountNumber"
                  placeholder="2463********8473, user@example.com..."
                  value={formData.accountNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    Account Type
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  >
                    <option value="card">Card (Visa/Master)</option>
                    <option value="crypto">Crypto Wallet</option>
                    <option value="paypal">PayPal</option>
                    <option value="bank">Bank Account</option>
                    <option value="cash">Cash Wallet</option>
                    <option value="upi">UPI (PhonePe/GPay)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                    Initial Balance ($)
                  </label>
                  <input
                    type="number"
                    name="initialBalance"
                    step="0.01"
                    placeholder="0.00"
                    disabled={!!editingAcc} // Initial balance shouldn't be edited arbitrarily (transactions should affect it)
                    value={formData.initialBalance}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 disabled:opacity-60 focus:outline-none focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-850 mt-6">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-xl cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-violet-700 hover:bg-violet-600 text-white font-medium rounded-xl shadow-lg shadow-violet-700/20 hover:shadow-violet-600/35 cursor-pointer transition-all"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounts;
