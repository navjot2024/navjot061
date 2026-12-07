import { useState } from 'react'
import { ArrowDown, ArrowRight, Award, BookOpen, Check, ChevronDown, CircleHelp, Clock3, Code2, Flame, Lightbulb, LoaderCircle, MessageSquareText, RotateCcw, Send, Sparkles, Target, WandSparkles } from 'lucide-react'
import { evaluateAnswer, generateQuestion, type Difficulty, type Evaluation, type InterviewQuestion } from './api'

const categories = [
  { name: 'Technical', icon: Code2, note: 'Skills & problem-solving' },
  { name: 'Behavioral', icon: MessageSquareText, note: 'Stories & experience' },
  { name: 'HR & culture', icon: Sparkles, note: 'Values & fit' },
  { name: 'Product & case', icon: Target, note: 'Strategy & thinking' },
]
const difficulties: { name: Difficulty; hint: string }[] = [
  { name: 'Beginner', hint: 'Build confidence' },
  { name: 'Intermediate', hint: 'Real-world practice' },
  { name: 'Advanced', hint: 'Push your limits' },
]
const suggestions = ['React hooks', 'Leadership', 'SQL joins', 'Conflict resolution']

export default function App() {
  const [category, setCategory] = useState('Technical')
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate')
  const [topic, setTopic] = useState('')
  const [question, setQuestion] = useState<InterviewQuestion | null>(null)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [loading, setLoading] = useState<'question' | 'evaluation' | null>(null)
  const [error, setError] = useState('')

  const startPractice = async () => {
    if (topic.trim().length < 2) {
      setError('Add a topic so your question can be tailored to you.')
      return
    }
    setError('')
    setEvaluation(null)
    setAnswer('')
    setQuestion(null)
    setLoading('question')
    try {
      setQuestion(await generateQuestion({ category, difficulty, topic: topic.trim() }))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not create a question. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const submitAnswer = async () => {
    if (!question || answer.trim().length < 10) {
      setError('Write at least a couple of sentences before you submit your answer.')
      return
    }
    setError('')
    setLoading('evaluation')
    try {
      setEvaluation(await evaluateAnswer({ ...question, answer: answer.trim() }))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not evaluate your answer. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const resetPractice = () => {
    setQuestion(null)
    setAnswer('')
    setEvaluation(null)
    setError('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Prepwise home">
          <span className="brand-mark"><WandSparkles size={19} /></span>
          <span>prepwise<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="version-pill"><span className="live-dot" /> V1 · AI interview coach</span>
          <button className="avatar" aria-label="Student profile">S</button>
        </div>
      </header>

      <main id="home" className="page-wrap">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT OPPORTUNITY STARTS HERE</div>
            <h1>Show up ready.<br /><span>Stand out naturally.</span></h1>
            <p className="hero-description">A little practice goes a long way. Get a question, share your answer, and get thoughtful feedback from your personal AI coach.</p>
            <div className="hero-trust">
              <div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span className="stack-plus">+</span></div>
              <span>Made for students, <strong>built for your next big moment.</strong></span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="art-glow" />
            <div className="art-card"><div className="art-card-top"><span className="art-icon"><Sparkles size={16} /></span><span>YOUR POTENTIAL</span><span className="art-menu">···</span></div><div className="art-stat">100<span>%</span></div><div className="art-caption">starts with one answer</div><div className="art-progress"><i /></div><div className="art-footer"><span><Flame size={14} /> Keep your momentum</span><ArrowRight size={15} /></div></div>
            <span className="float-chip chip-top"><Sparkles size={14} /> A better you, every round</span>
            <span className="float-chip chip-bottom"><span className="chip-check"><Check size={12} /></span> Practice makes progress</span>
            <span className="art-sparkle sparkle-a">✳</span><span className="art-sparkle sparkle-b">✦</span>
          </div>
        </section>

        <section className="workspace" aria-label="Interview practice setup">
          <div className="setup-panel">
            <div className="section-heading">
              <div><span className="step-label">LET’S SET YOU UP</span><h2>Your practice, your way.</h2><p>Choose what you want to work on today.</p></div>
              <span className="step-count"><span>01</span> / 03</span>
            </div>

            <div className="field-block">
              <div className="field-title"><span className="field-number">1</span><div><h3>Pick a category</h3><p>What kind of interview are you preparing for?</p></div></div>
              <div className="category-grid">
                {categories.map(({ name, icon: Icon, note }) => <button key={name} type="button" className={`category-card ${category === name ? 'selected' : ''}`} onClick={() => setCategory(name)} aria-pressed={category === name}><span className="category-icon"><Icon size={18} /></span><span className="category-name">{name}</span><span className="category-note">{note}</span>{category === name && <span className="selected-check"><Check size={11} /></span>}</button>)}
              </div>
            </div>

            <div className="field-block difficulty-block">
              <div className="field-title"><span className="field-number">2</span><div><h3>Choose your level</h3><p>We’ll match the challenge to you.</p></div></div>
              <div className="difficulty-list">
                {difficulties.map((item, index) => <button key={item.name} type="button" className={`difficulty-option ${difficulty === item.name ? 'active' : ''}`} onClick={() => setDifficulty(item.name)} aria-pressed={difficulty === item.name}><span className={`difficulty-icon level-${index}`}><span /><span /><span /></span><span className="difficulty-label"><strong>{item.name}</strong><small>{item.hint}</small></span><span className="radio-indicator">{difficulty === item.name && <span />}</span></button>)}
              </div>
            </div>

            <div className="field-block topic-block">
              <div className="field-title"><span className="field-number">3</span><div><h3>Name your topic</h3><p>Get specific — it makes all the difference.</p></div></div>
              <label className="topic-input-wrap"><BookOpen size={17} /><input value={topic} onChange={(event) => setTopic(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !loading) void startPractice() }} placeholder="e.g. data structures, teamwork, product sense..." maxLength={120} /><span className="input-hint">{topic.length}/120</span></label>
              <div className="suggestions"><span>TRY</span>{suggestions.map((idea) => <button key={idea} type="button" onClick={() => setTopic(idea)}>{idea}<ArrowRight size={11} /></button>)}</div>
            </div>

            {error && <div className="error-banner" role="alert"><CircleHelp size={16} /><span>{error}</span></div>}
            <button type="button" className="generate-button" onClick={() => void startPractice()} disabled={loading !== null}>{loading === 'question' ? <><LoaderCircle className="spin" size={17} /> Creating your question...</> : <><Sparkles size={17} /> Generate my question <ArrowRight size={16} /></>}</button>
            <div className="privacy-note"><span className="privacy-dot" /> Your practice is private. No account needed.</div>
          </div>

          <aside className="coach-panel">
            <div className="coach-topline"><span className="coach-tag"><span className="coach-status" /> YOUR AI COACH</span><span className="coach-spark">✦</span></div>
            <h2>Small steps.<br />Big confidence.</h2>
            <p className="coach-intro">Your practice session is a safe space to learn, try, and grow. Here’s how we’ll get there:</p>
            <div className="coach-steps">
              <div className={`coach-step ${question ? 'done' : 'current'}`}><span className="coach-step-icon">{question ? <Check size={15} /> : <MessageSquareText size={15} />}</span><div><strong>Get your question</strong><small>Tailored to your goals</small></div><span className="coach-step-num">01</span></div>
              <div className={`coach-step ${evaluation ? 'done' : question ? 'current' : ''}`}><span className="coach-step-icon">{evaluation ? <Check size={15} /> : <Send size={14} />}</span><div><strong>Share your answer</strong><small>Take your time, be yourself</small></div><span className="coach-step-num">02</span></div>
              <div className={`coach-step ${evaluation ? 'current' : ''}`}><span className="coach-step-icon">{evaluation ? <Award size={15} /> : <Lightbulb size={15} />}</span><div><strong>Grow with feedback</strong><small>Clear, kind, and actionable</small></div><span className="coach-step-num">03</span></div>
            </div>
            <div className="coach-tip"><span className="tip-icon"><Lightbulb size={16} /></span><p><strong>A little tip</strong><br />For behavioral questions, try the STAR method: Situation, Task, Action, Result.</p></div>
            <div className="coach-footer"><Clock3 size={14} /><span>Just you, your goals, and a few minutes.</span></div>
          </aside>
        </section>

        {(question || loading === 'question') && <section className="practice-section" aria-live="polite">
          <div className="practice-heading"><div><span className="step-label">YOUR PRACTICE SESSION</span><h2>Let’s make this count.</h2></div>{question && <button className="text-button" type="button" onClick={resetPractice}><RotateCcw size={14} /> Start over</button>}</div>
          <div className="question-card">
            <div className="question-meta"><span className="question-label"><Sparkles size={14} /> YOUR QUESTION</span><div className="question-tags"><span>{question?.category ?? category}</span><span>{question?.difficulty ?? difficulty}</span><span>{question?.topic ?? topic}</span></div></div>
            {loading === 'question' ? <div className="loading-question"><LoaderCircle className="spin" size={20} /><span>Thinking up a great question for you...</span></div> : <><h3>{question?.question}</h3><div className="question-nudge"><span>Take a breath. You’ve got this.</span><ArrowDown size={15} /></div></>}
          </div>
          {question && <div className="answer-card"><div className="answer-heading"><div><span className="step-label">YOUR TURN</span><h3>How would you answer?</h3></div><span className="answer-counter">{answer.length} / 10,000</span></div><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Take your time and write it just like you’d say it in the room. There’s no perfect answer — this is how you learn." maxLength={10000} rows={6} disabled={loading !== null} /><div className="answer-footer"><span><Lightbulb size={14} /> Aim for a clear, specific answer. Around 3–5 sentences is a great start.</span><button type="button" className="submit-button" onClick={() => void submitAnswer()} disabled={loading !== null}>{loading === 'evaluation' ? <><LoaderCircle className="spin" size={16} /> Reviewing...</> : <>Get my feedback <ArrowRight size={15} /></>}</button></div></div>}
          {evaluation && <div className="evaluation-card"><div className="evaluation-heading"><div><span className="step-label">YOUR FEEDBACK</span><h3>Look how far you’ve come.</h3></div><div className="score-badge"><strong>{evaluation.score}</strong><span>/100</span></div></div><p className="evaluation-summary">{evaluation.summary}</p><div className="feedback-columns"><div className="feedback-list positive"><h4><span className="feedback-icon"><Check size={14} /></span> What you did well</h4>{evaluation.strengths.map((item, index) => <p key={`${index}-${item}`}><Check size={14} />{item}</p>)}</div><div className="feedback-list improve"><h4><span className="feedback-icon"><Lightbulb size={14} /></span> Room to grow</h4>{evaluation.improvements.map((item, index) => <p key={`${index}-${item}`}><ArrowRight size={14} />{item}</p>)}</div></div><div className="sample-answer"><span className="step-label">A SAMPLE TO LEARN FROM</span><p>{evaluation.sample_answer}</p></div><button type="button" className="generate-button again-button" onClick={() => void startPractice()} disabled={loading !== null}><RotateCcw size={15} /> Practice another question</button></div>}
        </section>}

        <footer className="page-footer"><span>prepwise<span className="brand-period">.</span></span><span>Made for the moments that matter.</span><a href="#home">Back to top <ChevronDown size={13} className="footer-arrow" /></a></footer>
      </main>
    </div>
  )
}
