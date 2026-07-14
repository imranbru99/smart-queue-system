import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  const managerHash = await bcrypt.hash("manager123", 10);

  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();
  await prisma.category.deleteMany();

  await prisma.user.create({
    data: {
      name: "System Admin",
      email: "admin@queue.local",
      passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.user.create({
    data: {
      name: "Support Manager",
      email: "manager@queue.local",
      passwordHash: managerHash,
      role: "MANAGER",
    },
  });

  const categories = [
    {
      name: "Billing",
      code: "B",
      description: "Payments, invoices, refunds",
      color: "#0f766e",
      sortOrder: 1,
    },
    {
      name: "Technical",
      code: "T",
      description: "Product or service issues",
      color: "#1d4ed8",
      sortOrder: 2,
    },
    {
      name: "General Inquiry",
      code: "G",
      description: "Questions and information",
      color: "#b45309",
      sortOrder: 3,
    },
    {
      name: "Complaints",
      code: "C",
      description: "Feedback and complaints",
      color: "#be123c",
      sortOrder: 4,
    },
  ];

  for (const category of categories) {
    await prisma.category.create({ data: category });
  }

  console.log("Seed complete");
  console.log("Admin: admin@queue.local / admin123");
  console.log("Manager: manager@queue.local / manager123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
