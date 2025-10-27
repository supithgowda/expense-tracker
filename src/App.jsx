import React, { useMemo, useState } from "react";
import useLocalStorage from "./hooks/useLocalStorage";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import ExpenseChart from "./components/ExpenseChart";
import { getMonthKey } from "./utils/format";
import { sendExpenseNotification } from "./utils/email";

export default function App() {
  const [expenses, setExpenses] = useLocalStorage("expenses_v1", []);
  const [budget, setBudget] = useLocalStorage("budget_v1", 0);
  const [monthFilter, setMonthFilter] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOption, setSortOption] = useState("date-desc");

  const addExpense = async (expense) => {
    const e = {
      ...expense,
      amount: Number(expense.amount),
      date: new Date(expense.date).toISOString(),
      id: Date.now().toString(),
    };
    setExpenses((prev) => [e, ...prev]);

    // Calculate current month total after adding the new expense
    const currentMonthKey = getMonthKey(new Date(e.date));
    const currentMonthTotal = [...expenses, e]
      .filter((exp) => getMonthKey(new Date(exp.date)) === currentMonthKey)
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    // Send email notification
    const emailResult = await sendExpenseNotification(e, currentMonthTotal);
    alert(emailResult.message);
  };

  const removeExpense = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  const filteredExpenses = useMemo(() => {
    let filtered = expenses.filter((e) => getMonthKey(new Date(e.date)) === monthFilter);

    // Apply category filter
    if (categoryFilter !== "All") {
      filtered = filtered.filter((e) => e.category === categoryFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortOption) {
        case "amount-asc":
          return Number(a.amount) - Number(b.amount);
        case "amount-desc":
          return Number(b.amount) - Number(a.amount);
        case "date-asc":
          return new Date(a.date) - new Date(b.date);
        case "date-desc":
        default:
          return new Date(b.date) - new Date(a.date);
      }
    });

    return filtered;
  }, [expenses, monthFilter, categoryFilter, sortOption]);

  const monthlyTotal = filteredExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const budgetUsage = budget > 0 ? (monthlyTotal / budget) * 100 : 0;
  const isOverBudget = budget > 0 && monthlyTotal > budget;

  // Calculate previous month comparison
  const previousMonthTotal = useMemo(() => {
    const currentDate = new Date(monthFilter + '-01');
    const prevDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
    return expenses
      .filter((e) => getMonthKey(new Date(e.date)) === prevMonthKey)
      .reduce((s, e) => s + Number(e.amount), 0);
  }, [expenses, monthFilter]);

  const monthComparison = useMemo(() => {
    if (previousMonthTotal === 0) return null;
    const difference = monthlyTotal - previousMonthTotal;
    const percentage = (difference / previousMonthTotal) * 100;
    return {
      difference,
      percentage: Math.abs(percentage),
      isIncrease: difference > 0,
      isDecrease: difference < 0
    };
  }, [monthlyTotal, previousMonthTotal]);

  const monthOptions = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(getMonthKey(d));
    }
    expenses.forEach((e) => {
      const mk = getMonthKey(new Date(e.date));
      if (!months.includes(mk)) months.push(mk);
    });
    return months.sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  // Export functions
  const exportToCSV = () => {
    const headers = ['Title', 'Amount', 'Category', 'Date', 'Note'];
    const csvContent = [
      headers.join(','),
      ...expenses.map(e => [
        `"${e.title}"`,
        e.amount,
        `"${e.category || 'Other'}"`,
        `"${new Date(e.date).toLocaleDateString()}"`,
        `"${e.note || ''}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(expenses, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Import function
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let importedExpenses = [];
        if (file.name.endsWith('.json')) {
          importedExpenses = JSON.parse(e.target.result);
        } else if (file.name.endsWith('.csv')) {
          const csvText = e.target.result;
          const lines = csvText.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
          importedExpenses = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.replace(/"/g, '').trim());
            return {
              title: values[0] || '',
              amount: parseFloat(values[1]) || 0,
              category: values[2] || 'Other',
              date: values[3] ? new Date(values[3]).toISOString() : new Date().toISOString(),
              note: values[4] || '',
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
            };
          });
        }

        // Merge with existing expenses, avoiding duplicates by title and date
        const existingKeys = new Set(expenses.map(e => `${e.title}-${e.date}`));
        const newExpenses = importedExpenses.filter(e => !existingKeys.has(`${e.title}-${e.date}`));

        if (newExpenses.length > 0) {
          setExpenses(prev => [...prev, ...newExpenses]);
          alert(`Successfully imported ${newExpenses.length} new expenses.`);
        } else {
          alert('No new expenses to import (all were duplicates).');
        }
      } catch (error) {
        alert('Error importing file. Please check the file format.');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
    // Reset file input
    event.target.value = '';
  };

  return (
    <div className="container-fluid py-4">
      <header className="text-center mb-4 p-4 rounded shadow" style={{ background: 'linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)', color: 'white' }}>
        <h1 className="display-4 fw-bold">💸 Expense Tracker</h1>
        <p className="lead">Track your daily spending & visualize habits</p>
      </header>

      <div className="row g-4">
        {/* Left Panel */}
        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <ExpenseForm addExpense={addExpense} />

              {/* Budget Setting */}
              <div className="bg-light p-3 rounded mt-3">
                <div className="d-flex align-items-center mb-2">
                  <label className="form-label me-2 mb-0 fw-semibold">Monthly Budget:</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    style={{ width: '120px' }}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    placeholder="Set budget"
                  />
                </div>
                {budget > 0 && (
                  <div className="mb-2">
                    <div className="progress" style={{ height: '10px' }}>
                      <div
                        className={`progress-bar ${isOverBudget ? 'bg-danger' : 'bg-success'}`}
                        role="progressbar"
                        style={{ width: `${Math.min(budgetUsage, 100)}%` }}
                        aria-valuenow={budgetUsage}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      ></div>
                    </div>
                    <small className="text-muted">{budgetUsage.toFixed(1)}% of budget used</small>
                  </div>
                )}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-2">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <div className="d-flex align-items-center">
                      <label className="form-label me-2 mb-0 fw-semibold">View month:</label>
                      <select className="form-select form-select-sm" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
                        {monthOptions.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="d-flex align-items-center">
                      <label className="form-label me-2 mb-0 fw-semibold">Category:</label>
                      <select className="form-select form-select-sm" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                        <option value="All">All</option>
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Bills">Bills</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="d-flex align-items-center">
                      <label className="form-label me-2 mb-0 fw-semibold">Sort by:</label>
                      <select className="form-select form-select-sm" value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                        <option value="date-desc">Newest First</option>
                        <option value="date-asc">Oldest First</option>
                        <option value="amount-desc">Highest Amount</option>
                        <option value="amount-asc">Lowest Amount</option>
                      </select>
                    </div>
                  </div>
                  <div className="d-flex flex-column align-items-end">
                    <div className={`fw-bold ${isOverBudget ? 'text-danger' : 'text-primary'}`}>
                      Total: ₹{monthlyTotal.toFixed(2)}
                    </div>
                    {monthComparison && (
                      <div className="small mt-1">
                        <span className={`badge ${monthComparison.isIncrease ? 'bg-danger' : monthComparison.isDecrease ? 'bg-success' : 'bg-secondary'}`}>
                          {monthComparison.isIncrease ? '↑' : monthComparison.isDecrease ? '↓' : '→'} {monthComparison.percentage.toFixed(1)}%
                        </span>
                        <span className="text-muted ms-1">
                          vs last month
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {filteredExpenses.length > 0 ? (
                <ExpenseList expenses={filteredExpenses} onDelete={removeExpense} />
              ) : (
                <p className="text-muted text-center mt-3">No expenses for this month yet. Add one below 👇</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <ExpenseChart expenses={filteredExpenses} allExpenses={expenses} />
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center mt-4">
        <div className="d-flex justify-content-center gap-2 mb-2">
          <button className="btn btn-outline-primary btn-sm" onClick={exportToCSV}>
            📊 Export CSV
          </button>
          <button className="btn btn-outline-secondary btn-sm" onClick={exportToJSON}>
            📄 Export JSON
          </button>
          <label className="btn btn-outline-success btn-sm mb-0">
            📁 Import Data
            <input
              type="file"
              accept=".csv,.json"
              onChange={importData}
              style={{ display: 'none' }}
            />
          </label>
        </div>
        <p className="text-muted small mb-0">Data is saved locally in your browser (localStorage)</p>
      </footer>
    </div>
  );
}
