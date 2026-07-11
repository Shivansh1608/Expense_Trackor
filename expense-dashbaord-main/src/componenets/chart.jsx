import React from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Title from "./title";
import useStore from "../store";

const Chart = () => {
  const chartData = useStore((state) => state.stats.chartData);

  return (
    <div className="w-full md:w-2/3 bg-gray-50/50 dark:bg-slate-800/20 border border-gray-150 dark:border-slate-800/40 rounded-2xl p-6 shadow-sm">
      <Title title="Transaction Activity" />

      <ResponsiveContainer width={"100%"} height={400} className="mt-5">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:hidden" />
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" />
          <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} tickLine={false} />
          <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
          <Tooltip 
            contentStyle={{
              backgroundColor: "rgba(30, 41, 59, 0.9)",
              border: "none",
              borderRadius: "8px",
              color: "#fff"
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="income"
            name="Income"
            stroke="#10b981"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="expense"
            name="Expense"
            stroke="#f43f5e"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Chart;
