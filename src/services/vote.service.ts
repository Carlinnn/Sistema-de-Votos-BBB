import { prisma } from "@/lib/prisma";
import { ParticipantService } from "@/services/participant.service";
import { voteQueueService, VotePayload } from "@/services/queue.service";

export type CreateVoteInput = {
  participantId: number;
  origin: string;
  source?: string;
};

export type CreateBulkVoteInput = CreateVoteInput & {
  quantity: number;
};

export class VoteService {
  async createVote(input: CreateVoteInput) {
    const participantService = new ParticipantService();
    const participant = await participantService.getById(input.participantId);

    if (!participant) {
      throw new Error("Participante não encontrado");
    }

    const vote = await prisma.vote.create({
      data: {
        participantId: participant.id,
        origin: input.origin,
        source: input.source ?? "web",
        status: "PENDING"
      }
    });

    const payload: VotePayload = {
      voteId: vote.id,
      participantId: vote.participantId,
      origin: vote.origin,
      source: vote.source ?? "web",
      selectedAt: vote.createdAt.toISOString()
    };

    await voteQueueService.enqueueVote(payload);

    return vote;
  }

  async createVotesBulk(input: CreateBulkVoteInput) {
    const participantService = new ParticipantService();
    const participant = await participantService.getById(input.participantId);

    if (!participant) {
      throw new Error("Participante não encontrado");
    }

    const votes = [];
    for (let i = 0; i < input.quantity; i += 1) {
      const vote = await prisma.vote.create({
        data: {
          participantId: participant.id,
          origin: input.origin,
          source: input.source ?? "web",
          status: "PENDING"
        }
      });
      votes.push(vote);
    }

    await Promise.all(
      votes.map((vote) =>
        voteQueueService.enqueueVote({
          voteId: vote.id,
          participantId: vote.participantId,
          origin: vote.origin,
          source: vote.source ?? "web",
          selectedAt: vote.createdAt.toISOString()
        })
      )
    );

    return { quantity: votes.length };
  }

  async getPendingCount() {
    return prisma.vote.count({ where: { status: "PENDING" } });
  }
}
