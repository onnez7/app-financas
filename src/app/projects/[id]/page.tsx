"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Kanban } from "@/components/Kanban";
import { Comments } from "@/components/Comments";
import { Briefing } from "@/components/Briefing";
import { Files } from "@/components/Files";
import { Financial } from "@/components/Financial";

interface Project {
  id: string;
  title: string;
  type: string;
  status: string;
  description: string | null;
  deadline: string | null;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    name: string;
    email: string;
  };
}

const statusColors: Record<string, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  in_progress: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  waiting_client: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  revision_requested: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const statusLabels: Record<string, string> = {
  new: "Novo",
  in_progress: "Em progresso",
  waiting_client: "Aguardando cliente",
  revision_requested: "Revisão solicitada",
  completed: "Concluído",
  cancelled: "Cancelado",
};

const typeLabels: Record<string, string> = {
  ecommerce: "E-commerce",
  youtube_video: "Vídeo YouTube",
  reels: "Reels",
  landing_page: "Landing Page",
  social_content: "Conteúdo Social",
  copywriting: "Copywriting",
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { token, isLoading } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || isLoading) return;
    fetchProject();
  }, [token, isLoading, params.id]);

  async function fetchProject() {
    try {
      const projectId = params.id as string;
      console.log("[ProjectDetailPage] Buscando projeto com ID:", projectId);

      if (!projectId) {
        setError("ID do projeto não fornecido");
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/projects/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("[ProjectDetailPage] Resposta da API:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("[ProjectDetailPage] Erro da API:", errorData);

        if (response.status === 404) {
          setError("Projeto não encontrado");
        } else if (response.status === 401) {
          setError("Não autenticado");
        } else if (response.status === 403) {
          setError("Acesso negado");
        } else {
          setError(errorData.error || "Erro ao carregar projeto");
        }
        return;
      }

      const data = await response.json();
      console.log("[ProjectDetailPage] Projeto carregado:", data.project?.id);
      setProject(data.project);
    } catch (err: any) {
      console.error("[ProjectDetailPage] Erro ao buscar projeto:", err);
      setError(err.message || "Erro ao conectar com o servidor");
    } finally {
      setLoading(false);
    }
  }

  if (isLoading || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-zinc-500">Carregando...</p>
        </div>
      </Layout>
    );
  }

  if (error || !project) {
    return (
      <Layout>
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-sm text-red-800">
            {error || "Projeto não encontrado"}
          </p>
          <button
            onClick={() => router.push("/projects")}
            className="mt-4 text-sm text-red-600 hover:text-red-700"
          >
            ← Voltar para projetos
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-6">
        <button
          onClick={() => router.push("/projects")}
          className="text-sm text-zinc-500 hover:text-zinc-900 mb-4 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          ← Voltar para projetos
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900 mb-2 dark:text-white">
              {project.title}
            </h1>
            <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
              <span className="capitalize">{typeLabels[project.type] || project.type}</span>
              <span>•</span>
              <span>Cliente: {project.client.name}</span>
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
            className={`px-3 py-1 rounded text-sm font-medium ${statusColors[project.status] || "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300"
              }`}
          >
            {statusLabels[project.status] || project.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Briefing
            </h2>
            <Briefing projectId={project.id} projectType={project.type} />
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Informações do projeto
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1 dark:text-zinc-400">Descrição</p>
                <p className="text-sm text-zinc-900 dark:text-zinc-300">
                  {project.description || "Sem descrição"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1 dark:text-zinc-400">
                  Criado em
                </p>
                <p className="text-sm text-zinc-900 dark:text-zinc-300">
                  {new Date(project.createdAt).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Etapas (Kanban)
            </h2>
            <Kanban projectId={project.id} />
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Comentários
            </h2>
            <Comments projectId={project.id} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Cliente
            </h2>
            <div className="space-y-2">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-200">
                {project.client.name}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{project.client.email}</p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Arquivos
            </h2>
            <Files projectId={project.id} />
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800">
            <h2 className="text-lg font-semibold text-zinc-900 mb-4 dark:text-white">
              Financeiro
            </h2>
            <Financial projectId={project.id} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
