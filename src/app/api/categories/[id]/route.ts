import { prisma } from "@/lib/db";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await request.json().catch(() => null);

  try {
    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(body?.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body?.code !== undefined
          ? { code: String(body.code).trim().toUpperCase() }
          : {}),
        ...(body?.description !== undefined
          ? { description: body.description ? String(body.description).trim() : null }
          : {}),
        ...(body?.color !== undefined ? { color: String(body.color) } : {}),
        ...(body?.sortOrder !== undefined
          ? { sortOrder: Number(body.sortOrder) }
          : {}),
        ...(body?.isActive !== undefined
          ? { isActive: Boolean(body.isActive) }
          : {}),
      },
    });
    return jsonOk({ category });
  } catch {
    return jsonError("Could not update category", 400);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const ticketCount = await prisma.ticket.count({ where: { categoryId: id } });

  if (ticketCount > 0) {
    const category = await prisma.category.update({
      where: { id },
      data: { isActive: false },
    });
    return jsonOk({
      category,
      softDeleted: true,
      message: "Category has tickets, so it was deactivated instead",
    });
  }

  await prisma.category.delete({ where: { id } });
  return jsonOk({ ok: true });
}
