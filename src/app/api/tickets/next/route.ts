import { callNextTicket } from "@/lib/tickets";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

export async function POST(request: Request) {
  const auth = await requireAuth(["ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => ({}));
  const categoryId = body?.categoryId as string | undefined;

  try {
    const ticket = await callNextTicket(auth.user.id, categoryId);
    return jsonOk({ ticket });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Could not call next");
  }
}
