const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8002'

export type InterviewCategory = 'Technical' | 'HR'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type CriterionName = 'correctness' | 'clarity' | 'completeness'

export interface CriterionHistory {
  name: CriterionName
  score: number
}

export interface PriorPerformance {
  score_out_of_10: number
  criteria: CriterionHistory[]
  strengths: string[]
  improvements: string[]
}

export interface PracticeInput {
  category: InterviewCategory
  difficulty: Difficulty
  topic: string
}

export interface GenerateQuestionInput extends PracticeInput {
  previous_performance?: PriorPerformance
}

export interface InterviewQuestion extends PracticeInput {
  question: string
  focus_note: string
  adapted_from_previous: boolean
}

export interface DimensionReview {
  score: number
  rationale: string
}

export interface Evaluation extends PriorPerformance {
  correctness: DimensionReview
  clarity: DimensionReview
  completeness: DimensionReview
  encouragement: string
}

export async function generateQuestion(input: GenerateQuestionInput): Promise<InterviewQuestion> {
  return request('/api/questions/generate', input)
}

export async function evaluateAnswer(input: InterviewQuestion & { answer: string }): Promise<Evaluation> {
  return request('/api/answers/evaluate', {
    category: input.category,
    difficulty: input.difficulty,
    topic: input.topic,
    question: input.question,
    answer: input.answer,
  })
}

async function request<T>(path: string, body: unknown): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Can’t reach Orbit. Check that the Version 3 API is running on port 8002.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : 'The request could not be completed. Try again.')
  }
  return data as T
}
