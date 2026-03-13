import { NextRequest } from "next/server";
import { verifyToken } from "./auth";

export interface AuthUser {
  userId: string;
  role: string;
}

export function getAuthUser(request: NextRequest): AuthUser | null {
  // Tentar pegar do header Authorization primeiro
  const authHeader = request.headers.get("authorization");
  let token: string | undefined;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7);
  } else {
    // Se não tiver no header, tentar pegar do cookie
    token = request.cookies.get("token")?.value;
  }

  if (!token) {
    return null;
  }

  const decoded = verifyToken(token);
  return decoded;
}

export function requireAuth(request: NextRequest): AuthUser {
  const user = getAuthUser(request);
  if (!user) {
    throw new Error("Não autenticado");
  }
  return user;
}

export function requireRole(request: NextRequest, allowedRoles: string[]): AuthUser {
  const user = requireAuth(request);
  if (!allowedRoles.includes(user.role)) {
    throw new Error("Acesso negado");
  }
  return user;
}
