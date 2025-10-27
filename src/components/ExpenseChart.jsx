import React, { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";

/* Colors (simple repeating palette) */
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#a28cff", "#ff7ab6", "#8fd3e8"];

export default function ExpenseChart({ expenses = [], allExpenses = [] }) {
  // pie data by category for the currently filtered expenses
  const pieData = useMemo(() => {
    const grouped = {};
    expenses.forEach((e) => {
      const cat = e.category || "Other";
      grouped[cat] = (grouped[cat] || 0) + Number(e.amount);
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  // monthly totals across allExpenses (for a line chart showing months)
  const lineData = useMemo(() => {
    const map = {};
    allExpenses.forEach((e) => {
      const d = new Date(e.date);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      map[monthKey] = (map[monthKey] || 0) + Number(e.amount);
    });
    // convert to sorted array
    return Object.keys(map)
      .sort()
      .map((k) => ({ month: k, total: Math.round(map[k] * 100) / 100 }));
  }, [allExpenses]);

  // daily spending trend for current month
  const dailyTrendData = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const d = new Date(e.date);
      const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      map[dayKey] = (map[dayKey] || 0) + Number(e.amount);
    });
    // convert to sorted array
    return Object.keys(map)
      .sort()
      .map((k) => ({ day: k.split('-')[2], total: Math.round(map[k] * 100) / 100 }));
  }, [expenses]);

  // top 3 largest expenses
  const topExpenses = useMemo(() => {
    return [...expenses]
      .sort((a, b) => Number(b.amount) - Number(a.amount))
      .slice(0, 3);
  }, [expenses]);

  return (
    <div>
      {/* Top 3 Largest Expenses */}
      {topExpenses.length > 0 && (
        <div className="mb-4">
          <h5 className="card-title fw-bold mb-3">Top 3 Largest Expenses</h5>
          <div className="list-group">
            {topExpenses.map((expense, index) => (
              <div key={expense.id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <span className={`badge bg-${index === 0 ? 'danger' : index === 1 ? 'warning' : 'info'} me-2`}>
                    #{index + 1}
                  </span>
                  <strong>{expense.title}</strong>
                  <div className="text-muted small">
                    {expense.category} • {new Date(expense.date).toLocaleDateString()}
                  </div>
                </div>
                <span className="fw-bold text-primary">₹{Number(expense.amount).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4">
        <h5 className="card-title fw-bold">Category Breakdown</h5>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80} label>
                {pieData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mb-4">
        <h5 className="card-title fw-bold">Daily Spending Trend</h5>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={dailyTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Amount']} />
              <Line type="monotone" dataKey="total" stroke="#82ca9d" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h5 className="card-title fw-bold">Monthly Totals</h5>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={lineData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Total']} />
              <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
