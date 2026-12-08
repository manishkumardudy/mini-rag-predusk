"use client";
import { useState } from "react";

type Result = { answer: string; sources: { title: string; section: string; position: number; text: string }[]; tokens: { input: number; output: number }; ms: number };

async function send(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({ error: "The server timed out. Try again." }));
  if (data.error) throw new Error(data.error);
  return data;
}

export default function Page() {
  const [title, setTitle] = useState(""), [text, setText] = useState(""), [question, setQuestion] = useState("");
  const [doc, setDoc] = useState(""), [status, setStatus] = useState(""), [error, setError] = useState("");
  const [busy, setBusy] = useState(false), [result, setResult] = useState<Result | null>(null);

  async function run(task: () => Promise<void>) {
    setBusy(true); setError("");
    try { await task(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const edit = (set: (v: string) => void) => (e: { target: { value: string } }) => { set(e.target.value); setDoc(""); setStatus(""); setResult(null); };

  const add = () => run(async () => {
    const r = await send("/api/index", { title, text });
    setDoc(r.doc); setStatus(`${r.chunks} chunk(s) saved in ${(r.ms / 1000).toFixed(1)} s`);
  });
  const ask = () => run(async () => { setResult(null); setResult(await send("/api/query", { question, doc })); });
  
    // Paid-tier estimate for the LLM only (gemini-3.5-flash-lite, USD per 1M tokens: 0.30 in, 2.50 out)
  const cost = result ? (result.tokens.input * 0.3 + result.tokens.output * 2.5) / 1e6 : 0;

  return (
    <main>
      <h1>Ask your text</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="columns">
        <section>
          <input aria-label="Title" placeholder="Title" value={title} onChange={edit(setTitle)} />
          <textarea aria-label="Text" placeholder="Paste your text here" rows={16} maxLength={100000} value={text} onChange={edit(setText)} />
          <input type="file" accept=".txt,.md" aria-label="Upload a text file" onChange={async e => { const f = e.target.files?.[0]; if (f) edit(setText)({ target: { value: await f.text() } }); }} />
          <button onClick={add} disabled={busy || !text.trim()}>Add text</button>
          <p>{status}</p>
        </section>
        <section>
          <input aria-label="Question" placeholder={doc ? "Ask a question" : "Add your text first"} value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === "Enter" && doc && question.trim() && !busy && ask()} />
          <button onClick={ask} disabled={busy || !doc || !question.trim()}>Ask</button>
          {busy && <p>Working…</p>}
          {result && <>
            <p className="answer">{result.answer}</p>
            {result.sources.map((s, i) => (
              <details key={i} open={i === 0}><summary>[{i + 1}] {s.title}, {s.section}, part {s.position}</summary><p>{s.text}</p></details>
            ))}
            <p><small>{(result.ms / 1000).toFixed(1)} s, {result.tokens.input} input and {result.tokens.output} output tokens, about ${cost.toFixed(5)}</small></p>
          </>}
        </section>
      </div>
    </main>
  );
}
