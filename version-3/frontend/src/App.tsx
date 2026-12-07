import { useMemo, useState } from 'react'
import { Activity, ArrowRight, BadgeCheck, BookOpen, Check, ChevronRight, CircleHelp, Code2, Flame, Gauge, Lightbulb, LoaderCircle, MessageSquare, RotateCcw, Send, Sparkles, Target, TrendingUp, Users, WandSparkles } from 'lucide-react'
import { evaluateAnswer, generateQuestion, type Difficulty, type Evaluation, type InterviewCategory, type InterviewQuestion, type PriorPerformance } from './api'

const roundOptions: { name: InterviewCategory; detail: string; icon: typeof Code2 }[] = [
  { name: 'Technical', detail: 'Concepts & problem-solving', icon: Code2 },
  { name: 'HR', detail: 'Stories & people skills', icon: Users },
]
const levels: { name: Difficulty; hint: string }[] = [
  { name: 'Beginner', hint: 'Get comfortable' },
  { name: 'Intermediate', hint: 'Build your fluency' },
  { name: 'Advanced', hint: 'Go deeper' },
]
const topicExamples: Record<InterviewCategory, string[]> = {
  Technical: ['Data structures', 'API design', 'SQL optimization', 'Debugging'],
  HR: ['Teamwork', 'Conflict resolution', 'Leadership', 'Learning from a mistake'],
}
const criterionLabels = [
  { key: 'correctness', label: 'Correctness', note: 'Accuracy & relevance', icon: BadgeCheck },
  { key: 'clarity', label: 'Clarity', note: 'Structure & communication', icon: MessageSquare },
  { key: 'completeness', label: 'Completeness', note: 'Coverage & supporting detail', icon: Target },
] as const

