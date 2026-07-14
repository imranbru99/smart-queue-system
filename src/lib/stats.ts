import { prisma } from "./db";
import { rangePresets } from "./dates";
import type { TicketStatus } from "@/generated/prisma/client";

async function countInRange(from?: Date, to?: Date, status?: TicketStatus) {
  return prisma.ticket.count({
    where: {
      ...(status ? { status } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
  });
}

export async function getDashboardStats() {
  const ranges = rangePresets();

  const [
    today,
    yesterday,
    lastWeek,
    thisMonth,
    lastMonth,
    all,
    waiting,
    serving,
    doneToday,
  ] = await Promise.all([
    countInRange(ranges.today.from, ranges.today.to),
    countInRange(ranges.yesterday.from, ranges.yesterday.to),
    countInRange(ranges.lastWeek.from, ranges.lastWeek.to),
    countInRange(ranges.thisMonth.from, ranges.thisMonth.to),
    countInRange(ranges.lastMonth.from, ranges.lastMonth.to),
    countInRange(),
    countInRange(undefined, undefined, "WAITING"),
    countInRange(undefined, undefined, "SERVING"),
    countInRange(ranges.today.from, ranges.today.to, "DONE"),
  ]);

  const byCategory = await prisma.ticket.groupBy({
    by: ["categoryId"],
    where: {
      createdAt: { gte: ranges.today.from, lte: ranges.today.to },
    },
    _count: { _all: true },
  });

  const categories = await prisma.category.findMany();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));

  return {
    today,
    yesterday,
    lastWeek,
    thisMonth,
    lastMonth,
    all,
    waiting,
    serving,
    doneToday,
    todayByCategory: byCategory.map((row) => ({
      categoryId: row.categoryId,
      name: categoryMap[row.categoryId]?.name ?? "Unknown",
      code: categoryMap[row.categoryId]?.code ?? "?",
      color: categoryMap[row.categoryId]?.color ?? "#64748b",
      count: row._count._all,
    })),
  };
}
