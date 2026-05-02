import { NextResponse } from "next/server";
import { ResultService } from "@/services/result.service";

export async function GET() {
  try {
    const service = new ResultService();
    const results = await service.listAll();
    return NextResponse.json(results);
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar resultados." }, { status: 500 });
  }
}
