import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "./auth";
import type { Role } from "@/generated/prisma/client";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireAuth(roles?: Role[]): Promise<
  | { ok: true; user: SessionUser }
  | { ok: false; response: NextResponse }
> {
  const user = await getSession();
  if (!user) {
    return { ok: false, response: jsonError("Unauthorized", 401) };
  }
  if (roles && !roles.includes(user.role)) {
    return { ok: false, response: jsonError("Forbidden", 403) };
  }
  return { ok: true, user };
}
