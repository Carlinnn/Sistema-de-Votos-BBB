import { NextResponse } from "next/server";
import { ParticipantService } from "@/services/participant.service";

export async function GET() {
  try {
    const service = new ParticipantService();
    const participants = await service.listActive();
    return NextResponse.json(participants);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar participantes." }, { status: 500 });
  }
}
