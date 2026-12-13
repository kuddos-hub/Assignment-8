import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { Download, Plus, Trash2, Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";

const STORAGE_KEY = "assignment8_expense_tracker_items_v1";

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Rent & Bills",
  "Shopping",
  "Education",
  "Health",
  "Entertainment",
  "Other",
];

const INCOME_CATEGORIES = ["Salary", "Freelance", "Allowance", "Bonus", "Other"];

const PIE_COLORS = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#d97706",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#4f46e5",
  "#64748b",
];

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const DEFAULT_TRANSACTIONS = [
  {
    id: "1",
    type: "income",
    title: "Monthly Allowance / Stipend",
    amount: 15000,
    category: "Allowance",
    date: `${getCurrentMonth()}-01`,
  },
  {
    id: "2",
    type: "expense",
    title: "Groceries & Fruits",
    amount: 1450,
    category: "Groceries",
    date: `${getCurrentMonth()}-03`,
  },
  {
    id: "3",
    type: "expense",
    title: "Metro / Auto Commute",
    amount: 620,
    category: "Transport",
    date: `${getCurrentMonth()}-05`,
  },
  {
    id: "4",
    type: "expense",
    title: "Snacks & Coffee",
    amount: 480,
    category: "Food & Dining",
    date: getTodayDate(),
  },
];

