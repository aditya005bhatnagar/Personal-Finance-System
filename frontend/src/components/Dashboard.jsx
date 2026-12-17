
import { useEffect, useState } from "react";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#64748b"];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value ?? 0);

function SummaryCard({ title, amount, change, icon: Icon, color }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-slate-400 text-sm">{title}</p>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-4">
        {formatCurrency(amount)}
      </h2>

      <p className="text-slate-400 text-sm mt-2">{change}</p>
    </div>
  );
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(true);
  const [predictionError, setPredictionError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch("/api/dashboard/1");

        if (!response.ok) {
          throw new Error("Unable to fetch dashboard data");
        }

        const data = await response.json();
        setDashboard(data);
      } catch (err) {
        setDashboardError(err.message);
      } finally {
        setDashboardLoading(false);
      }
    };

    const fetchPrediction = async () => {
      try {
        const response = await fetch("/api/predictions/next-month");

        if (!response.ok) {
          throw new Error("Unable to fetch expense prediction");
        }

        const data = await response.json();
        setPrediction(data);
      } catch (err) {
        setPredictionError(err.message);
      } finally {
        setPredictionLoading(false);
      }
    };

    fetchDashboard();
    fetchPrediction();
  }, []);

  const monthlyData = (dashboard?.monthly_data ?? []).map((item) => ({
    ...item,
    month: new Date(item.year, item.month - 1).toLocaleString("en-IN", {
      month: "short",
    }),
  }));

  const categoryData = dashboard?.category_data ?? [];

  const totalCategoryExpenses = categoryData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <main className="flex-1 p-8 text-white overflow-y-auto">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <p className="text-slate-400 mt-2">
        Welcome to your Personal Finance Dashboard
      </p>

      {dashboardLoading ? (
        <p className="text-slate-400 mt-8">Loading dashboard...</p>
      ) : dashboardError ? (
        <p className="text-red-400 mt-8">{dashboardError}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">
            <SummaryCard
              title="Total Balance"
              amount={dashboard.balance}
              change="Income minus expenses"
              icon={Wallet}
              color="bg-blue-500/10 text-blue-400"
            />

            <SummaryCard
              title="Total Income"
              amount={dashboard.total_income}
              change="All recorded income"
              icon={TrendingUp}
              color="bg-emerald-500/10 text-emerald-400"
            />

            <SummaryCard
              title="Total Expenses"
              amount={dashboard.total_expenses}
              change="All recorded expenses"
              icon={TrendingDown}
              color="bg-red-500/10 text-red-400"
            />

            <SummaryCard
              title="Total Savings"
              amount={dashboard.savings}
              change="Current calculated savings"
              icon={PiggyBank}
              color="bg-purple-500/10 text-purple-400"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
            <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-6">
                Income vs Expenses
              </h2>

              {monthlyData.length === 0 ? (
                <p className="text-slate-400">No monthly data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip formatter={(value) => formatCurrency(value)} />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      stroke="#ef4444"
                      fill="#ef4444"
                      fillOpacity={0.2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-6">
                Expense Categories
              </h2>

              {categoryData.length === 0 ? (
                <p className="text-slate-400">No category data available.</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) => formatCurrency(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-2">
                    {categoryData.map((item, index) => {
                      const percentage =
                        totalCategoryExpenses > 0
                          ? (item.value / totalCategoryExpenses) * 100
                          : 0;

                      return (
                        <div
                          key={item.name}
                          className="flex justify-between text-sm"
                        >
                          <span className="text-slate-400">
                            <span
                              className="inline-block w-2 h-2 rounded-full mr-2"
                              style={{
                                backgroundColor:
                                  COLORS[index % COLORS.length],
                              }}
                            />
                            {item.name}
                          </span>

                          <span>{percentage.toFixed(1)}%</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <TrendingUp size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold">
              AI Expense Prediction
            </h2>

            <p className="text-sm text-slate-400">
              {prediction?.model || "Gradient Boosting Model"}
            </p>
          </div>
        </div>

        {predictionLoading ? (
          <p className="text-slate-400 mt-4">
            Loading prediction...
          </p>
        ) : predictionError ? (
          <p className="text-red-400 mt-4">{predictionError}</p>
        ) : (
          <h2 className="text-3xl font-bold text-emerald-400 mt-4">
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: prediction.currency,
              maximumFractionDigits: 2,
            }).format(prediction.predicted_expense)}
          </h2>
        )}

        <p className="text-xs text-slate-500 mt-2">
          Experimental estimate based on historical monthly expenses.
        </p>
      </div>
    </main>
  );
}

export default Dashboard;
