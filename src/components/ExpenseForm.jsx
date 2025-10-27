import React, { useState } from "react";

const defaultState = {
  title: "",
  amount: "",
  category: "Other",
  date: new Date().toISOString().slice(0, 10),
  note: "",
};

export default function ExpenseForm({ addExpense }) {
  const [form, setForm] = useState(defaultState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.amount) return alert("Add title and amount");
    addExpense(form);
    setForm(defaultState);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3 className="mb-3 fw-bold">Add Expense</h3>
      <div className="mb-3">
        <input
          name="title"
          type="text"
          className="form-control"
          placeholder="Expense title"
          value={form.title}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <input
          name="amount"
          type="number"
          className="form-control"
          placeholder="Amount"
          value={form.amount}
          onChange={handleChange}
          required
        />
      </div>
      <div className="mb-3">
        <input
          name="date"
          type="date"
          className="form-control"
          value={form.date}
          onChange={handleChange}
        />
      </div>
      <div className="mb-3">
        <select
          name="category"
          className="form-select"
          value={form.category}
          onChange={handleChange}
        >
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Bills">Bills</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="mb-3">
        <input
          name="note"
          type="text"
          className="form-control"
          placeholder="Note (optional)"
          value={form.note}
          onChange={handleChange}
        />
      </div>
      <button type="submit" className="btn btn-primary w-100">Add Expense</button>
    </form>
  );
}
