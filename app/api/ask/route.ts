// POST /api/ask
// Receives { question } from the page and sends back an answer.
// For now it just echoes the question so we can see the front end and
// back end talking to each other.

export async function POST(request: Request) {
  const body = await request.json();
  const question: string = body.question ?? "";

  return Response.json({
    answer: `You asked: ${question}`,
    results: [],
  });
}
