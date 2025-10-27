import React from "react";

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString();
}

export default function ExpenseList({ expenses, onDelete }) {
  if (!expenses.length) return <div className="text-muted text-center mt-3">No expenses for this month.</div>;

  return (
    <div className="mt-4">
      <h4 className="mb-3 fw-bold">Expenses</h4>
      <div className="list-group">
        {expenses.map((e) => (
          <div key={e.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong className="text-dark">{e.title}</strong>
              <div className="text-muted small">
                {e.category} • {formatDate(e.date)}
              </div>
            </div>
            <div className="d-flex align-items-center">
              <span className="fw-bold text-primary me-3">₹{Number(e.amount).toFixed(2)}</span>
              <button className="btn btn-danger btn-sm" onClick={() => onDelete && onDelete(e.id)}>
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
