import { prisma } from "@/lib/db";
import { createTicketForCategory } from "@/lib/tickets";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";
import { rangePresets } from "@/lib/dates";

export async function GET(request: Request) {
  const auth = await requireAuth(["ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const range = searchParams.get("range");
  const take = Math.min(Number(searchParams.get("take") ?? 50), 200);

  const ranges = rangePresets();
  let from: Date | undefined;
  let to: Date | undefined;

  if (range && range in ranges) {
    const picked = ranges[range as keyof typeof ranges];
    from = picked.from;
    to = picked.to;
  }

  const tickets = await prisma.ticket.findMany({
    where: {
      ...(status ? { status: status as "WAITING" | "SERVING" | "DONE" | "SKIPPED" | "CANCELLED" } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
    include: {
      category: true,
      servedBy: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });

  return jsonOk({ tickets });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const categoryId = body?.categoryId;
  if (!categoryId) return jsonError("categoryId is required");

  try {
    const ticket = await createTicketForCategory(categoryId);
    return jsonOk({ ticket }, 201);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Could not create ticket");
  }
}
