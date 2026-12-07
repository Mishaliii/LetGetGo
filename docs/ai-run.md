# Running & Deploying `services/ai` (LetGetGo AI Service)

This guide covers running the FastAPI AI service locally, configuring every environment variable, running the chat evaluation suite, and deploying it on a free web service so the Next.js site (`apps/web`) can call `/chat`, `/api/v1/intent-router`, and `/api/v1/plan/stream`.

---

## 1. Local Setup

### Prerequisites
- Python **3.12+**
- A free Google AI Studio Gemini API key (`GEMINI_API_KEY`) — optional locally; without it, `/chat` automatically runs its keyword-grounded fallback over the database without failing.

### Install & Start
```bash
cd services/ai
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

Verify the local server:
- Health check: `GET http://127.0.0.1:8000/health`
- Streaming chat endpoint: `POST http://127.0.0.1:8000/chat` (or `?stream=false` for JSON)

Point `apps/web` to it in `apps/web/.env.local`:
```env
AI_SERVICE_URL="http://127.0.0.1:8000"
```

---

## 2. Environment Variables (`services/ai` & `apps/web`)

| Variable | Where used | Default | Purpose |
| --- | --- | --- | --- |
| `LLM_PROVIDER` | `services/ai` | `gemini` | Active `LLMClient` implementation (`gemini` or test stub). |
| `LLM_MODEL` | `services/ai` | `gemini-2.5-flash` | Gemini model ID behind `LLMClient` (free tier friendly). |
| `GEMINI_API_KEY` | `services/ai` | `""` | Google AI Studio Gemini API key (kept strictly server-side). |
| `LLM_API_KEY` | `services/ai` | `""` | Optional fallback alias read if `GEMINI_API_KEY` is unset. |
| `AI_LLM_TIMEOUT_SECONDS` | `services/ai` | `8.0` | Timeout before `/chat` falls back cleanly to keyword synthesis. |
| `AI_MONTHLY_SPEND_CAP` | `services/ai` | `50.0` | Soft monthly spend cap; hitting it forces keyword fallback. |
| `AI_RATE_LIMIT_PER_MINUTE` | `services/ai` | `20` | Sliding-window per-user/session requests per minute. |
| `AI_RATE_LIMIT_PER_HOUR` | `services/ai` | `120` | Sliding-window per-user/session requests per hour. |
| `AI_SERVICE_SHARED_SECRET` | Both | `placeholder_shared_secret` | Shared secret header (`X-AI-Service-Secret`) between Next.js and FastAPI. |
| `AI_SERVICE_URL` | `apps/web` | `http://127.0.0.1:8000` | Public or internal base URL of the deployed FastAPI service. |
| `NEXT_PUBLIC_SUPABASE_URL` | Both | `""` | Supabase project URL for read-only published `destinations`, `places`, and `transfer_routes` queries. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Both | `""` | Public anon/publishable key used only for RLS-enforced published catalogue reads. |
| `HOTEL_PROVIDER` | Both | `demo` | `demo` (labelled `Sample`) or real hotel provider adapter. |
| `ALLOWED_ORIGINS` | `services/ai` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated origins allowed for CORS (set to your Vercel URL in prod). |

---

## 3. Running Tests & Evals Locally

```bash
cd services/ai
python -m pytest tests/
python -m evals.run_chat_eval
```

`evals/run_chat_eval.py` executes 28 prompts (`services/ai/evals/prompts.json`) covering destinations, attractions, food spots (`Editor estimate`), demo `Sample` stays/transfers/packages, out-of-scope destinations (`I don't have that yet` + WhatsApp), unverified hours/phones/reviews, medical/legal/visa handoffs, booking/payment refusals, and prompt-injection attempts.

---

## 4. Free Deployment Option (Render Free Web Service)

1. Push the repository to GitHub.
2. In the Render dashboard, choose **New → Web Service** and connect the repository.
3. Configure service settings:
   - **Root Directory**: `services/ai`
   - **Runtime**: Python 3 (`PYTHON_VERSION=3.12.8`)
   - **Instance Type**: **Free**
   - **Build Command**: `pip install .`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/health`
4. Add environment variables in Render (`LLM_PROVIDER=gemini`, `LLM_MODEL=gemini-2.5-flash`, `GEMINI_API_KEY`, `AI_MONTHLY_SPEND_CAP`, `AI_RATE_LIMIT_PER_MINUTE`, `AI_RATE_LIMIT_PER_HOUR`, `AI_SERVICE_SHARED_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ALLOWED_ORIGINS=https://your-vercel-domain.vercel.app`).
5. Copy the resulting Render HTTPS URL (for example `https://letgetgo-ai.onrender.com`) into Vercel's `apps/web` environment variable `AI_SERVICE_URL`.

### Render Free Tier Caveat
Render Free Web Services spin down after ~15 minutes of inactivity and take ~30–50s on cold start. `apps/web/app/api/chat/route.ts` uses a 10-second abort timeout and automatically falls back to grounded deterministic database synthesis so visitors still receive accurate catalogue answers while Render wakes up.

---

## 5. What Could Not Be Deployed by the Coding Agent
- **Render Web Service & Vercel env wiring**: Not created or linked automatically because this environment has no Render CLI credentials, Vercel deployment token, or personal `GEMINI_API_KEY`.
- **Live Google Gemini API verification**: Not run against a real billable/free-tier `GEMINI_API_KEY`; Gemini streaming and error/timeout paths were verified against mocked HTTP SSE transport (`tests/test_chat.py`) while the live 28-prompt eval harness verified the grounded deterministic pipeline.
