import { completeTicket } from "@/lib/tickets";
import { jsonOk, jsonError, requireAuth } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAuth(["ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const status = body?.status as "DONE" | "SKIPPED" | "CANCELLED" | undefined;

  if (!status || !["DONE", "SKIPPED", "CANCELLED"].includes(status)) {
    return jsonError("status must be DONE, SKIPPED, or CANCELLED");
  }

  try {
    const ticket = await completeTicket(id, auth.user.id, status);
    return jsonOk({ ticket });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Could not update ticket");
  }
}
