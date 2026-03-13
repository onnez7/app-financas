"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  IconPhoto,
  IconFileText,
  IconFileDescription,
  IconTable,
  IconPaperclip,
  IconTrash
} from "@tabler/icons-react";

interface ProjectFile {
  id: string;
  fileUrl: string;
  fileType: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  } | null;
}

interface FilesProps {
  projectId: string;
}

function getFileName(fileUrl: string): string {
  try {
    const parts = fileUrl.split("/");
    const fullName = parts[parts.length - 1];
    const uuidMatch = fullName.match(/^[0-9a-f-]+-(.+)$/i);
    return uuidMatch ? decodeURIComponent(uuidMatch[1]) : fullName;
  } catch {
    return "Arquivo";
  }
}

function getFileIcon(fileType: string) {
  if (fileType.startsWith("image/")) return <IconPhoto className="w-5 h-5 text-purple-600" />;
  if (fileType.includes("pdf")) return <IconFileText className="w-5 h-5 text-red-600" />;
  if (fileType.includes("word") || fileType.includes("document")) return <IconFileDescription className="w-5 h-5 text-blue-600" />;
  if (fileType.includes("excel") || fileType.includes("sheet")) return <IconTable className="w-5 h-5 text-green-600" />;
  return <IconPaperclip className="w-5 h-5 text-zinc-500" />;
}

export function Files({ projectId }: FilesProps) {
  const { token } = useAuth();
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!token) return;
    fetchFiles();
  }, [token, projectId]);

  async function fetchFiles() {
    try {
      const response = await fetch(`/api/projects/${projectId}/files`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Erro ao buscar arquivos");
      }

      const data = await response.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error("Erro ao buscar arquivos:", err);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao fazer upload");
      }

      setFiles((prev) => [data.file, ...prev]);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err: any) {
      setError(err.message || "Erro ao fazer upload");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(fileId: string) {
    if (!token) return;
    if (!confirm("Excluir este arquivo?")) return;

    try {
      const response = await fetch(
        `/api/projects/${projectId}/files/${fileId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Erro ao excluir arquivo");
      }

      setFiles((prev) => prev.filter((f) => f.id !== fileId));
    } catch (err) {
      console.error("Erro ao excluir:", err);
      alert("Não foi possível excluir o arquivo");
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Carregando arquivos...</p>;
  }

  return (
    <div className="space-y-4">
      <div>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleUpload}
          disabled={uploading}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:border-zinc-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:border-zinc-600"
        >
          {uploading ? "Enviando..." : "Clique para enviar arquivo"}
        </button>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Imagens, PDF, Word, Excel ou texto. Máx. 10MB.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {files.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Nenhum arquivo enviado ainda.</p>
      ) : (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/30"
            >
              <a
                href={file.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-2 text-sm text-zinc-800 hover:text-zinc-600 dark:text-zinc-300 dark:hover:text-white"
              >
                {getFileIcon(file.fileType)}
                <span className="truncate">{getFileName(file.fileUrl)}</span>
              </a>
              <button
                type="button"
                onClick={() => handleDelete(file.id)}
                className="shrink-0 rounded p-1 text-zinc-500 hover:bg-red-100 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                title="Excluir"
              >
                <IconTrash className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
