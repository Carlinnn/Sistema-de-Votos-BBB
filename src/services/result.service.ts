import { prisma } from "@/lib/prisma";

export class ResultService {
  async listAll() {
    return prisma.result.findMany({
      orderBy: { totalVotes: "desc" },
      include: { participant: true }
    });
  }

  async getByParticipant(participantId: number) {
    return prisma.result.findUnique({ where: { participantId } });
  }

  async ensureResultRow(participantId: number) {
    return prisma.result.upsert({
      where: { participantId },
      create: { participantId, totalVotes: 0 },
      update: {}
    });
  }
}
