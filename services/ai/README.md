# LetGetGo AI Service

FastAPI intelligence service for Kerala trip synthesis, intent routing, and database-grounded chat (`/chat`).

## Run Locally
```bash
cd services/ai
python -m pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

## Run Tests & Chat Eval
```bash
cd services/ai
python -m pytest tests/
python -m evals.run_chat_eval
```

See [docs/ai-run.md](../../docs/ai-run.md) for every environment variable and free web-service deployment steps (Render free tier).
