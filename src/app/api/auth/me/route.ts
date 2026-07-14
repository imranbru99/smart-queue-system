import { getSession } from "@/lib/auth";
import { jsonOk, jsonError } from "@/lib/api";

export async function GET() {
  const user = await getSession();
  if (!user) return jsonError("Unauthorized", 401);
  return jsonOk({ user });
}
