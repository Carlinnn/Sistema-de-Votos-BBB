import { Queue } from "bullmq";

export type VotePayload = {
  voteId: number;
  participantId: number;
  origin: string;
  source?: string;
  selectedAt: string;
};

class VoteQueueService {
  private queue?: Queue;

  private getQueue() {
    if (!this.queue) {
      this.queue = new Queue("voting-jobs", {
        connection: {
          url: process.env.REDIS_URL ?? "redis://127.0.0.1:6379"
        }
      });
    }

    return this.queue;
  }

  async enqueueVote(payload: VotePayload) {
    return this.getQueue().add("process-vote", payload, {
      attempts: 3,
      backoff: { type: "exponential", delay: 2500 },
      removeOnComplete: true,
      removeOnFail: false
    });
  }
}

export const voteQueueService = new VoteQueueService();
