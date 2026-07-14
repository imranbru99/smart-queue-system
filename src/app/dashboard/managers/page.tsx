import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import ManagersClient from "./ManagersClient";

export default async function ManagersPage() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  return <ManagersClient />;
}
