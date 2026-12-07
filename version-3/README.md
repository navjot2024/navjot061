# Version 3 — Adaptive Interview Studio

An independent React + FastAPI interview coach for technical and HR interview preparation. Select a category, difficulty, and topic; generate a question; submit an answer; receive a score out of 10 with correctness, clarity, and completeness feedback; then request another question adapted to your last performance.

## Requirements

- Node.js 20+ and npm
- Python 3.10+
- Groq API key

## Backend

```bash
cd version-3/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set `GROQ_API_KEY` in `version-3/backend/.env` (keep it private), then run:

```bash
uvicorn app.main:app --reload --port 8002
```

API docs: `http://localhost:8002/docs`.

## Frontend

Open a second terminal and run:

```bash
cd version-3/frontend
npm install
npm run dev
```

Open `http://localhost:5175`. Version 3 has separate ports and a separate `.env` from the earlier versions, so V1, V2, and V3 can run side by side. Set `VITE_API_BASE_URL` in `frontend/.env.local` only if you change the API port.

## Scoring and adaptive practice

Each answer is assessed on three dimensions from 0 to 10: correctness (technical accuracy or HR relevance), clarity (organization and communication), and completeness (coverage, examples, and outcome). The overall score is the rounded arithmetic mean of those dimensions. The model must provide evidence-backed rationales, strengths, and concrete improvement suggestions. The next question prompt receives the previous score and feedback to target the most useful practice area. Session history is held in browser memory only.
