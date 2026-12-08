import { chunk, hash, upsert } from "@/lib/rag";
export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const text = String(body?.text ?? "").trim();
  const title = String(body?.title ?? "").trim().slice(0, 200) || "Untitled";
  if (!text) return Response.json({ error: "Paste some text first." }, { status: 400 });
  if (text.length > 100000) return Response.json({ error: "Keep the text under 100,000 characters." }, { status: 400 });
  try {
    const started = Date.now(), doc = hash(title + text);
    const chunks = chunk(text, title, doc);
    await upsert(chunks);
    return Response.json({ doc, chunks: chunks.length, ms: Date.now() - started });
  } catch (e) {
    console.error(e);
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