export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.error("Failed to read localStorage:", err);
    }
    return DEFAULT_TRANSACTIONS;
  });

  // Form states (Controlled Components)
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food & Dining");
  const [date, setDate] = useState(getTodayDate());
  const [errorMsg, setErrorMsg] = useState("");

  // Filter & Search states
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (err) {
      console.error("Failed to save to localStorage:", err);
    }
  }, [transactions]);

  const handleTypeChange = (newType) => {
    setType(newType);
    setCategory(newType === "expense" ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setErrorMsg("Please enter a title/description.");
      return;
    }
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg("Please enter a valid amount greater than 0.");
      return;
    }
    if (!date) {
      setErrorMsg("Please select a valid date.");
      return;
    }

    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      title: trimmedTitle,
      amount: numericAmount,
      category,
      date,
    };

    setTransactions((prev) => [newItem, ...prev]);
    setTitle("");
    setAmount("");
    setErrorMsg("");
  };

  const handleDeleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  // Available months from data + current month
  const availableMonths = useMemo(() => {
    const set = new Set([getCurrentMonth()]);
    transactions.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        set.add(t.date.slice(0, 7));
      }
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  // All categories for filter dropdown
  const filterCategoryOptions = useMemo(() => {
    return Array.from(new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]));
  }, []);

  // Transactions filtered by selected month (used for Monthly Summary & Charts)
  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!selectedMonth || selectedMonth === "ALL") return true;
      return t.date?.startsWith(selectedMonth);
    });
  }, [transactions, selectedMonth]);

  // Monthly Summary calculations
  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;

    monthTransactions.forEach((t) => {
      if (t.type === "income") totalIncome += Number(t.amount) || 0;
      if (t.type === "expense") totalExpense += Number(t.amount) || 0;
    });

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      count: monthTransactions.length,
    };
  }, [monthTransactions]);

  // Filtered list for table (month + type + category + search)
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return monthTransactions.filter((t) => {
      if (typeFilter !== "ALL" && t.type !== typeFilter) return false;
      if (categoryFilter !== "ALL" && t.category !== categoryFilter) return false;
      if (q) {
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchCategory = t.category.toLowerCase().includes(q);
        if (!matchTitle && !matchCategory) return false;
      }
      return true;
    });
  }, [monthTransactions, typeFilter, categoryFilter, searchQuery]);

  // Chart 1: Pie Chart (Expenses by Category)
  const pieData = useMemo(() => {
    const map = {};
    monthTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });

    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [monthTransactions]);

  // Chart 2: Bar Chart (Income vs Expense)
  const barData = useMemo(() => {
    return [
      {
        name: selectedMonth === "ALL" ? "All Time" : selectedMonth,
        Income: summary.totalIncome,
        Expense: summary.totalExpense,
      },
    ];
  }, [selectedMonth, summary.totalIncome, summary.totalExpense]);

  // Chart 3: Line Chart (Per-day Expenses Trend)
  const lineData = useMemo(() => {
    const dayMap = {};
    monthTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        dayMap[t.date] = (dayMap[t.date] || 0) + Number(t.amount);
      });

    return Object.entries(dayMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dateStr, expense]) => ({
        date: dateStr.slice(5), // MM-DD
        expense,
      }));
  }, [monthTransactions]);

  // Export CSV of currently visible filtered transactions
  const handleExportCSV = () => {
    const headers = ["ID", "Date", "Type", "Title", "Category", "Amount (INR)"];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.date,
      t.type.toUpperCase(),
      `"${String(t.title).replace(/"/g, '""')}"`,
      `"${String(t.category).replace(/"/g, '""')}"`,
      t.amount,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `expense-tracker-${selectedMonth || "all"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const activeCategories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Track income, expenses, categories, trends & export reports</p>
        </div>

        <div className="header-actions">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <select
              aria-label="Select Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                fontWeight: 600,
              }}
            >
              <option value="ALL">All Months</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="btn btn-outline" onClick={handleExportCSV}>
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </header>

      {/* Monthly Summary Cards */}
      <section className="summary-grid" aria-label="Monthly Summary">
        <div className="card summary-card">
          <div className="label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <TrendingUp size={15} className="text-income" /> Total Income
          </div>
          <div className="value text-income">{formatINR(summary.totalIncome)}</div>
        </div>

        <div className="card summary-card">
          <div className="label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <TrendingDown size={15} className="text-expense" /> Total Expense
          </div>
          <div className="value text-expense">{formatINR(summary.totalExpense)}</div>
        </div>

        <div className="card summary-card">
          <div className="label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Wallet size={15} /> Net Balance
          </div>
          <div className={`value ${summary.balance >= 0 ? "text-income" : "text-expense"}`}>
            {formatINR(summary.balance)}
          </div>
        </div>

        <div className="card summary-card">
          <div className="label" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <PiggyBank size={15} /> Transactions
          </div>
          <div className="value">{summary.count}</div>
        </div>
      </section>

      {/* Main Workspace: Add Form + Filterable Transaction List */}
      <div className="main-grid">
        {/* Add Transaction Form */}
        <section className="card" aria-label="Add Transaction">
          <h2 className="section-title">Add Entry</h2>

          <form onSubmit={handleAddTransaction}>
            <div className="form-group">
              <label>Type</label>
              <div className="type-toggle">
                <button
                  type="button"
                  className={`type-btn ${type === "expense" ? "active-expense" : ""}`}
                  onClick={() => handleTypeChange("expense")}
                >
                  Expense
                </button>
                <button
                  type="button"
                  className={`type-btn ${type === "income" ? "active-income" : ""}`}
                  onClick={() => handleTypeChange("income")}
                >
                  Income
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="tx-title">Title</label>
              <input
                id="tx-title"
                type="text"
                placeholder={type === "expense" ? "e.g., Lunch, Auto fare" : "e.g., Salary, Freelance"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                type="number"
                min="1"
                step="any"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {activeCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {errorMsg && <p className="error-text">{errorMsg}</p>}

            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 8 }}>
              <Plus size={17} />
              Add {type === "expense" ? "Expense" : "Income"}
            </button>
          </form>
        </section>

        {/* Search, Filter & Transactions Table */}
        <section className="card" aria-label="Transactions List">
          <div className="section-title">
            <span>Transactions ({filteredTransactions.length})</span>
          </div>

          <div className="toolbar">
            <input
              type="text"
              placeholder="Search title or category..."
              aria-label="Search transactions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <select
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="expense">Expense Only</option>
              <option value="income">Income Only</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {filterCategoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="empty-state">No matching transactions found for this filter.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((t) => (
                    <tr key={t.id}>
                      <td>{t.date}</td>
                      <td>{t.title}</td>
                      <td>
                        <span className="badge">{t.category}</span>
                      </td>
                      <td>
                        <span className={`badge ${t.type}`}>{t.type}</span>
                      </td>
                      <td className={t.type === "income" ? "text-income" : "text-expense"} style={{ fontWeight: 600 }}>
                        {t.type === "income" ? "+" : "-"}
                        {formatINR(Number(t.amount))}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          title="Delete transaction"
                          aria-label={`Delete ${t.title}`}
                          onClick={() => handleDeleteTransaction(t.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Charts Section */}
      <section className="charts-grid" aria-label="Expense Analytics Charts">
        {/* 1. Pie Chart: Expenses by Category */}
        <div className="card">
          <h3 className="section-title">Expenses by Category (Pie Chart)</h3>
          <div className="chart-box">
            {pieData.length === 0 ? (
              <div className="empty-state">No expense data to display Pie Chart.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatINR(Number(val))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* 2. Bar Chart: Income vs Expense */}
        <div className="card">
          <h3 className="section-title">Income vs Expense (Bar Chart)</h3>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(val) => formatINR(Number(val))} />
                <Legend />
                <Bar dataKey="Income" fill="#16a34a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expense" fill="#dc2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Line Chart: Per Day Expenses Trend */}
        <div className="card">
          <h3 className="section-title">Per Day Expenses Trend (Line Chart)</h3>
          <div className="chart-box">
            {lineData.length === 0 ? (
              <div className="empty-state">No daily expenses to plot trend.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(val) => formatINR(Number(val))} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    name="Daily Expense"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}