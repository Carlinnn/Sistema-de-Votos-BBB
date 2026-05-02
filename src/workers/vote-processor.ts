import { Worker } from "bullmq";
import { prisma } from "../lib/prisma";

export type VotePayload = {
  voteId: number;
  participantId: number;
  origin: string;
  source?: string;
  selectedAt: string;
};

const connection = {
  url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379"
};

const worker = new Worker<VotePayload>(
  "voting-jobs",
  async (job) => {
    const payload = job.data;

    const vote = await prisma.vote.update({
      where: { id: payload.voteId },
      data: {
        status: "PROCESSED"
      }
    });

    await prisma.result.upsert({
      where: { participantId: payload.participantId },
      update: { totalVotes: { increment: 1 } },
      create: { participantId: payload.participantId, totalVotes: 1 }
    });

    return { voteId: vote.id };
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Voto processado com sucesso: ${job.id}`);
});

worker.on("failed", (job, err) => {
  console.error(`Falha no processamento do voto ${job?.id}:`, err?.message);
});

worker.on("error", (error) => {
  console.error("Erro no worker de filas:", error);
});

console.log("Worker de votos iniciado. Escutando fila voting-jobs...");
