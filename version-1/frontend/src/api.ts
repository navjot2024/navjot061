const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface PracticeInput {
  category: string
  difficulty: Difficulty
  topic: string
}

export interface InterviewQuestion extends PracticeInput {
  question: string
}

export interface Evaluation {
  score: number
  summary: string
  strengths: string[]
  improvements: string[]
  sample_answer: string
}

async function request<T>(path: string, body?: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Can’t reach the API. Make sure the FastAPI server is running on port 8000.')
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : 'Something went wrong. Please try again.')
  }
  return data as T
}

export function generateQuestion(input: PracticeInput): Promise<InterviewQuestion> {
  return request('/api/questions/generate', input)
}

export function evaluateAnswer(input: InterviewQuestion & { answer: string }): Promise<Evaluation> {
  return request('/api/answers/evaluate', input)
}
