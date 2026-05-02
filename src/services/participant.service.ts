import { prisma } from "@/lib/prisma";

export type ParticipantRecord = {
  id: number;
  name: string;
  slug: string;
  imageUrl?: string | null;
  active: boolean;
};

export class ParticipantService {
  async listActive() {
    return prisma.participant.findMany({
      where: { active: true },
      orderBy: { name: "asc" }
    });
  }

  async getById(id: number) {
    return prisma.participant.findUnique({ where: { id } });
  }

  async findBySlug(slug: string) {
    return prisma.participant.findUnique({ where: { slug } });
  }
}
