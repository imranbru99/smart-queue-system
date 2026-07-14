"use client";

import { FormEvent, useEffect, useState } from "react";

type Category = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  color: string;
  sortOrder: number;
  isActive: boolean;
};

const empty = {
  name: "",
  code: "",
  description: "",
  color: "#0f766e",
  sortOrder: 0,
};

export default function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data.categories ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");
    const payload = {
      name: form.name,
      code: form.code,
      description: form.description,
      color: form.color,
      sortOrder: Number(form.sortOrder),
    };

    const res = await fetch(
      editingId ? `/api/categories/${editingId}` : "/api/categories",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Failed");
      return;
    }
    setForm(empty);
    setEditingId(null);
    setMessage(editingId ? "Category updated" : "Category created");
    load();
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      code: cat.code,
      description: cat.description ?? "",
      color: cat.color,
      sortOrder: cat.sortOrder,
    });
  }

  async function remove(id: string) {
    if (!confirm("Remove or deactivate this category?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    setMessage(data.message || "Category removed");
    load();
  }

  async function toggleActive(cat: Category) {
    await fetch(`/api/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <p className="mt-1 text-[var(--muted)]">
          Issue types customers choose when taking a ticket.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-teal-900">
          {message}
        </div>
      )}

      <form onSubmit={onSubmit} className="surface grid gap-4 p-6 md:grid-cols-2">
        <div>
          <label className="text-sm font-semibold">Name</label>
          <input
            className="field mt-1"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-semibold">Code (prefix)</label>
          <input
            className="field mt-1"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="B"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="text-sm font-semibold">Description</label>
          <input
            className="field mt-1"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-semibold">Color</label>
          <input
            className="field mt-1"
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-semibold">Sort order</label>
          <input
            className="field mt-1"
            type="number"
            value={form.sortOrder}
            onChange={(e) =>
              setForm({ ...form, sortOrder: Number(e.target.value) })
            }
          />
        </div>
        <div className="md:col-span-2 flex gap-3">
          <button className="btn btn-primary" type="submit">
            {editingId ? "Update category" : "Add category"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
            >
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="surface flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded-md px-2 py-0.5 font-mono text-xs font-bold text-white"
                  style={{ background: cat.color }}
                >
                  {cat.code}
                </span>
                <span className="font-bold">{cat.name}</span>
                {!cat.isActive && (
                  <span className="badge bg-slate-200 text-slate-600">Inactive</span>
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {cat.description || "No description"}
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-secondary py-2 text-sm" onClick={() => startEdit(cat)}>
                Edit
              </button>
              <button
                className="btn btn-secondary py-2 text-sm"
                onClick={() => toggleActive(cat)}
              >
                {cat.isActive ? "Deactivate" : "Activate"}
              </button>
              <button className="btn btn-danger py-2 text-sm" onClick={() => remove(cat.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