export default function App() {
  const [category, setCategory] = useState<InterviewCategory>('Technical')
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate')
  const [topic, setTopic] = useState('')
  const [question, setQuestion] = useState<InterviewQuestion | null>(null)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [history, setHistory] = useState<Evaluation[]>([])
  const [loading, setLoading] = useState<'question' | 'evaluation' | null>(null)
  const [error, setError] = useState('')

  const average = useMemo(() => history.length ? (history.reduce((sum, item) => sum + item.score_out_of_10, 0) / history.length).toFixed(1) : '—', [history])
  const bestScore = useMemo(() => history.length ? Math.max(...history.map((item) => item.score_out_of_10)) : null, [history])

  const createQuestion = async (previousPerformance?: PriorPerformance) => {
    if (topic.trim().length < 2) {
      setError('Add a topic first to make your question specific.')
      return
    }
    setError('')
    setLoading('question')
    try {
      const next = await generateQuestion({
        category,
        difficulty,
        topic: topic.trim(),
        ...(previousPerformance ? { previous_performance: previousPerformance } : {}),
      })
      setQuestion(next)
      setAnswer('')
      setEvaluation(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not create a question. Try again.')
    } finally {
      setLoading(null)
    }
  }

  const submitAnswer = async () => {
    if (!question || answer.trim().length < 10) {
      setError('Write at least 10 characters before you submit your answer.')
      return
    }
    setError('')
    setLoading('evaluation')
    try {
      const result = await evaluateAnswer({ ...question, answer: answer.trim() })
      setEvaluation(result)
      setHistory((previous) => [...previous, result])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not evaluate your answer. Try again.')
    } finally {
      setLoading(null)
    }
  }

  const resetRound = () => {
    setQuestion(null)
    setAnswer('')
    setEvaluation(null)
    setError('')
  }

  const nextQuestion = () => {
    if (!evaluation) return
    void createQuestion({
      score_out_of_10: evaluation.score_out_of_10,
      criteria: [
        { name: 'correctness', score: evaluation.correctness.score },
        { name: 'clarity', score: evaluation.clarity.score },
        { name: 'completeness', score: evaluation.completeness.score },
      ],
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    })
  }

  return (
    <div className="orbit-shell">
      <aside className="sidebar">
        <a className="logo" href="#home"><span className="logo-mark"><WandSparkles size={16} /></span><span>orbit<span className="logo-period">.</span></span><span className="version-tag">03</span></a>
        <div className="side-label">YOUR WORKSPACE</div>
        <a className="side-link active" href="#practice"><Activity size={15} /> Practice studio <span className="side-active-dot" /></a>
        <div className="side-label progress-label">YOUR PROGRESS</div>
        <div className="progress-card"><div className="progress-card-top"><span className="progress-icon"><TrendingUp size={14} /></span><span className="session-total">{String(history.length).padStart(2, '0')} rounds</span></div><b>{average}<small>{history.length ? ' / 10 avg' : ' avg score'}</small></b><div className="mini-track"><i style={{ width: `${history.length ? Number(average) * 10 : 0}%` }} /></div><div className="progress-bottom"><span>{history.length ? 'Keep your streak going' : 'Your first score is waiting'}</span><Flame size={13} /></div></div>
        <div className="side-label">SESSION NOTES</div>
        <div className="note-item"><span className="note-index">01</span><span>Correctness</span><small>/10</small></div>
        <div className="note-item"><span className="note-index">02</span><span>Clarity</span><small>/10</small></div>
        <div className="note-item"><span className="note-index">03</span><span>Completeness</span><small>/10</small></div>
        <div className="sidebar-bottom"><span className="online-dot" /> AI coach ready <span className="model-pill">GROQ</span></div>
      </aside>

      <main className="main-area" id="home">
        <header className="topline"><div className="crumb">Interview prep <ChevronRight size={13} /> <strong>Practice studio</strong></div><div className="topline-right"><span className="privacy-tag"><span /> PRIVATE SESSION</span><span className="user-initial">S</span></div></header>
        <div className="content-wrap">
          <section className="welcome-row"><div><div className="welcome-kicker"><span /> THE NEXT ROUND IS YOURS</div><h1>Make every answer <span>count.</span></h1><p>Practice one question at a time. Your feedback will shape what comes next.</p></div><div className="streak-card"><span className="streak-mark"><Flame size={18} /></span><span><b>{bestScore === null ? 'Start your streak' : `Best score ${bestScore}/10`}</b><small>{bestScore === null ? 'Your first round is one click away' : `${history.length} practice ${history.length === 1 ? 'round' : 'rounds'} complete`}</small></span></div></section>

          <section className="studio-grid" id="practice">
            <div className="setup-card">
              <div className="card-header"><div><span className="eyebrow">PRACTICE SETUP</span><h2>Choose your focus</h2></div><span className="setup-counter"><span>01</span> / 03</span></div>
              <div className="setup-group"><div className="group-title"><span>01</span><div><b>Interview category</b><small>Pick the round you want to prepare for.</small></div></div><div className="round-grid">{roundOptions.map(({ name, detail, icon: Icon }) => <button key={name} type="button" className={`round-option ${category === name ? 'selected' : ''}`} onClick={() => { if (category !== name) { setCategory(name); setTopic(''); resetRound() } }} aria-pressed={category === name}><span className={`round-symbol ${name.toLowerCase()}`}><Icon size={17} /></span><span className="round-copy"><b>{name}</b><small>{detail}</small></span><span className="round-check">{category === name && <Check size={11} />}</span></button>)}</div></div>
              <div className="setup-group difficulty-group"><div className="group-title"><span>02</span><div><b>Difficulty level</b><small>Questions matched to your current stretch.</small></div></div><div className="difficulty-grid">{levels.map(({ name, hint }, index) => <button key={name} type="button" className={`difficulty-option ${difficulty === name ? 'selected' : ''}`} onClick={() => { if (difficulty !== name) { setDifficulty(name); resetRound() } }} aria-pressed={difficulty === name}><span className={`difficulty-bars bars-${index}`}><i /><i /><i /></span><b>{name}</b><small>{hint}</small><span className="difficulty-radio">{difficulty === name && <i />}</span></button>)}</div></div>
              <div className="setup-group topic-group"><div className="group-title"><span>03</span><div><b>What are we practicing?</b><small>A topic helps your AI coach get precise.</small></div></div><label className="topic-input"><BookOpen size={16} /><input value={topic} onChange={(event) => { setTopic(event.target.value); if (question || evaluation) resetRound() }} onKeyDown={(event) => { if (event.key === 'Enter' && !loading) void createQuestion() }} placeholder={category === 'Technical' ? 'e.g. recursion, system design, Python...' : 'e.g. collaboration, resilience, leadership...'} maxLength={120} /><span>{topic.length}/120</span></label><div className="topic-suggestions"><span>QUICK PICKS</span>{topicExamples[category].map((example) => <button key={example} type="button" onClick={() => { setTopic(example); if (question || evaluation) resetRound() }}>{example}<ChevronRight size={11} /></button>)}</div></div>
              {error && <div className="error-message" role="alert"><CircleHelp size={15} /><span>{error}</span></div>}
              <button type="button" className="generate-cta" onClick={() => void createQuestion()} disabled={loading !== null}>{loading === 'question' ? <><LoaderCircle className="spin" size={16} /> Adapting your next question...</> : <><Sparkles size={16} /> {evaluation ? 'Generate another question' : 'Generate my question'} <ArrowRight size={15} /></>}</button><p className="safe-note"><span /> Private practice. Your answers aren’t saved after you leave.</p>
            </div>

            <aside className="score-guide"><div className="guide-top"><span className="guide-badge"><Gauge size={14} /> YOUR SCORECARD</span><span className="guide-spark">✳</span></div><h2>Three signals.<br /><span>One stronger answer.</span></h2><p className="guide-intro">Every response gets a clear, evidence-based score out of 10 across:</p><div className="dimension-list">{criterionLabels.map(({ key, label, note, icon: Icon }, index) => <div className="dimension" key={key}><span className={`dimension-icon dim-${index}`}><Icon size={15} /></span><span><b>{label}</b><small>{note}</small></span><span className="dimension-max">/10</span></div>)}</div><div className="adapt-note"><span><Sparkles size={14} /></span><p><b>Practice that learns with you</b><br />Your next question targets the skill that needs the most attention.</p></div><div className="guide-footer"><BadgeCheck size={14} /> Specific feedback, never generic grades.</div></aside>
          </section>

          {(question || loading === 'question') && <section className="practice-session" aria-live="polite"><div className="session-title"><div><span className="eyebrow">YOUR INTERVIEW ROUND</span><h2>Question on the table.</h2></div>{question && <button className="reset-button" type="button" onClick={resetRound}><RotateCcw size={13} /> Reset</button>}</div><div className="question-card"><div className="question-meta"><span className="question-label"><span /> QUESTION <i>·</i> {question?.category ?? category}</span><div className="question-tags"><span>{question?.difficulty ?? difficulty}</span><span>{question?.topic ?? topic}</span></div></div>{loading === 'question' ? <div className="loading-line"><LoaderCircle className="spin" size={18} /> Thinking through your practice history...</div> : <><h3>{question?.question}</h3><div className="focus-row"><span className="focus-light"><Lightbulb size={14} /></span><span><b>{question?.adapted_from_previous ? 'Adapted from your last round' : 'Practice focus'}</b><small>{question?.focus_note}</small></span>{question?.adapted_from_previous && <span className="adaptive-pill">ADAPTIVE</span>}</div></>}</div>
            {question && <div className="answer-card"><div className="answer-card-head"><div><span className="eyebrow">YOUR TURN</span><h3>Walk me through your answer.</h3></div><span className="word-count">{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span></div><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={category === 'Technical' ? 'Explain your reasoning, key details, and any trade-offs. Think out loud like you would in a real interview.' : 'Tell the story in your own words. What was happening, what did you do, and what came out of it?'} rows={6} maxLength={10000} disabled={loading !== null} /><div className="answer-actions"><span><Lightbulb size={13} /> Aim for a direct, specific answer. There’s no need to make anything up.</span><button type="button" className="submit-cta" onClick={() => void submitAnswer()} disabled={loading !== null}>{loading === 'evaluation' ? <><LoaderCircle className="spin" size={14} /> Checking your answer...</> : <>Evaluate my answer <Send size={13} /></>}</button></div></div>}
            {evaluation && <div className="result-card"><div className="result-head"><div><span className="eyebrow">ROUND {String(history.length).padStart(2, '0')} · FEEDBACK</span><h3>A score with a reason behind it.</h3></div><div className="score-display"><strong>{evaluation.score_out_of_10}</strong><span>/10</span></div></div><p className="encouragement">{evaluation.encouragement}</p><div className="rubric-list">{criterionLabels.map(({ key, label, note, icon: Icon }) => { const review = evaluation[key]; return <div className="rubric-row" key={key}><span className="rubric-icon"><Icon size={15} /></span><span className="rubric-copy"><span><b>{label}</b><small>{note}</small></span><span className="rubric-meter"><i style={{ width: `${review.score * 10}%` }} /></span><small className="rubric-reason">{review.rationale}</small></span><strong className="rubric-score">{review.score}<small>/10</small></strong></div> })}</div><div className="feedback-columns"><div className="feedback-list strength-list"><h4><span><Check size={13} /></span> Strengths</h4>{evaluation.strengths.map((item, index) => <p key={`${index}-${item}`}><Check size={12} />{item}</p>)}</div><div className="feedback-list improvement-list"><h4><span><Target size={13} /></span> Improvements to try</h4>{evaluation.improvements.map((item, index) => <p key={`${index}-${item}`}><ArrowRight size={12} />{item}</p>)}</div></div><div className="next-step"><span className="next-step-icon"><TrendingUp size={16} /></span><span><b>Your next round is personalized</b><small>Orbit will focus the next question on your feedback.</small></span><button type="button" onClick={nextQuestion} disabled={loading !== null}>{loading === 'question' ? <LoaderCircle className="spin" size={14} /> : <>Next question <ArrowRight size={14} /></>}</button></div></div>}
          </section>}
          <footer className="page-footer"><span className="footer-logo">orbit<span>.</span></span><span>Small practice. Real progress.</span><span className="footer-average">{history.length ? `Session average ${average}/10` : 'Your progress starts here'}</span></footer>
        </div>
      </main>
    </div>
  )
}
