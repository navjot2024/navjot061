# Version 1 — Interview Coach

A focused interview-practice app for students. Choose an interview category, difficulty, and topic, generate a question with Groq, write an answer, and get an actionable evaluation with a score, strengths, improvements, and a sample answer.

## Requirements

- Node.js 20+ and npm
- Python 3.10+
- A Groq API key

## Configure the backend

1. Open a terminal in `version-1/backend`.
2. Create and activate a virtual environment: `python3 -m venv .venv` then `source .venv/bin/activate`.
3. Install dependencies with `pip install -r requirements.txt`.
4. Copy `.env.example` to `.env` and set `GROQ_API_KEY` to your own key. The key stays on the server and must not be added to frontend files or committed.
5. Start the API with `uvicorn app.main:app --reload --port 8000`.

The API is available at `http://localhost:8000`; interactive API docs are at `/docs`.

## Configure the frontend

1. Open a second terminal in `version-1/frontend`.
2. Run `npm install`.
3. Run `npm run dev` and open the local address printed by Vite (normally `http://localhost:5173`).

The frontend sends requests to `http://localhost:8000` by default. To change it, set `VITE_API_BASE_URL` in a frontend `.env.local` file.

## API

- `GET /api/health` — readiness check
- `POST /api/questions/generate` — creates a question for the selected category, difficulty, and topic
- `POST /api/answers/evaluate` — evaluates the submitted answer and returns structured feedback

## Notes

Version 1 keeps the practice session in browser memory and does not require an account or database. Groq calls are made only from FastAPI. If `GROQ_API_KEY` is missing, AI endpoints return a setup-focused error while the app remains usable for browsing.
