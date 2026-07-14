import {
  createSessionToken,
  loginWithCredentials,
  setSessionCookie,
} from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = body?.email?.trim()?.toLowerCase();
  const password = body?.password;

  if (!email || !password) {
    return jsonError("Email and password are required");
  }

  const user = await loginWithCredentials(email, password);
  if (!user) {
    return jsonError("Invalid credentials", 401);
  }

  const token = await createSessionToken(user);
  await setSessionCookie(token);
  return jsonOk({ user });
}
