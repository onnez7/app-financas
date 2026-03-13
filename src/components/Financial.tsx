"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface FinancialRecord {
  id: string;
  amount: string;
  type: "revenue" | "cost";
  description: string | null;
  paid: boolean;
  createdAt: string;
}

interface Totals {
  totalRevenue: number;
  paidRevenue: number;
  totalCost: number;
  paidCost: number;
  balance: number;
  paidBalance: number;
}

interface FinancialProps {
  projectId: string;
}

const canManageFinancial = (role: string) =>
  ["owner", "financeiro"].includes(role);

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function Financial({ projectId }: FinancialProps) {
  const { token, user } = useAuth();
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    type: "revenue" as "revenue" | "cost",
    description: "",
    paid: false,
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const canManage = user && canManageFinancial(user.role);

  async function fetchRecords() {
    if (!token) return;
    try {
      const response = await fetch(`/api/projects/${projectId}/financial`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setRecords(data.records || []);
      setTotals(data.totals || null);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRecords();
  }, [token, projectId]);

  function resetForm() {
    setFormData({ amount: "", type: "revenue", description: "", paid: false });
    setEditingId(null);
    setShowForm(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || submitting) return;
    setSubmitting(true);

    try {
      const url = editingId
        ? `/api/projects/${projectId}/financial/${editingId}`
        : `/api/projects/${projectId}/financial`;
      const method = editingId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Erro");
      }

      resetForm();
      fetchRecords();
    } catch (err: any) {
      alert(err.message || "Erro ao salvar");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!token || !confirm("Excluir este registro?")) return;
    try {
      const response = await fetch(
        `/api/projects/${projectId}/financial/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!response.ok) throw new Error();
      fetchRecords();
    } catch {
      alert("Erro ao excluir");
    }
  }

  async function togglePaid(record: FinancialRecord) {
    if (!token) return;
    try {
      const response = await fetch(
        `/api/projects/${projectId}/financial/${record.id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ paid: !record.paid }),
        },
      );
      if (!response.ok) throw new Error();
      fetchRecords();
    } catch {
      alert("Erro ao atualizar");
    }
  }

  function startEdit(record: FinancialRecord) {
    setFormData({
      amount: record.amount,
      type: record.type,
      description: record.description || "",
      paid: record.paid,
    });
    setEditingId(record.id);
    setShowForm(true);
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Carregando...</p>;
  }

  return (
    <div className="space-y-4">
      {/* Resumo */}
      {totals && (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/20">
            <p className="text-xs text-green-700 dark:text-green-400">Receita Total</p>
            <p className="font-semibold text-green-800 dark:text-green-300">
              {formatCurrency(totals.totalRevenue)}
            </p>
            <p className="text-xs text-green-600 dark:text-green-500">
              Recebido: {formatCurrency(totals.paidRevenue)}
            </p>
          </div>
          <div className="rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
            <p className="text-xs text-red-700 dark:text-red-400">Custo Total</p>
            <p className="font-semibold text-red-800 dark:text-red-300">
              {formatCurrency(totals.totalCost)}
            </p>
            <p className="text-xs text-red-600 dark:text-red-500">
              Pago: {formatCurrency(totals.paidCost)}
            </p>
          </div>
          <div className="col-span-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Saldo</p>
            <p
              className={`font-semibold ${totals.balance >= 0 ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                }`}
            >
              {formatCurrency(totals.balance)}
            </p>
          </div>
        </div>
      )}

      {/* Botão adicionar */}
      {canManage && !showForm && (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="w-full rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          + Adicionar registro
        </button>
      )}

      {/* Formulário */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Valor</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, amount: e.target.value }))
                }
                required
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 text-sm dark:bg-zinc-900 dark:border-zinc-700 dark:text-white"
                placeholder="0,00"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Tipo</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    type: e.target.value as "revenue" | "cost",
                  }))
                }
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 text-sm dark:bg-zinc-900 dark:border-zinc-700 dark:text-white"
              >
                <option value="revenue">Receita</option>
                <option value="cost">Custo</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Descrição
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              className="mt-1 w-full rounded border border-zinc-300 px-3 py-1.5 text-sm dark:bg-zinc-900 dark:border-zinc-700 dark:text-white"
              placeholder="Ex: Parcela 1, Hospedagem..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={formData.paid}
              onChange={(e) =>
                setFormData((p) => ({ ...p, paid: e.target.checked }))
              }
            />
            <span className="text-zinc-700 dark:text-zinc-300">Pago/Recebido</span>
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {submitting ? "Salvando..." : editingId ? "Atualizar" : "Adicionar"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de registros */}
      {records.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Nenhum registro financeiro.</p>
      ) : (
        <ul className="space-y-2">
          {records.map((r) => (
            <li
              key={r.id}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${r.type === "revenue"
                ? "border-green-200 bg-green-50"
                : "border-red-200 bg-red-50"
                }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-medium ${r.type === "revenue" ? "text-green-800 dark:text-green-300" : "text-red-800 dark:text-red-300"
                      }`}
                  >
                    {r.type === "revenue" ? "+" : "-"}{" "}
                    {formatCurrency(parseFloat(r.amount))}
                  </span>
                  {r.paid && (
                    <span className="rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {r.type === "revenue" ? "Recebido" : "Pago"}
                    </span>
                  )}
                </div>
                {r.description && (
                  <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                    {r.description}
                  </p>
                )}
              </div>
              {canManage && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => togglePaid(r)}
                    className="rounded p-1 text-zinc-500 hover:bg-white dark:text-zinc-400 dark:hover:bg-zinc-800"
                    title={r.paid ? "Marcar como pendente" : "Marcar como pago"}
                  >
                    {r.paid ? "↩️" : "✅"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(r)}
                    className="rounded p-1 text-zinc-500 hover:bg-white dark:text-zinc-400 dark:hover:bg-zinc-800"
                    title="Editar"
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="rounded p-1 text-zinc-500 hover:bg-red-100 dark:text-zinc-400 dark:hover:bg-red-900/30"
                    title="Excluir"
                  >
                    🗑️
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
