"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";

interface FinancialRecord {
  id: string;
  amount: string;
  type: "revenue" | "cost";
  description: string | null;
  paid: boolean;
  createdAt: string;
  projectId: string;
  projectTitle: string | null;
}

interface Totals {
  totalRevenue: number;
  paidRevenue: number;
  totalCost: number;
  paidCost: number;
  balance: number;
  paidBalance: number;
}

interface ProjectSimple {
  id: string;
  title: string;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function FinancialPage() {
  const { token, user, isLoading } = useAuth();
  const router = useRouter();
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [projects, setProjects] = useState<ProjectSimple[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [newCharge, setNewCharge] = useState({
    projectId: "",
    amount: "",
    description: ""
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user || !["owner", "financeiro"].includes(user.role)) {
      router.push("/dashboard");
      return;
    }
    if (token) {
      fetchData();
    }
  }, [token, user, isLoading]);

  async function fetchData() {
    try {
      const [finRes, projRes] = await Promise.all([
        fetch("/api/financial", { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/projects", { headers: { Authorization: `Bearer ${token}` } }) // Assuming this exists or returns list
      ]);

      if (!finRes.ok) throw new Error("Erro financas");
      const finData = await finRes.json();
      setRecords(finData.records || []);
      setTotals(finData.totals || null);

      if (projRes.ok) {
        const projData = await projRes.json();
        // Adjust if /api/projects structure logic differs. Usually returns { projects: [...] }
        setProjects(projData.projects || []);
      }
    } catch (err) {
      console.error(err);
      setError("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCharge(e: React.FormEvent) {
    e.preventDefault();
    if (!newCharge.projectId) return alert("Selecione um projeto");

    setCreating(true);
    try {
      const res = await fetch("/api/financial/charge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId: newCharge.projectId,
          amount: parseFloat(newCharge.amount),
          description: newCharge.description
        })
      });

      if (!res.ok) throw new Error("Erro ao criar cobrança");

      const data = await res.json();
      alert(`Cobrança criada! Link: ${data.url}`);
      setShowModal(false);
      setNewCharge({ projectId: "", amount: "", description: "" });
      fetchData(); // Refresh list
    } catch (err) {
      console.error(err);
      alert("Falha ao criar cobrança");
    } finally {
      setCreating(false);
    }
  }

  if (isLoading || loading) {
    return (
      <Layout>
        <p className="text-sm text-zinc-500">Carregando...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Resumo de todos os projetos
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Nova Cobrança
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Cards de resumo */}
      {totals && (
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-green-200 bg-green-50 p-5 dark:bg-green-900/20 dark:border-green-900">
            <p className="text-sm text-green-700 dark:text-green-400">Receita Total</p>
            <p className="text-2xl font-semibold text-green-800 dark:text-green-300">
              {formatCurrency(totals.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-green-600 dark:text-green-500">
              Recebido: {formatCurrency(totals.paidRevenue)}
            </p>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:bg-red-900/20 dark:border-red-900">
            <p className="text-sm text-red-700 dark:text-red-400">Custo Total</p>
            <p className="text-2xl font-semibold text-red-800 dark:text-red-300">
              {formatCurrency(totals.totalCost)}
            </p>
            <p className="mt-1 text-xs text-red-600 dark:text-red-500">
              Pago: {formatCurrency(totals.paidCost)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:bg-zinc-900 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Lucro Bruto</p>
            <p
              className={`text-2xl font-semibold ${totals.balance >= 0 ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                }`}
            >
              {formatCurrency(totals.balance)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:bg-zinc-900 dark:border-zinc-800">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Saldo Real</p>
            <p
              className={`text-2xl font-semibold ${totals.paidBalance >= 0 ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                }`}
            >
              {formatCurrency(totals.paidBalance)}
            </p>
          </div>
        </div>
      )}

      {/* Lista de transações */}
      <div className="rounded-xl border border-zinc-200 bg-white dark:bg-zinc-900 dark:border-zinc-800">
        <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
            Últimas Transações
          </h2>
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {records.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
              Nenhum registro financeiro ainda
            </p>
          ) : (
            records.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-medium ${r.type === "revenue"
                        ? "text-green-700 dark:text-green-400"
                        : "text-red-700 dark:text-red-400"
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
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">{r.description}</p>
                  )}
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">
                    {new Date(r.createdAt).toLocaleDateString("pt-BR")} •{" "}
                    <a
                      href={`/projects/${r.projectId}`}
                      className="text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    >
                      {r.projectTitle || "Projeto"}
                    </a>
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900 dark:border dark:border-zinc-800">
            <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">Nova Cobrança</h2>
            <form onSubmit={handleCreateCharge} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Projeto</label>
                <select
                  className="w-full border border-zinc-200 rounded p-2 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  value={newCharge.projectId}
                  onChange={(e) => setNewCharge({ ...newCharge, projectId: e.target.value })}
                  required
                >
                  <option value="">Selecione...</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Valor (R$)</label>
                <input
                  type="number" step="0.01"
                  className="w-full border border-zinc-200 rounded p-2 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  value={newCharge.amount}
                  onChange={(e) => setNewCharge({ ...newCharge, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Descrição</label>
                <input
                  type="text"
                  className="w-full border border-zinc-200 rounded p-2 text-sm dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                  value={newCharge.description}
                  onChange={(e) => setNewCharge({ ...newCharge, description: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-zinc-200 rounded text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-zinc-900 text-white rounded hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {creating ? "Criando..." : "Criar Cobrança"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
