# Version 2 — Interview Coach

Version 2 is a separate, upgraded interview-preparation app for technical and HR interview rounds. Configure the round, difficulty, and topic; receive a question from Groq; submit your answer; and get a detailed evaluation from an experienced-interviewer persona.

## Requirements

- Node.js 20+ and npm
- Python 3.10+
- A Groq API key

## Backend

```bash
cd version-2/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Add your Groq key to `version-2/backend/.env` (do not commit or share it), then start the API:

```bash
uvicorn app.main:app --reload --port 8001
```

API docs: `http://localhost:8001/docs`.

## Frontend

In a second terminal:

```bash
cd version-2/frontend
npm install
npm run dev
```

Open the Vite address, normally `http://localhost:5174`. Version 2 uses separate ports from Version 1, so both versions can run at once. Set `VITE_API_BASE_URL` in `frontend/.env.local` only if you change the API port.

## Evaluation criteria

The interviewer prompt scores technical answers for correctness, depth, reasoning, and trade-offs; HR answers for relevance, ownership, structure (STAR), and reflection; and both for clarity, communication, and evidence. Feedback includes criterion scores, strengths, prioritized improvements, a suggested answer structure, and a sample response.
