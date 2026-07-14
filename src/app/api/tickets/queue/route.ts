import { getLiveQueue } from "@/lib/tickets";
import { jsonOk } from "@/lib/api";

export async function GET() {
  const queue = await getLiveQueue();
  return jsonOk(queue);
}
