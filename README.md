# Mini RAG
Paste text (or upload a .txt/.md file), ask a question, and get a grounded answer with citations.


Live URL: https://mini-rag-predusk-one.vercel.app/

Resume: https://drive.google.com/file/d/16lCEaO3lDYcuBrMpYa5BD7JVDpgiaLho/view?usp=sharing


## Architecture
```mermaid
flowchart LR
  A[Text] --> B[Chunk] --> C[Gemini embeddings] --> D[(Qdrant)]
  Q[Question] --> E[Embed] --> D --> F[Top 20] --> G[MMR 10] --> H[Jina rerank 5] --> I[Gemini answer + citations]
```

## Quick start
`npm install`, copy `.env.example` to `.env.local`, fill in the keys, then `npm run dev`.

## Settings
- Chunking: 4000 characters (about 1000 tokens, estimated), 480 overlap (12%)
- Index: collection `mini_rag`, 768 dimensions, cosine, keyword index on `doc`
- Upsert: ID comes from a hash of title + text and the chunk position, so re-adding the same document does not duplicate it
- Metadata: source, title, section, position
- Retrieval: top 20, MMR (lambda 0.7) to 10, `jina-reranker-v3` to 5
- Providers: `gemini-embedding-2` (embeddings), `gemini-3.5-flash-lite` (LLM, set by `GEMINI_MODEL`), Jina Reranker, Qdrant Cloud

## Error handling
- Input limits: 100,000 characters of text, 1,000 characters per question
- API calls time out after 20 s and are retried once; 429 and 5xx responses are retried with a delay
- Citation numbers that match no source are removed
- If the answer is not in the text, the app says so
- API keys stay on the server

## Evaluation
Add `eval/sample.txt`, ask each question, and record the result.

| Question | Expected | Result |
|---|---|---|
| When is the library open? | 9 am to 7 pm, Mon to Sat | Pass |
| How many books can a member borrow? | 4 | Pass |
| What is the late fee? | 5 rupees per book per day | Pass |
| What is needed for student membership? | College ID, 200 rupees per year | Partial (fee omitted) |
| Is there a cafeteria? | Not found | Pass |

Success rate: 4 / 5 fully correct, 1 partial. This sample fits in one chunk, so it checks grounding, not retrieval precision/recall.

## Remarks
- Switched from `gemini-3.8-flash` to `gemini-3.5-flash-lite` after requests timed out during local testing; the exact cause was not confirmed.
- Token counts for chunking are estimated from characters.
- - Cost shown is an estimate for the LLM only, using Gemini 3.5 Flash-Lite paid rates ($0.30 input, $2.50 output per 1M tokens). Embedding and reranking costs are not included.
- No login or app-level rate limiting; stored text is never deleted automatically.
- Next: PDF upload, a larger eval set, streaming answers, automated tests.

Built with AI assistance (Claude) for code and documentation. I set up the services, ran the tests and debugged the app locally.