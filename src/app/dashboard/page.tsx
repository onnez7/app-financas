"use client";

import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";

interface Project {
  id: string;
  title: string;
  type: string;
  status: string;
  deadline: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const { token, isLoading } = useAuth();
  const [stats, setStats] = useState({
    active: 0,
    deadlines: 0,
    notifications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token || isLoading) return;

    async function fetchStats() {
      try {
        const response = await fetch("/api/projects", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Erro ao buscar projetos");
        }

        const data = await response.json();
        const projects: Project[] = data.projects || [];

        const active = projects.filter(
          (p) => p.status !== "completed" && p.status !== "cancelled",
        ).length;

        const now = new Date();
        const deadlines = projects.filter((p) => {
          if (!p.deadline) return false;
          const deadline = new Date(p.deadline);
          const daysUntilDeadline =
            (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
          return daysUntilDeadline <= 7 && daysUntilDeadline > 0;
        }).length;

        setStats({ active, deadlines, notifications: 0 });
      } catch (error) {
        console.error("Erro ao buscar estatísticas:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [token, isLoading]);

  if (isLoading || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-zinc-500">Carregando...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          <p className="text-xs font-medium text-zinc-500 mb-1 dark:text-zinc-400">
            Projetos ativos
          </p>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">{stats.active}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          <p className="text-xs font-medium text-zinc-500 mb-1 dark:text-zinc-400">
            Próximos prazos
          </p>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {stats.deadlines}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          <p className="text-xs font-medium text-zinc-500 mb-1 dark:text-zinc-400">
            Notificações
          </p>
          <p className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {stats.notifications}
          </p>
        </div>
      </div>
    </Layout>
  );
}
