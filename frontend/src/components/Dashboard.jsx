
import { useEffect, useState } from "react";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight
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
  Cell
} from "recharts";

const monthlyData = [
  { month: "Jul", income: 32000, expense: 18000 },
  { month: "Aug", income: 35000, expense: 22000 },
  { month: "Sep", income: 33000, expense: 19000 },
  { month: "Oct", income: 38000, expense: 24000 },
  { month: "Nov", income: 36000, expense: 21000 },
  { month: "Dec", income: 40000, expense: 25000 },
];

const categoryData = [
  { name: "Food", value: 30 },
  { name: "Rent", value: 25 },
  { name: "Shopping", value: 20 },
  { name: "Travel", value: 15 },
  { name: "Others", value: 10 },
];

const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#64748b"];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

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

      <p className="text-emerald-400 text-sm mt-2">
        {change}
      </p>
    </div>
  );
}

function Dashboard() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const response = await fetch("/api/predictions/next-month");

        if (!response.ok) {
          throw new Error("Unable to fetch expense prediction");
        }

        const data = await response.json();
        setPrediction(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPrediction();
  }, []);

  return (
    <main className="flex-1 p-8 text-white overflow-y-auto">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="text-slate-400 mt-2">
        Welcome to your Personal Finance Dashboard
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">
        <SummaryCard title="Total Balance" amount={85400} change="Your available balance" icon={Wallet} color="bg-blue-500/10 text-blue-400" />
        <SummaryCard title="Total Income" amount={65000} change="Monthly income" icon={TrendingUp} color="bg-emerald-500/10 text-emerald-400" />
        <SummaryCard title="Total Expenses" amount={32500} change="Monthly expenses" icon={TrendingDown} color="bg-red-500/10 text-red-400" />
        <SummaryCard title="Total Savings" amount={32500} change="Monthly savings" icon={PiggyBank} color="bg-purple-500/10 text-purple-400" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-6">
            Income vs Expenses
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Area type="monotone" dataKey="income" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-6">
            Expense Categories
          </h2>

          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={90}>
                {categoryData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2">
            {categoryData.map((item, index) => (
              <div key={item.name} className="flex justify-between text-sm">
                <span className="text-slate-400">
                  {item.name}
                </span>
                <span>{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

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

        {loading ? (
          <p className="text-slate-400 mt-4">
            Loading prediction...
          </p>
        ) : error ? (
          <p className="text-red-400 mt-4">{error}</p>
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
