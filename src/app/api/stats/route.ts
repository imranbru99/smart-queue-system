import { getDashboardStats } from "@/lib/stats";
import { jsonOk, requireAuth } from "@/lib/api";

export async function GET() {
  const auth = await requireAuth(["ADMIN", "MANAGER"]);
  if (!auth.ok) return auth.response;

  const stats = await getDashboardStats();
  return jsonOk({ stats });
}
