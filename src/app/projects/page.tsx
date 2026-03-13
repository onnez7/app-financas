"use client";

import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

interface Project {
  id: string;
  title: string;
  type: string;
  status: string;
  deadline: string | null;
  createdAt: string;
  client: {
    id: string;
    name: string;
    email: string;
  };
}

const statusColors: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  waiting_client: "bg-purple-100 text-purple-800",
  revision_requested: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  new: "Novo",
  in_progress: "Em progresso",
  waiting_client: "Aguardando cliente",
  revision_requested: "Revisão solicitada",
  completed: "Concluído",
  cancelled: "Cancelado",
};

export default function ProjectsPage() {
  const { token, isLoading, user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    type: "ecommerce",
    description: "",
    deadline: "",
    clientEmail: "",
    sendBriefing: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || isLoading) return;
    fetchProjects();
  }, [token, isLoading]);

  async function fetchProjects() {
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
      console.log("[ProjectsPage] Projetos recebidos:", data.projects?.length || 0);
      if (data.projects && data.projects.length > 0) {
        console.log("[ProjectsPage] Primeiro projeto ID:", data.projects[0].id);
      }
      setProjects(data.projects || []);
    } catch (error) {
      console.error("Erro ao buscar projetos:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Primeiro, buscar ou criar cliente pelo email
      const clientResponse = await fetch("/api/users/by-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: formData.clientEmail }),
      });

      if (!clientResponse.ok) {
        const errorData = await clientResponse.json().catch(() => ({}));
        console.error("Erro na API de usuários:", errorData);
        throw new Error(errorData.error || "Erro ao buscar/criar cliente");
      }

      const clientData = await clientResponse.json();

      if (!clientData.user || !clientData.user.id) {
        throw new Error("Resposta inválida da API de usuários");
      }

      // Criar projeto
      const projectResponse = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clientId: clientData.user.id,
          type: formData.type,
          title: formData.title,
          description: formData.description || null,
          deadline: formData.deadline && formData.deadline.trim() !== ""
            ? formData.deadline
            : null,
        }),
      });

      if (!projectResponse.ok) {
        const errorData = await projectResponse.json().catch(() => ({}));
        console.error("Erro na API de projetos:", errorData);
        throw new Error(errorData.error || "Erro ao criar projeto");
      }

      const projectDataResponse = await projectResponse.json();

      // Enviar briefing se solicitado
      if (formData.sendBriefing) {
        try {
          await fetch("/api/send-briefing-email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ projectId: projectDataResponse.project.id }),
          });
        } catch (emailErr) {
          console.error("Erro ao enviar briefing:", emailErr);
          // Não trava o processo se o email falhar, mas loga o erro
        }
      }

      setShowModal(false);
      setFormData({
        title: "",
        type: "ecommerce",
        description: "",
        deadline: "",
        clientEmail: "",
        sendBriefing: true,
      });
      fetchProjects();
    } catch (err: any) {
      setError(err.message || "Erro ao criar projeto");
    } finally {
      setSubmitting(false);
    }
  }

  const canCreateProject = user?.role === "owner" || user?.role === "suporte";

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
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {projects.length} projeto{projects.length !== 1 ? "s" : ""} cadastrado
          {projects.length !== 1 ? "s" : ""}
        </p>
        {canCreateProject && (
          <button
            onClick={() => setShowModal(true)}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Novo projeto
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-white/60 p-8 text-center text-sm text-zinc-500 dark:bg-zinc-900/40 dark:border-zinc-800 dark:text-zinc-400">
          Nenhum projeto cadastrado ainda.
          {canCreateProject && " Comece criando o primeiro projeto."}
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="block rounded-xl border border-zinc-200 bg-white p-4 hover:border-zinc-300 transition-colors dark:bg-zinc-900 dark:border-zinc-800 dark:hover:border-zinc-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-zinc-900 mb-1 dark:text-white">
                    {project.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="capitalize">{project.type}</span>
                    <span>•</span>
                    <span>{project.client.name}</span>
                    {project.deadline && (
                      <>
                        <span>•</span>
                        <span>
                          Prazo: {new Date(project.deadline).toLocaleDateString("pt-BR")}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${statusColors[project.status] || "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                >
                  {statusLabels[project.status] || project.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
              Novo projeto
            </h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                  Tipo *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                >
                  <option value="ecommerce">E-commerce</option>
                  <option value="youtube_video">Vídeo YouTube</option>
                  <option value="reels">Reels</option>
                  <option value="landing_page">Landing Page</option>
                  <option value="social_content">Conteúdo Social</option>
                  <option value="copywriting">Copywriting</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                  E-mail do cliente *
                </label>
                <input
                  type="email"
                  required
                  value={formData.clientEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, clientEmail: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-800 dark:text-zinc-300 mb-1">
                  Prazo
                </label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                />
              </div>
              <div className="flex items-center gap-2 py-2">
                <input
                  type="checkbox"
                  id="sendBriefing"
                  checked={formData.sendBriefing}
                  onChange={(e) =>
                    setFormData({ ...formData, sendBriefing: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-800"
                />
                <label htmlFor="sendBriefing" className="text-sm font-medium text-zinc-800 dark:text-zinc-300">
                  Enviar briefing automaticamente por e-mail
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {submitting ? "Criando..." : "Criar projeto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
