const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8001'

export type InterviewCategory = 'Technical' | 'HR'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface PracticeInput {
  category: InterviewCategory
  difficulty: Difficulty
  topic: string
}

export interface InterviewQuestion extends PracticeInput {
  question: string
  interviewer_intent: string
  suggested_time_minutes: number
}

export interface CriterionScore {
  criterion: string
  score: number
  rationale: string
}

export interface Evaluation {
  overall_score: number
  hiring_signal: string
  summary: string
  criteria: CriterionScore[]
  strengths: string[]
  improvements: string[]
  suggested_structure: string[]
  sample_answer: string
  follow_up_question: string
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
    throw new Error('Can’t reach Interview Lab. Check that the Version 2 API is running on port 8001.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : 'The request could not be completed. Try again.')
  }
  return data as T
}

export function generateQuestion(input: PracticeInput): Promise<InterviewQuestion> {
  return request('/api/questions/generate', input)
}

export function evaluateAnswer(input: InterviewQuestion & { answer: string }): Promise<Evaluation> {
  return request('/api/answers/evaluate', {
    category: input.category,
    difficulty: input.difficulty,
    topic: input.topic,
    question: input.question,
    interviewer_intent: input.interviewer_intent,
    answer: input.answer,
  })
}
