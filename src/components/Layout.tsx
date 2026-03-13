"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { Notifications } from "./Notifications";
import { useTheme } from "next-themes";
import { useState, useRef, useEffect } from "react";
import {
  IconLayoutDashboard,
  IconFolders,
  IconUsers,
  IconBusinessplan,
  IconLogout,
  IconCommand,
  IconSearch,
  IconSun,
  IconMoon,
  IconSettings,
  IconUser,
  IconChevronUp
} from "@tabler/icons-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + "/");

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex min-h-screen bg-white dark:bg-zinc-950 transition-colors duration-300">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white flex flex-col border-r border-zinc-200 dark:border-zinc-800 z-50 transition-colors duration-300">
        {/* Header / Logo */}
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 transition-colors">
          <div className="flex items-center gap-2 font-semibold tracking-tight">
            <div className="p-1 bg-zinc-100 dark:bg-white/10 rounded-lg transition-colors">
              <IconCommand className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
            </div>
            <span>Agência Digital</span>
          </div>
        </div>

        {/* Search & Notifications */}
        <div className="px-4 py-4 flex items-center gap-2">
          <div className="relative flex-1">
            <IconSearch className="absolute left-2.5 top-2.5 w-4 h-4 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar..."
              className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-900 dark:text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
            />
          </div>
          <Notifications />
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-2 space-y-1">
          <p className="px-2 text-xs font-medium text-zinc-400 dark:text-zinc-500 mb-2 uppercase tracking-wider">Menu Principal</p>

          <a
            href="/dashboard"
            className={`flex items-center gap-2 px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/dashboard")
              ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
              : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white"
              }`}
          >
            <IconLayoutDashboard className="w-5 h-5" />
            Dashboard
          </a>

          <a
            href="/projects"
            className={`flex items-center gap-2 px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/projects")
              ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
              : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white"
              }`}
          >
            <IconFolders className="w-5 h-5" />
            Projetos
          </a>

          {user && ["owner", "suporte"].includes(user.role) && (
            <a
              href="/team"
              className={`flex items-center gap-2 px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/team")
                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              <IconUsers className="w-5 h-5" />
              Equipe
            </a>
          )}

          {user && ["owner", "financeiro"].includes(user.role) && (
            <a
              href="/financial"
              className={`flex items-center gap-2 px-2 py-2 text-sm font-medium rounded-lg transition-colors ${isActive("/financial")
                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
                : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-white"
                }`}
            >
              <IconBusinessplan className="w-5 h-5" />
              Financeiro
            </a>
          )}
        </nav>

        {/* Footer / User Profile */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 relative transition-colors" ref={dropdownRef}>
          {userDropdownOpen && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg shadow-xl overflow-hidden animate-enter z-50">
              <div className="p-2 space-y-1">
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 hover:text-zinc-900 dark:hover:text-white rounded-md transition-colors">
                  <IconUser className="w-4 h-4" />
                  Meu Perfil
                </button>
                <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700/50 hover:text-zinc-900 dark:hover:text-white rounded-md transition-colors">
                  <IconSettings className="w-4 h-4" />
                  Configurações
                </button>
                <div className="h-px bg-zinc-100 dark:bg-zinc-700 my-1" />
                <div className="px-3 py-2 flex items-center justify-between">
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">Tema</span>
                  <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded p-1">
                    <button
                      onClick={() => setTheme("light")}
                      className={`p-1 rounded transition-colors ${theme === "light" ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}
                    >
                      <IconSun className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setTheme("dark")}
                      className={`p-1 rounded transition-colors ${theme === "dark" ? "bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"}`}
                    >
                      <IconMoon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-px bg-zinc-100 dark:bg-zinc-700 my-1" />
                <button
                  onClick={() => logout()}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
                >
                  <IconLogout className="w-4 h-4" />
                  Sair
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-sm font-medium text-zinc-700 dark:text-white ring-2 ring-zinc-100 dark:ring-zinc-800 group-hover:ring-zinc-200 dark:group-hover:ring-zinc-700 transition-colors">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-zinc-900 dark:text-white">{user?.name}</span>
                <span className="text-xs text-zinc-500 capitalize">{user?.role}</span>
              </div>
            </div>
            <IconChevronUp className={`w-4 h-4 text-zinc-400 dark:text-zinc-500 transition-transform ${userDropdownOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="pl-64 flex-1 flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
        <main className="flex-1 p-8 text-zinc-900 dark:text-zinc-200">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {getPageTitle(pathname)}
            </h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname.includes("/dashboard")) return "Dashboard";
  if (pathname.includes("/projects")) return "Projetos";
  if (pathname.includes("/team")) return "Equipe";
  if (pathname.includes("/financial")) return "Financeiro";
  return "";
}
