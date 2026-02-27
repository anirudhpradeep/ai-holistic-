'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'
import { PERSONA_OPTIONS, PRESSURE_OPTIONS } from '@/lib/constants'

interface InterviewResult {
  score: number
  feedback: string
  improvements: string[]
  overall: number
}

export function InterviewEngine() {
  const [persona, setPersona] = useState<string>('Friendly')
  const [pressure, setPressure] = useState<string>('Low')
  const [questions, setQuestions] = useState<Array<{ question: string }>>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<InterviewResult | null>(null)

  const startInterview = async () => {
    setGenerating(true)
    setResult(null)
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill: 'interview', count: 3 }),
      })
      const data = await res.json()
      setQuestions(data)
      setAnswers(new Array(data.length).fill(''))
    } catch {
      setQuestions([{ question: 'Tell me about yourself and your technical background.' }])
      setAnswers([''])
    } finally {
      setGenerating(false)
    }
  }

  const submitInterview = async () => {
    setLoading(true)
    try {
      const payload = questions.map((q, i) => ({ q: q.question, a: answers[i] || 'No answer' }))
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona, pressure, responses: payload }),
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setResult({ score: 0, feedback: 'Error during interview evaluation.', improvements: [], overall: 0 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-lg font-semibold">Mock Interview</h1>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Simulated interview session. Choose your settings and answer the questions.
      </p>

      {!questions.length && !result && (
        <div className="mt-4 space-y-3">
          <div className="flex gap-4">
            <div>
              <label className="text-xs font-medium text-foreground">Interviewer Persona</label>
              <div className="mt-1 flex gap-1.5">
                {PERSONA_OPTIONS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPersona(p)}
                    className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                      persona === p
                        ? 'border-ring bg-primary text-primary-foreground'
                        : 'border-border bg-card text-card-foreground hover:bg-accent'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Pressure Level</label>
              <div className="mt-1 flex gap-1.5">
                {PRESSURE_OPTIONS.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPressure(p)}
                    className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                      pressure === p
                        ? 'border-ring bg-primary text-primary-foreground'
                        : 'border-border bg-card text-card-foreground hover:bg-accent'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={startInterview}
            disabled={generating}
            className="flex items-center gap-2 rounded border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {generating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {generating ? 'Preparing Interview...' : 'Start Interview'}
          </button>
        </div>
      )}

      {questions.length > 0 && !result && (
        <div className="mt-4 space-y-4">
          <div className="flex gap-2 text-xs text-muted-foreground">
            <span className="rounded bg-secondary px-2 py-0.5">{persona}</span>
            <span className="rounded bg-secondary px-2 py-0.5">{pressure} pressure</span>
          </div>

          {questions.map((q, i) => (
            <div key={i} className="rounded border border-border bg-card p-3">
              <p className="text-xs font-medium text-card-foreground">
                Interviewer: {q.question}
              </p>
              <textarea
                value={answers[i] || ''}
                onChange={(e) => {
                  const updated = [...answers]
                  updated[i] = e.target.value
                  setAnswers(updated)
                }}
                placeholder="Your response..."
                rows={3}
                className="mt-2 w-full resize-none rounded border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
              />
            </div>
          ))}

          <button
            onClick={submitInterview}
            disabled={loading || answers.every((a) => !a.trim())}
            className="flex items-center gap-2 rounded border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? 'Evaluating...' : 'Submit Responses'}
          </button>
        </div>
      )}

      {result && (
        <div className="mt-4 rounded border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-chart-2" />
            <span className="text-sm font-semibold text-card-foreground">Interview Complete</span>
          </div>
          <div className="mt-3 flex gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-4">{result.score}</p>
              <p className="text-[10px] text-muted-foreground">Communication</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{result.overall}</p>
              <p className="text-[10px] text-muted-foreground">Overall</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{result.feedback}</p>

          {result.improvements.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-card-foreground">Improvement Suggestions</p>
              <ul className="mt-1 space-y-0.5">
                {result.improvements.map((item, i) => (
                  <li key={i} className="text-xs text-muted-foreground leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={() => {
              setQuestions([])
              setAnswers([])
              setResult(null)
            }}
            className="mt-3 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Retry Interview
          </button>
        </div>
      )}
    </div>
  )
}
