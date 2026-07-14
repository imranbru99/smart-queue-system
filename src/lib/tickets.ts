import { prisma } from "./db";
import { todayKey } from "./dates";

export async function createTicketForCategory(categoryId: string) {
  const category = await prisma.category.findFirst({
    where: { id: categoryId, isActive: true },
  });
  if (!category) {
    throw new Error("Category not found or inactive");
  }

  const dayKey = todayKey();

  return prisma.$transaction(async (tx) => {
    const last = await tx.ticket.findFirst({
      where: { categoryId, dayKey },
      orderBy: { number: "desc" },
    });
    const number = (last?.number ?? 0) + 1;
    const displayCode = `${category.code}-${String(number).padStart(3, "0")}`;

    return tx.ticket.create({
      data: {
        number,
        displayCode,
        dayKey,
        categoryId,
        status: "WAITING",
      },
      include: { category: true },
    });
  });
}

export async function getLiveQueue() {
  const [serving, waiting] = await Promise.all([
    prisma.ticket.findMany({
      where: { status: "SERVING" },
      include: {
        category: true,
        servedBy: { select: { id: true, name: true } },
      },
      orderBy: { calledAt: "asc" },
    }),
    prisma.ticket.findMany({
      where: { status: "WAITING" },
      include: { category: true },
      orderBy: { createdAt: "asc" },
      take: 40,
    }),
  ]);

  return {
    serving,
    waiting,
    next: waiting[0] ?? null,
    waitingCount: waiting.length,
  };
}

export async function callNextTicket(managerId: string, categoryId?: string) {
  return prisma.$transaction(async (tx) => {
    const alreadyServing = await tx.ticket.findFirst({
      where: { status: "SERVING", servedById: managerId },
    });
    if (alreadyServing) {
      throw new Error("Finish or skip your current ticket before calling next");
    }

    const next = await tx.ticket.findFirst({
      where: {
        status: "WAITING",
        ...(categoryId ? { categoryId } : {}),
      },
      orderBy: { createdAt: "asc" },
    });

    if (!next) {
      throw new Error("No waiting tickets");
    }

    return tx.ticket.update({
      where: { id: next.id },
      data: {
        status: "SERVING",
        calledAt: new Date(),
        servedById: managerId,
      },
      include: {
        category: true,
        servedBy: { select: { id: true, name: true } },
      },
    });
  });
}

export async function completeTicket(
  ticketId: string,
  managerId: string,
  status: "DONE" | "SKIPPED" | "CANCELLED" = "DONE",
) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Ticket not found");
  if (ticket.status !== "SERVING" && ticket.status !== "WAITING") {
    throw new Error("Ticket cannot be updated");
  }

  return prisma.ticket.update({
    where: { id: ticketId },
    data: {
      status,
      completedAt: new Date(),
      servedById: managerId,
      ...(ticket.status === "WAITING" && status !== "CANCELLED"
        ? { calledAt: new Date() }
        : {}),
    },
    include: {
      category: true,
      servedBy: { select: { id: true, name: true } },
    },
  });
}
