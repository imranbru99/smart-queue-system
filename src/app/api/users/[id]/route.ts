import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await request.json().catch(() => null);

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.role !== "MANAGER") {
    return jsonError("Manager not found", 404);
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...(body?.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body?.email !== undefined
          ? { email: String(body.email).trim().toLowerCase() }
          : {}),
        ...(body?.isActive !== undefined
          ? { isActive: Boolean(body.isActive) }
          : {}),
        ...(body?.password
          ? { passwordHash: await hashPassword(String(body.password)) }
          : {}),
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
    return jsonOk({ user });
  } catch {
    return jsonError("Could not update manager");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.role !== "MANAGER") {
    return jsonError("Manager not found", 404);
  }

  await prisma.user.update({
    where: { id },
    data: { isActive: false },
  });
  return jsonOk({ ok: true });
}
