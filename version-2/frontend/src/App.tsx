import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Brain, BriefcaseBusiness, Check, ChevronRight, CircleHelp, CodeXml, Compass, FileText, Lightbulb, LoaderCircle, MessageCircle, RotateCcw, Send, Sparkles, Target, Timer, TrendingUp } from 'lucide-react'
import { evaluateAnswer, generateQuestion, type Difficulty, type Evaluation, type InterviewCategory, type InterviewQuestion } from './api'

const categories: { title: InterviewCategory; detail: string; icon: typeof CodeXml }[] = [
  { title: 'Technical', detail: 'Engineering, data & problem-solving', icon: CodeXml },
  { title: 'HR', detail: 'Behavioral, teamwork & culture', icon: BriefcaseBusiness },
]
const levels: { title: Difficulty; description: string }[] = [
  { title: 'Beginner', description: 'Build your foundations' },
  { title: 'Intermediate', description: 'Practice real scenarios' },
  { title: 'Advanced', description: 'Show depth & judgment' },
]
const samples: Record<InterviewCategory, string[]> = {
  Technical: ['REST API design', 'Data structures', 'Database indexing', 'System design'],
  HR: ['Team conflict', 'Leadership', 'A difficult decision', 'Learning from failure'],
}

export default function App() {
  const [category, setCategory] = useState<InterviewCategory>('Technical')
  const [difficulty, setDifficulty] = useState<Difficulty>('Intermediate')
  const [topic, setTopic] = useState('')
  const [question, setQuestion] = useState<InterviewQuestion | null>(null)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
  const [loading, setLoading] = useState<'question' | 'evaluation' | null>(null)
  const [error, setError] = useState('')

  const createQuestion = async () => {
    if (topic.trim().length < 2) {
      setError('Add a topic first so your interviewer can make this question relevant.')
      return
    }
    setError('')
    setEvaluation(null)
    setQuestion(null)
    setAnswer('')
    setLoading('question')
    try {
      const next = await generateQuestion({ category, difficulty, topic: topic.trim() })
      setQuestion(next)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not generate a question. Try again.')
    } finally {
      setLoading(null)
    }
  }

  const submitAnswer = async () => {
    if (!question || answer.trim().length < 10) {
      setError('Write a little more before submitting — at least 10 characters.')
      return
    }
    setError('')
    setLoading('evaluation')
    try {
      setEvaluation(await evaluateAnswer({ ...question, answer: answer.trim() }))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not evaluate your answer. Try again.')
    } finally {
      setLoading(null)
    }
  }

  const startOver = () => {
    setQuestion(null)
    setAnswer('')
    setEvaluation(null)
    setError('')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Interview Lab home"><span className="brand-icon"><Sparkles size={17} /></span><span>interview<span className="brand-light">lab</span></span><span className="edition">V2</span></a>
        <nav className="top-nav"><a className="nav-active" href="#practice">Practice</a><a href="#method">How it works</a></nav>
        <div className="top-right"><span className="secure-label"><span /> PRIVATE SESSION</span><span className="profile-chip">S</span></div>
      </header>

      <main id="home" className="main-wrap">
        <section className="intro" id="practice">
          <div className="intro-text"><div className="kicker"><span className="kicker-line" /> THE INTERVIEW ROOM IS YOURS</div><h1>Practice with purpose.<br /><span>Leave a lasting impression.</span></h1><p>Meet your AI interviewer. Choose your round, work through a real question, and get feedback with the detail an experienced interviewer would give.</p><div className="intro-points"><span><BadgeCheck size={15} /> Real interviewer perspective</span><span><BadgeCheck size={15} /> Feedback you can use</span></div></div>
          <div className="intro-art" aria-hidden="true"><div className="art-backdrop" /><div className="art-circle circle-one" /><div className="art-circle circle-two" /><div className="art-sheet"><div className="sheet-head"><span className="sheet-stamp"><Sparkles size={14} /></span><span>INTERVIEWER’S NOTE</span><span className="sheet-dots">···</span></div><div className="sheet-lines"><i /><i /><i /><i /></div><div className="sheet-grade"><span className="grade-ring"><Check size={13} /></span><span><b>Thoughtful feedback</b><small>built around your answer</small></span><ArrowUpRight size={15} /></div></div><span className="art-float float-one"><Brain size={14} /> Think out loud</span><span className="art-float float-two"><TrendingUp size={14} /> Grow every round</span><span className="art-star star-one">✳</span><span className="art-star star-two">✦</span></div>
        </section>

        <section className="main-grid">
          <div className="config-card">
            <div className="config-head"><div><span className="overline">DESIGN YOUR ROUND</span><h2>Let’s get specific.</h2><p>A little context makes a much better interview.</p></div><span className="config-status"><span /> SESSION READY</span></div>
            <div className="form-section"><div className="form-title"><span className="form-index">01</span><div><h3>Choose your interview round</h3><p>Who’s across the table today?</p></div></div><div className="round-options">{categories.map(({ title, detail, icon: Icon }) => <button type="button" className={`round-card ${category === title ? 'chosen' : ''}`} key={title} onClick={() => setCategory(title)} aria-pressed={category === title}><span className={`round-icon ${title.toLowerCase()}`}><Icon size={20} /></span><span className="round-info"><b>{title === 'HR' ? 'HR & Behavioral' : 'Technical'}</b><small>{detail}</small></span><span className="selection-mark">{category === title && <Check size={13} />}</span></button>)}</div></div>
            <div className="form-section level-section"><div className="form-title"><span className="form-index">02</span><div><h3>Set the difficulty</h3><p>Choose the level you want to stretch into.</p></div></div><div className="level-options">{levels.map(({ title, description }, index) => <button key={title} type="button" className={`level-card ${difficulty === title ? 'chosen' : ''}`} onClick={() => setDifficulty(title)} aria-pressed={difficulty === title}><span className={`level-meter meter-${index}`}><i /><i /><i /></span><b>{title}</b><small>{description}</small><span className="level-radio">{difficulty === title && <i />}</span></button>)}</div></div>
            <div className="form-section topic-section"><div className="form-title"><span className="form-index">03</span><div><h3>What topic should we focus on?</h3><p>One skill, scenario, or subject is plenty.</p></div></div><label className="topic-field"><Target size={17} /><input value={topic} onChange={(event) => setTopic(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !loading) void createQuestion() }} placeholder={category === 'Technical' ? 'e.g. caching, Python, API design...' : 'e.g. handling disagreement, teamwork...'} maxLength={120} /><span>{topic.length}/120</span></label><div className="topic-ideas"><span>IDEAS</span>{samples[category].map((idea) => <button key={idea} type="button" onClick={() => setTopic(idea)}>{idea}<ChevronRight size={12} /></button>)}</div></div>
            {error && <div className="alert" role="alert"><CircleHelp size={15} /><span>{error}</span></div>}
            <button type="button" className="primary-button" onClick={() => void createQuestion()} disabled={loading !== null}>{loading === 'question' ? <><LoaderCircle className="spin" size={17} /> Your interviewer is preparing...</> : <><Sparkles size={16} /> Generate my question <ArrowRight size={16} /></>}</button><p className="privacy-copy"><span /> Your session stays private. No account needed.</p>
          </div>

          <aside className="interviewer-card" id="method"><div className="interviewer-top"><span className="interviewer-badge"><span /> MEET YOUR INTERVIEWER</span><span className="interviewer-decoration">✳</span></div><div className="interviewer-avatar"><span><MessageCircle size={23} /></span><i /></div><h2>Curious, fair,<br />and in your corner.</h2><p className="interviewer-description">I’ll ask the kind of questions real interviewers ask — and help you see your answers from their side of the table.</p><div className="promise-list"><div><span className="promise-icon"><Target size={15} /></span><span><b>Relevant questions</b><small>Tailored to your round & topic</small></span></div><div><span className="promise-icon"><FileText size={15} /></span><span><b>Specific evaluation</b><small>Scored against clear criteria</small></span></div><div><span className="promise-icon"><Compass size={15} /></span><span><b>Actionable next steps</b><small>Know what to practice next</small></span></div></div><div className="criteria-callout"><span className="callout-icon"><Lightbulb size={15} /></span><p><b>What I listen for</b><br />Technical: correctness, reasoning & trade-offs. HR: ownership, story structure & reflection.</p></div><div className="interviewer-foot"><Timer size={14} /><span>No rush. Take a moment to think.</span></div></aside>
        </section>

        {(question || loading === 'question') && <section className="session-section" aria-live="polite"><div className="session-heading"><div><span className="overline">LIVE PRACTICE</span><h2>Take the floor.</h2></div>{question && <button className="quiet-button" type="button" onClick={startOver}><RotateCcw size={14} /> Reset round</button>}</div><div className="question-panel"><div className="question-bar"><span className="question-label"><span /> THE QUESTION</span><div className="question-pills"><span>{question?.category ?? category}</span><span>{question?.difficulty ?? difficulty}</span><span>{question?.topic ?? topic}</span></div></div>{loading === 'question' ? <div className="pending"><LoaderCircle className="spin" size={19} /> Your interviewer is preparing a thoughtful question...</div> : <><h3>{question?.question}</h3><div className="question-context"><span><Lightbulb size={14} /><b>Interviewer’s lens</b> {question?.interviewer_intent}</span><span className="time-pill"><Timer size={13} /> ~{question?.suggested_time_minutes} min</span></div></>}</div>
          {question && <div className="answer-panel"><div className="answer-title"><div><span className="overline">YOUR RESPONSE</span><h3>Answer as if we’re in the room.</h3></div><span className="word-count">{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span></div><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={category === 'HR' ? 'Set the scene, explain what you did, and share what happened. Be specific and keep it true to you.' : 'Talk through your approach, assumptions, and trade-offs. Explain your reasoning as you would to an interviewer.'} rows={6} maxLength={12000} disabled={loading !== null} /><div className="answer-actions"><span><Lightbulb size={14} /> Clear reasoning matters more than a perfect answer.</span><button type="button" className="submit-button" onClick={() => void submitAnswer()} disabled={loading !== null}>{loading === 'evaluation' ? <><LoaderCircle className="spin" size={15} /> Reviewing your answer...</> : <>Submit for evaluation <Send size={14} /></>}</button></div></div>}
          {evaluation && <div className="evaluation-panel"><div className="evaluation-header"><div><span className="overline">INTERVIEWER DEBRIEF</span><h3>A clear-eyed look at your answer.</h3></div><div className="overall-score"><strong>{evaluation.overall_score}</strong><span>/100</span></div></div><div className="signal-row"><span className="signal-dot" />{evaluation.hiring_signal}<span className="signal-note">Practice score · not a hiring decision</span></div><p className="evaluation-summary">{evaluation.summary}</p><div className="criteria-title"><span><Target size={15} /> Evaluation breakdown</span><small>Score & evidence for each dimension</small></div><div className="criteria-grid">{evaluation.criteria.map((item, index) => <div className="criterion" key={`${item.criterion}-${index}`}><div className="criterion-top"><b>{item.criterion}</b><strong>{item.score}<small>/100</small></strong></div><div className="score-track"><i style={{ width: `${item.score}%` }} /></div><p>{item.rationale}</p></div>)}</div><div className="feedback-grid"><div className="feedback-box strengths"><h4><span><Check size={14} /></span> Strong signals</h4>{evaluation.strengths.map((item, i) => <p key={`${i}-${item}`}><Check size={13} />{item}</p>)}</div><div className="feedback-box improvements"><h4><span><ArrowUpRight size={14} /></span> Highest-impact improvements</h4>{evaluation.improvements.map((item, i) => <p key={`${i}-${item}`}><ArrowRight size={13} />{item}</p>)}</div></div><div className="structure-box"><div className="structure-heading"><span><Compass size={15} /> A stronger answer, step by step</span></div><ol>{evaluation.suggested_structure.map((item, i) => <li key={`${i}-${item}`}><span>{String(i + 1).padStart(2, '0')}</span>{item}</li>)}</ol></div><div className="sample-box"><span className="overline">EXAMPLE RESPONSE · ADAPT, DON’T MEMORIZE</span><p>{evaluation.sample_answer}</p></div><div className="follow-up"><span className="follow-icon"><MessageCircle size={15} /></span><span><small>A REAL INTERVIEWER MIGHT ASK</small><b>{evaluation.follow_up_question}</b></span></div><button type="button" className="primary-button retry-button" onClick={() => void createQuestion()} disabled={loading !== null}><RotateCcw size={14} /> Try another question <ArrowRight size={15} /></button></div>}
        </section>}
        <footer className="footer"><a className="footer-brand" href="#home">interview<span>lab</span> <small>V2</small></a><span>Practice thoughtfully. Show up confidently.</span><a href="#home">Back to top <ArrowDown className="footer-up" size={13} /></a></footer>
      </main>
    </div>
  )
}
