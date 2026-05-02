import { prisma } from "@/lib/prisma";

const defaultParticipants = [
  { name: "Camila", slug: "camila", imageUrl: null },
  { name: "Pedro", slug: "pedro", imageUrl: null },
  { name: "Ana", slug: "ana", imageUrl: null },
  { name: "Lucas", slug: "lucas", imageUrl: null }
];

export class SeedService {
  async seedParticipants() {
    const promises = defaultParticipants.map((participant) =>
      prisma.participant.upsert({
        where: { slug: participant.slug },
        update: { name: participant.name, active: true, imageUrl: participant.imageUrl },
        create: participant
      })
    );

    return Promise.all(promises);
  }
}
