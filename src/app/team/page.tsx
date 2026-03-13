"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import { User, UserRole } from "@/types/auth";
import { useRouter } from "next/navigation";

export default function TeamPage() {
    const { user, token, isLoading } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const router = useRouter();

    const [newUser, setNewUser] = useState({
        name: "",
        email: "",
        password: "",
        role: "designer" as UserRole,
    });

    const [error, setError] = useState("");

    const roles: UserRole[] = [
        "owner",
        "designer",
        "dev",
        "editor",
        "social",
        "copy",
        "suporte",
        "financeiro",
        "cliente",
    ];

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login");
        } else if (token) {
            fetchUsers();
        }
    }, [user, isLoading, token, router]);

    async function fetchUsers() {
        try {
            const response = await fetch("/api/users", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (response.ok) {
                const data = await response.json();
                setUsers(data.users);
            }
        } catch (err) {
            console.error("Error fetching users:", err);
        } finally {
            setLoadingUsers(false);
        }
    }

    async function handleAddUser(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        try {
            const response = await fetch("/api/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newUser),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || "Failed to create user");
            }

            setShowAddModal(false);
            setNewUser({ name: "", email: "", password: "", role: "designer" });
            fetchUsers();
        } catch (err: any) {
            setError(err.message);
        }
    }

    async function handleRoleChange(userId: string, newRole: UserRole) {
        try {
            const response = await fetch(`/api/users/${userId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ role: newRole }),
            });

            if (!response.ok) throw new Error("Failed to update role");

            // Optimistic update
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        } catch (err) {
            console.error(err);
            alert("Erro ao atualizar papel do usuário");
        }
    }

    if (isLoading || loadingUsers) {
        return (
            <Layout>
                <div className="flex justify-center py-10">Carregando...</div>
            </Layout>
        );
    }

    const isOwner = user?.role === "owner";

    return (
        <Layout>
            <div className="mb-6 flex items-center justify-end">
                {isOwner && (
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                    >
                        Adicionar Membro
                    </button>
                )}
            </div>

            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
                <table className="w-full text-left text-sm text-zinc-600 dark:text-zinc-300">
                    <thead className="bg-zinc-50 text-zinc-900 dark:bg-zinc-800/50 dark:text-zinc-100">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Nome</th>
                            <th className="px-6 py-4 font-semibold">Email</th>
                            <th className="px-6 py-4 font-semibold">Papel</th>
                            <th className="px-6 py-4 font-semibold">Data Cadastro</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {users.map((u) => (
                            <tr key={u.id}>
                                <td className="px-6 py-4 font-medium text-zinc-900 dark:text-white">
                                    {u.name}
                                    {user?.id === u.id && " (Você)"}
                                </td>
                                <td className="px-6 py-4">{u.email}</td>
                                <td className="px-6 py-4">
                                    {isOwner && u.id !== user.id ? (
                                        <select
                                            value={u.role}
                                            onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                                            className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs dark:bg-zinc-800 dark:border-zinc-700 dark:text-white"
                                        >
                                            {roles.map(r => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className="inline-flex rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                                            {u.role}
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4">
                                    {new Date(u.createdAt).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {users.length === 0 && (
                    <div className="p-8 text-center text-zinc-500">
                        Nenhum usuário encontrado.
                    </div>
                )}
            </div>

            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900 border dark:border-zinc-800">
                        <h2 className="mb-4 text-xl font-bold text-zinc-900 dark:text-white">
                            Adicionar Novo Usuário
                        </h2>
                        {error && (
                            <div className="mb-4 rounded bg-red-50 p-2 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400 dark:border dark:border-red-900/30">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleAddUser} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Nome
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={newUser.name}
                                    onChange={(e) =>
                                        setNewUser({ ...newUser, name: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={newUser.email}
                                    onChange={(e) =>
                                        setNewUser({ ...newUser, email: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Senha
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={newUser.password}
                                    onChange={(e) =>
                                        setNewUser({ ...newUser, password: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    Papel
                                </label>
                                <select
                                    value={newUser.role}
                                    onChange={(e) =>
                                        setNewUser({
                                            ...newUser,
                                            role: e.target.value as UserRole,
                                        })
                                    }
                                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-zinc-900 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-white dark:focus:border-zinc-500"
                                >
                                    {roles.map((r) => (
                                        <option key={r} value={r}>
                                            {r}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                                >
                                    Criar Usuário
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
