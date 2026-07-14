import { prisma } from "@/lib/db";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return jsonOk({ categories });
}

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const name = body?.name?.trim();
  const code = body?.code?.trim()?.toUpperCase();
  const description = body?.description?.trim() || null;
  const color = body?.color?.trim() || "#0f766e";
  const sortOrder = Number(body?.sortOrder ?? 0);

  if (!name || !code) {
    return jsonError("Name and code are required");
  }

  try {
    const category = await prisma.category.create({
      data: { name, code, description, color, sortOrder },
    });
    return jsonOk({ category }, 201);
  } catch {
    return jsonError("Could not create category (code may already exist)");
  }
}
