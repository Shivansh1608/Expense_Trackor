import React, { useState, useEffect } from "react";
import Navbar from "./componenets/navbar";
import Info from "./componenets/info";
import Stats from "./componenets/stats";
import Chart from "./componenets/chart";
import DoughnutChart from "./componenets/doughnutchart";
import Transactions from "./componenets/transactions";
import Accounts from "./componenets/accounts";
import AuthScreen from "./componenets/authScreen";
import FinancialPlanner from "./componenets/financialPlanner";
import AiChatbot from "./componenets/aiChatbot";
import useStore from "./store";

const App = () => {
  const theme = useStore((state) => state.theme);
  const token = useStore((state) => state.token);
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);

  const fetchStats = useStore((state) => state.fetchStats);
  const fetchAccounts = useStore((state) => state.fetchAccounts);
  const fetchTransactions = useStore((state) => state.fetchTransactions);

  const [activeTab, setActiveTab] = useState(0); // 0: Dashboard, 1: Transactions, 2: Accounts, 3: Planner, 4: Settings

  useEffect(() => {
    if (token) {
      fetchStats();
      fetchAccounts();
      fetchTransactions();
    }
  }, [token, fetchStats, fetchAccounts, fetchTransactions]);

  if (!token) {
    return <AuthScreen />;
  }

  return (
    <main className={theme}>
      <div className="w-full min-h-screen px-6 md:px-20 bg-white dark:bg-slate-900 transition-colors duration-300 pb-20">
        <Navbar selected={activeTab} setSelected={setActiveTab} />

        <div className="px-0 md:px-5 2xl:px-20">
          {activeTab === 0 && (
            <>
              <Info
                title="Dashboard"
                subTitle="Monitor your financial activities"
              />
              <Stats />

              <div className="w-full flex flex-col-reverse md:flex-row items-center gap-10">
                <Chart />
                <DoughnutChart />
              </div>

              <div className="flex flex-col-reverse md:flex-row gap-0 md:gap-10 2xl:gap-20 mt-10">
                <Transactions isDashboard={true} setActiveTab={setActiveTab} />
                <Accounts isDashboard={true} />
              </div>
            </>
          )}

          {activeTab === 1 && (
            <>
              <Info
                title="Transactions"
                subTitle="Manage and track your cash flow"
              />
              <Transactions isDashboard={false} setActiveTab={setActiveTab} />
            </>
          )}

          {activeTab === 2 && (
            <>
              <Info
                title="Accounts"
                subTitle="Manage your payment methods and balances"
              />
              <Accounts isDashboard={false} />
            </>
          )}

          {activeTab === 3 && (
            <>
              <Info
                title="Financial Planner"
                subTitle="Establish savings goals, monthly budgets, and chore checklists"
              />
              <FinancialPlanner />
            </>
          )}

          {activeTab === 4 && (
            <>
              <Info
                title="Settings"
                subTitle="Update your profile and manage preferences"
              />
              <div className="max-w-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-800/80 rounded-2xl p-8 mt-8 shadow-md">
                <div className="flex items-center gap-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="w-20 h-20 bg-violet-700 rounded-full flex items-center justify-center text-white text-3xl font-bold uppercase shadow-lg shadow-violet-700/20">
                    {user?.name?.slice(0, 2) || "U"}
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold text-black dark:text-white">
                      {user?.name || "User"}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="mt-8 space-y-6">
                  <div>
                    <h4 className="text-lg font-medium text-black dark:text-gray-300">
                      Profile Details
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Check your account credentials.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl">
                        <span className="text-xs text-gray-500 block uppercase font-semibold">
                          Name
                        </span>
                        <span className="text-base text-black dark:text-gray-200 font-medium">
                          {user?.name}
                        </span>
                      </div>
                      <div className="p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl">
                        <span className="text-xs text-gray-500 block uppercase font-semibold">
                          Email
                        </span>
                        <span className="text-base text-black dark:text-gray-200 font-medium">
                          {user?.email}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button
                      onClick={logout}
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl shadow-lg shadow-red-600/25 hover:shadow-red-500/35 transition-all cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
        <AiChatbot />
      </div>
    </main>
  );
};

export default App;
