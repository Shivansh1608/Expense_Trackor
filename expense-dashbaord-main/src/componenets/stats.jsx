import React from "react";
import { BsCashCoin, BsCurrencyDollar } from "react-icons/bs";
import { IoMdArrowDown, IoMdArrowUp } from "react-icons/io";
import { SiCashapp } from "react-icons/si";
import useStore from "../store";

const ICON_STYLES = [
  "bg-blue-300 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200",
  "bg-emerald-300 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200",
  "bg-rose-300 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200",
];

const formatCurrency = (val) => {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val || 0);
};

const Stats = () => {
  const stats = useStore((state) => state.stats);
  const { summary } = stats;

  const cards = [
    {
      label: "Your Total Balance",
      amount: formatCurrency(summary.totalBalance),
      increase: summary.balanceGrowth,
      icon: <BsCurrencyDollar size={26} />,
    },
    {
      label: "Total Income",
      amount: formatCurrency(summary.totalIncome),
      increase: summary.incomeGrowth,
      icon: <BsCashCoin size={26} />,
    },
    {
      label: "Total Expense",
      amount: formatCurrency(summary.totalExpense),
      increase: summary.expenseGrowth,
      icon: <SiCashapp size={26} />,
    },
  ];

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-8 2xl:gap-30 mb-20">
      {cards.map((item, index) => (
        <div
          key={index + item.label}
          className="w-full 2xl:min-w-96 flex items-center justify-between gap-5 px-4 md:px-8 py-12 rounded-2xl bg-gray-50 dark:bg-slate-800/40 border border-gray-150 dark:border-slate-800/80 shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 flex items-center justify-center rounded-full shadow-sm ${ICON_STYLES[index]}`}
            >
              {item.icon}
            </div>

            <div className="space-y-2">
              <span className="text-gray-600 dark:text-gray-400 text-sm md:text-base font-medium">
                {item.label}
              </span>
              <p className="text-2xl 2xl:text-3xl font-bold text-black dark:text-white">
                ${item.amount}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p
              className={`flex gap-1 items-center justify-end text-base font-semibold ${
                item.increase > 0 ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {item.increase > 0 ? <IoMdArrowUp /> : <IoMdArrowDown />}
              {Math.abs(item.increase)} %
            </p>
            <span className="text-xs text-gray-500 dark:text-gray-500 block mt-1">
              Compare to last month
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Stats;
