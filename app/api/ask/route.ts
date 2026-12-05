// POST /api/ask
// Receives { question } from the page, searches our services,
// and sends back a friendly answer plus the top matches.

import services from "@/data/services.json";
import { retrieve, type Service } from "@/lib/retrieve";

export async function POST(request: Request) {
  const body = await request.json();
  const question: string = body.question ?? "";

  const { answer, results } = retrieve(question, services as Service[]);

  return Response.json({ answer, results });
}
