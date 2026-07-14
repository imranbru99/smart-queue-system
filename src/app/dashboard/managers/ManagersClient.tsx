"use client";

import { FormEvent, useEffect, useState } from "react";

type Manager = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
};

const empty = { name: "", email: "", password: "" };

export default function ManagersClient() {
  const [users, setUsers] = useState<Manager[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/users");
    const data = await res.json();
    if (res.ok) setUsers(data.users ?? []);
    else setMessage(data.error || "Forbidden");
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    if (editingId) {
      const res = await fetch(`/api/users/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          ...(form.password ? { password: form.password } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Failed");
        return;
      }
      setMessage("Manager updated");
    } else {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Failed");
        return;
      }
      setMessage("Manager created");
    }

    setForm(empty);
    setEditingId(null);
    load();
  }

  function startEdit(user: Manager) {
    setEditingId(user.id);
    setForm({ name: user.name, email: user.email, password: "" });
  }

  async function remove(id: string) {
    if (!confirm("Deactivate this manager?")) return;
    await fetch(`/api/users/${id}`, { method: "DELETE" });
    setMessage("Manager deactivated");
    load();
  }

  async function toggle(user: Manager) {
    await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Managers</h1>
        <p className="mt-1 text-[var(--muted)]">
          Admin can add, edit, and remove support managers.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-teal-900">
          {message}
        </div>
      )}

      <form onSubmit={onSubmit} className="surface grid gap-4 p-6 md:grid-cols-3">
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
          <label className="text-sm font-semibold">Email</label>
          <input
            className="field mt-1"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-semibold">
            Password {editingId ? "(optional)" : ""}
          </label>
          <input
            className="field mt-1"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={!editingId}
            minLength={6}
          />
        </div>
        <div className="md:col-span-3 flex gap-3">
          <button className="btn btn-primary" type="submit">
            {editingId ? "Update manager" : "Add manager"}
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

      <div className="surface overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--line)] bg-slate-50 text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-[var(--line)] last:border-0">
                <td className="px-4 py-3 font-semibold">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`badge ${
                      user.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="btn btn-secondary py-1.5 text-xs"
                      onClick={() => startEdit(user)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-secondary py-1.5 text-xs"
                      onClick={() => toggle(user)}
                    >
                      {user.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      className="btn btn-danger py-1.5 text-xs"
                      onClick={() => remove(user.id)}
                    >
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
