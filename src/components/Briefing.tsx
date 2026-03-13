"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ecommerceBriefingTemplate } from "@/lib/briefing-templates";
import { IconExternalLink, IconSend, IconCheck, IconClock, IconAlertCircle } from "@tabler/icons-react";

interface BriefingData {
  id: string;
  type: string;
  token: string;
  data: Record<string, any>;
  status: 'pending' | 'completed';
  submittedAt: string | null;
  approved: boolean;
  approvedAt: string | null;
}

interface BriefingProps {
  projectId: string;
  projectType: string;
}

export function Briefing({ projectId, projectType }: BriefingProps) {
  const { token, user } = useAuth();
  const [briefing, setBriefing] = useState<BriefingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);

  const canManage = user?.role === "owner" || user?.role === "suporte";

  useEffect(() => {
    if (!token) return;
    fetchBriefing();
  }, [token, projectId]);

  async function fetchBriefing() {
    try {
      const response = await fetch(`/api/projects/${projectId}/briefing`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Erro ao buscar briefing");
      const data = await response.json();
      setBriefing(data.briefing);
    } catch (error) {
      console.error("Erro ao buscar briefing:", error);
    } finally {
      setLoading(false);
    }
  }

  const resendBriefing = async () => {
    setSendingEmail(true);
    try {
      const response = await fetch("/api/send-briefing-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectId }),
      });

      if (response.ok) {
        alert("E-mail reenviado com sucesso!");
        fetchBriefing();
      } else {
        alert("Erro ao reenviar e-mail.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao reenviar e-mail.");
    } finally {
      setSendingEmail(false);
    }
  };

  const approveBriefing = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/briefing`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ approved: true }),
      });

      if (response.ok) {
        const data = await response.json();
        setBriefing(data.briefing);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  if (!briefing) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center dark:bg-zinc-900/30 dark:border-zinc-800">
        <IconAlertCircle className="mx-auto h-8 w-8 text-zinc-400 mb-3" />
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">
          Nenhum briefing foi gerado para este projeto.
        </p>
        {canManage && (
          <button
            onClick={resendBriefing}
            disabled={sendingEmail}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {sendingEmail ? "Gerando..." : "Gerar e Enviar Briefing"}
          </button>
        )}
      </div>
    );
  }

  const publicLink = `${window.location.protocol}//${window.location.host}/briefing/${briefing.token}`;

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${briefing.status === 'completed'
            ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400'
            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400'
            }`}>
            {briefing.status === 'completed' ? <IconCheck className="h-3.5 w-3.5" /> : <IconClock className="h-3.5 w-3.5" />}
            {briefing.status === 'completed' ? 'Preenchido' : 'Pendente'}
          </div>

          {briefing.approved && (
            <div className="flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
              <IconCheck className="h-3.5 w-3.5" />
              Aprovado
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {canManage && briefing.status === 'completed' && !briefing.approved && (
            <button
              onClick={approveBriefing}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Aprovar Respostas
            </button>
          )}
          <button
            onClick={resendBriefing}
            disabled={sendingEmail}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <IconSend className="h-3.5 w-3.5" />
            {sendingEmail ? "Enviando..." : "Reenviar Link"}
          </button>
        </div>
      </div>

      {/* Public Link Copy */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400" htmlFor="public-briefing-link">
          Link Público para o Cliente
        </label>
        <div className="flex overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
          <input
            id="public-briefing-link"
            type="text"
            readOnly
            value={publicLink}
            title="Link público para preenchimento do briefing pelo cliente"
            className="w-full bg-zinc-50 px-3 py-2 text-xs text-zinc-600 outline-none dark:bg-zinc-950 dark:text-zinc-400"
          />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(publicLink);
              alert("Link copiado!");
            }}
            className="bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 border-l border-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800"
          >
            Copiar
          </button>
          <a
            href={publicLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-500 flex items-center"
            title="Abrir em nova aba"
            aria-label="Abrir link do briefing em nova aba"
          >
            <IconExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Responses Display */}
      {briefing.status === 'completed' ? (
        <div className="space-y-6">
          {ecommerceBriefingTemplate.map((step) => {
            const stepIdPrefix = step.id.replace('step-', '');
            // Check if any field in this step has a value
            const hasData = step.fields.some(f => briefing.data[f.id]);
            if (!hasData) return null;

            return (
              <div key={step.id} className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                <div className="border-b border-zinc-100 bg-zinc-50/50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/50">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">{step.title}</h3>
                </div>
                <div className="divide-y divide-zinc-100 p-4 dark:divide-zinc-800">
                  {step.fields.map((field) => {
                    const value = briefing.data[field.id];
                    if (!value && !field.required) return null;

                    return (
                      <div key={field.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">{field.label}</p>
                        {field.type === 'color' ? (
                          <div className="flex items-center gap-2">
                            <div
                              className="h-6 w-12 rounded border border-zinc-200 dark:border-zinc-700"
                              style={{ backgroundColor: value }}
                            />
                            <span className="text-xs font-mono text-zinc-900 dark:text-zinc-300 uppercase">{value}</span>
                          </div>
                        ) : field.type === 'checkbox' ? (
                          <span className={`text-sm font-medium ${value ? 'text-green-600' : 'text-red-500'}`}>
                            {value ? 'Aceito' : 'Não aceito'}
                          </span>
                        ) : (
                          <p className="text-sm text-zinc-900 dark:text-zinc-200 whitespace-pre-wrap">
                            {value || <span className="text-zinc-400 italic">Não informado</span>}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <IconClock className="mx-auto h-8 w-8 text-zinc-400 mb-3" />
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Aguardando o preenchimento pelo cliente.
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
            Enviado em: {briefing.submittedAt ? new Date(briefing.submittedAt).toLocaleDateString("pt-BR") : 'Pendente'}
          </p>
        </div>
      )}
    </div>
  );
}
