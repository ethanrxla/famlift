// POST /api/ask
// Receives { question } from the page, checks it, searches our services,
// and sends back a friendly answer plus the top matches.

import services from "@/data/services.json";
import { retrieve, type Service } from "@/lib/retrieve";

const MAX_LENGTH = 300;

const NO_MATCH_MESSAGE =
  "I couldn't find a service for that yet. Try simple words like food, health, jobs, school, housing or transport.";

// Small helper so every error has the same shape: { error: "..." }
function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  // 1. Read the request body safely (it might not be valid JSON).
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Please send your question as JSON: { \"question\": \"...\" }", 400);
  }

  // 2. Validate the question on the server. Never trust the browser alone.
  const raw = (body as { question?: unknown })?.question;
  const question = typeof raw === "string" ? raw.trim() : "";

  if (!question) {
    return errorResponse("Please type a question first.", 400);
  }
  if (question.length > MAX_LENGTH) {
    return errorResponse(
      `Please keep your question under ${MAX_LENGTH} characters (yours has ${question.length}).`,
      400,
    );
  }

  // 3. Search, and handle anything unexpected with a friendly 500.
  try {
    const { answer, results } = retrieve(question, services as Service[]);

    if (results.length === 0) {
      return Response.json({ answer: NO_MATCH_MESSAGE, results: [] });
    }
    return Response.json({ answer, results });
  } catch (error) {
    console.error("Error in /api/ask:", error);
    return errorResponse("Something went wrong on our side. Please try again.", 500);
  }
}
