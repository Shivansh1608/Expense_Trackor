import React, { useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import Title from "./title";
import useStore from "../store";

const SUMMARY_COLORS = ["#10b981", "#f43f5e"];
const CATEGORY_COLORS = [
  "#6d28d9", // Purple
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#ec4899", // Pink
  "#14b8a6", // Teal
  "#8b5cf6", // Violet
  "#6366f1", // Indigo
  "#6b7280"  // Gray (Other)
];

const DoughnutChart = () => {
  const doughnutData = useStore((state) => state.stats.doughnutData);
  const expenseByCategory = useStore((state) => state.stats.expenseByCategory || []);
  
  const [activeTab, setActiveTab] = useState("summary"); // "summary" or "categories"

  // Summary logic
  const hasSummaryData = doughnutData && doughnutData.some((item) => item.value > 0);
  const fallbackSummary = [
    { name: "Income", value: 1 },
    { name: "Expense", value: 0 }
  ];
  const summaryData = hasSummaryData ? doughnutData : fallbackSummary;

  // Category logic
  const hasCategoryData = expenseByCategory && expenseByCategory.length > 0;
  const fallbackCategories = [
    { name: "No expenses logged", value: 1 }
  ];
  const categoryData = hasCategoryData ? expenseByCategory : fallbackCategories;

  // Selected Data
  const activeData = activeTab === "summary" ? summaryData : categoryData;
  const colors = activeTab === "summary" ? SUMMARY_COLORS : CATEGORY_COLORS;
  const isDemoMode = activeTab === "summary" ? !hasSummaryData : !hasCategoryData;

  return (
    <div className="w-full md:w-1/3 flex flex-col items-center bg-gray-50/50 dark:bg-slate-800/20 border border-gray-150 dark:border-slate-800/40 rounded-2xl p-6 shadow-sm">
      <div className="w-full flex items-center justify-between border-b border-gray-200/50 dark:border-gray-800 pb-3 mb-4">
        <Title title={activeTab === "summary" ? "Summary" : "Expenses by Category"} />
        <div className="flex bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setActiveTab("summary")}
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
              activeTab === "summary"
                ? "bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm"
                : "text-gray-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Net
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
              activeTab === "categories"
                ? "bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm"
                : "text-gray-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Categories
          </button>
        </div>
      </div>

      <ResponsiveContainer width={"100%"} height={360}>
        <PieChart>
          <Tooltip 
            contentStyle={{
              backgroundColor: "rgba(30, 41, 59, 0.9)",
              border: "none",
              borderRadius: "8px",
              color: "#fff"
            }}
            formatter={(value) => [`$${value}`, "Total"]}
          />
          <Legend verticalAlign="bottom" height={48} wrapperStyle={{ fontSize: "12px" }} />
          <Pie
            data={activeData}
            innerRadius={80}
            outerRadius={115}
            fill="#8884d8"
            paddingAngle={3}
            dataKey={"value"}
          >
            {activeData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={isDemoMode ? "#cbd5e1" : colors[index % colors.length]}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DoughnutChart;
