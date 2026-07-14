import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import CategoriesClient from "./CategoriesClient";

export default async function CategoriesPage() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") redirect("/dashboard");
  return <CategoriesClient />;
}
