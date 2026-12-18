
import { useEffect, useState } from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  X,
  Trash2
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    user_id: 1,
    category_id: "",
    amount: "",
    transaction_type: "expense",
    description: "",
    transaction_date: new Date().toISOString().split("T")[0],
  });

  // Fetch all transactions
  const fetchTransactions = async () => {
    try {
      const response = await fetch("/api/transactions/1");

      if (!response.ok) {
        throw new Error("Unable to fetch transactions");
      }

      const data = await response.json();
      setTransactions(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/transactions/categories/all");

      if (!response.ok) {
        throw new Error("Unable to fetch categories");
      }

      const data = await response.json();
      setCategories(data);

    } catch (err) {
      setError(err.message);
    }
  };

  // Load data when component mounts
  useEffect(() => {
    fetchTransactions();
    fetchCategories();
  }, []);

  // Filter categories based on transaction type
  const filteredCategories = categories.filter(
    (category) =>
      category.category_type === formData.transaction_type
  );

  // Handle income/expense selection
  const handleTypeChange = (type) => {
    setFormData({
      ...formData,
      transaction_type: type,
      category_id: "",
    });
  };

  // Add transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/transactions/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          category_id: Number(formData.category_id),
          amount: Number(formData.amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to add transaction");
      }

      setSuccess("Transaction added successfully!");

      setFormData({
        user_id: 1,
        category_id: "",
        amount: "",
        transaction_type: "expense",
        description: "",
        transaction_date: new Date().toISOString().split("T")[0],
      });

      setShowForm(false);

      await fetchTransactions();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete transaction
  const handleDelete = async (transactionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeletingId(transactionId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/transactions/${transactionId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete transaction");
      }

      setSuccess("Transaction deleted successfully!");

      await fetchTransactions();

    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="flex-1 p-8 text-white overflow-y-auto">

      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>

          <p className="text-slate-400 mt-2">
            Manage your income and expenses
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
            setSuccess("");
            setError("");
          }}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl transition"
        >
          <Plus size={20} />
          Add Transaction
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <p className="mt-5 text-emerald-400">
          {success}
        </p>
      )}

      {/* Error Message */}
      {error && (
        <p className="mt-5 text-red-400">
          {error}
        </p>
      )}

      {/* Add Transaction Form */}
      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-8">

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">
              Add Transaction
            </h2>

            <button onClick={() => setShowForm(false)}>
              <X size={22} className="text-slate-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Transaction Type */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Transaction Type
              </label>

              <div className="flex gap-3">

                <button
                  type="button"
                  onClick={() => handleTypeChange("expense")}
                  className={`flex-1 p-3 rounded-xl ${
                    formData.transaction_type === "expense"
                      ? "bg-red-500 text-white"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  Expense
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange("income")}
                  className={`flex-1 p-3 rounded-xl ${
                    formData.transaction_type === "income"
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  Income
                </button>

              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* Category */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Category
                </label>

                <select
                  required
                  value={formData.category_id}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category_id: e.target.value,
                    })
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                >
                  <option value="">Select Category</option>

                  {filteredCategories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Amount (₹)
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      amount: e.target.value,
                    })
                  }
                  placeholder="Enter amount"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Date
                </label>

                <input
                  type="date"
                  required
                  value={formData.transaction_date}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      transaction_date: e.target.value,
                    })
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Description
                </label>

                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter description"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                />
              </div>

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold"
            >
              {saving ? "Saving..." : "Save Transaction"}
            </button>

          </form>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl mt-8 overflow-hidden">

        <div className="p-6 border-b border-slate-800">
          <h2 className="text-lg font-semibold">
            All Transactions
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            {transactions.length} transactions recorded
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400">
            Loading transactions...
          </p>
        ) : transactions.length === 0 ? (
          <p className="p-6 text-slate-400">
            No transactions found.
          </p>
        ) : (

          <div className="overflow-x-auto">
            <table className="w-full text-left">

              <thead className="bg-slate-800/50 text-slate-400 text-sm">
                <tr>
                  <th className="p-4">Description</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => {
                  const isIncome =
                    transaction.transaction_type.toLowerCase() === "income";

                  return (
                    <tr
                      key={transaction.transaction_id}
                      className="border-t border-slate-800 hover:bg-slate-800/30"
                    >

                      <td className="p-4 font-medium">
                        {transaction.description || "No description"}
                      </td>

                      <td className="p-4 text-slate-400">
                        {transaction.category_name}
                      </td>

                      <td className="p-4 text-slate-400">
                        {transaction.transaction_date}
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs ${
                            isIncome
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {isIncome ? (
                            <ArrowUpRight size={14} />
                          ) : (
                            <ArrowDownRight size={14} />
                          )}

                          {transaction.transaction_type}
                        </span>
                      </td>

                      <td
                        className={`p-4 text-right font-semibold ${
                          isIncome ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </td>

                      {/* Delete Action */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() =>
                            handleDelete(transaction.transaction_id)
                          }
                          disabled={
                            deletingId === transaction.transaction_id
                          }
                          title="Delete transaction"
                          className="text-red-400 hover:text-red-300 disabled:opacity-50 transition"
                        >
                          {deletingId === transaction.transaction_id ? (
                            "Deleting..."
                          ) : (
                            <Trash2 size={18} />
                          )}
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}

      </div>

    </main>
  );
}

export default Transactions;
