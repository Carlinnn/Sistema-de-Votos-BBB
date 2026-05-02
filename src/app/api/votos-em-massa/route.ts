import { NextResponse } from "next/server";
import { z } from "zod";
import { VoteService } from "@/services/vote.service";

const bulkVoteSchema = z.object({
  participantId: z.number().int().positive(),
  quantity: z.number().int().positive().max(500),
  origin: z.string().min(2).optional(),
  source: z.string().optional()
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = bulkVoteSchema.parse(payload);

    const voteService = new VoteService();
    const result = await voteService.createVotesBulk({
      participantId: parsed.participantId,
      quantity: parsed.quantity,
      origin: parsed.origin ?? "admin-bulk",
      source: parsed.source ?? "admin"
    });

    return NextResponse.json({ result }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Erro ao inserir votos em massa." }, { status: 500 });
  }
}
