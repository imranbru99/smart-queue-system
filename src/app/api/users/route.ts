import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

export async function GET() {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const users = await prisma.user.findMany({
    where: { role: "MANAGER" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  return jsonOk({ users });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const name = body?.name?.trim();
  const email = body?.email?.trim()?.toLowerCase();
  const password = body?.password;

  if (!name || !email || !password) {
    return jsonError("Name, email and password are required");
  }
  if (String(password).length < 6) {
    return jsonError("Password must be at least 6 characters");
  }

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await hashPassword(password),
        role: "MANAGER",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return jsonOk({ user }, 201);
  } catch {
    return jsonError("Email already exists");
  }
}
