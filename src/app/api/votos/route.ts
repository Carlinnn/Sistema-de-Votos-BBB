import { NextResponse } from "next/server";
import { z } from "zod";
import { VoteService } from "@/services/vote.service";

const voteSchema = z.object({
  participantId: z.number().int().positive(),
  origin: z.string().min(2),
  source: z.string().optional()
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = voteSchema.parse(payload);

    const voteService = new VoteService();
    const vote = await voteService.createVote(parsed);

    return NextResponse.json({ vote }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Erro ao registrar voto." }, { status: 500 });
  }
}
