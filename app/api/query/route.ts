import { answer } from "@/lib/rag";
export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const question = String(body?.question ?? "").trim();
  const doc = String(body?.doc ?? "");
  if (!doc) return Response.json({ error: "Add your text first." }, { status: 400 });
  if (!question || question.length > 1000) return Response.json({ error: "Ask a question of up to 1,000 characters." }, { status: 400 });
  try {
    const started = Date.now();
    const result = await answer(question, doc);
    return Response.json({ ...result, ms: Date.now() - started });
  } catch (e) {
    console.error(e);
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
