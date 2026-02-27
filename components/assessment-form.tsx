'use client'

import { useState } from 'react'
import { Loader2, CheckCircle2 } from 'lucide-react'
import type { SkillName } from '@/lib/constants'

interface Question {
  question: string
}

export function AssessmentForm({ skill, title }: { skill: SkillName; title: string }) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState<{ score: number; feedback: string; overall: number } | null>(null)

  const generateQuestions = async () => {
    setGenerating(true)
    setResult(null)
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill, count: 3 }),
      })
      const data = await res.json()
      setQuestions(data)
      setAnswers(new Array(data.length).fill(''))
    } catch {
      setQuestions([
        { question: 'Question generation failed. Please describe your understanding of this topic.' },
      ])
      setAnswers([''])
    } finally {
      setGenerating(false)
    }
  }

  const submitAssessment = async () => {
    setLoading(true)
    try {
      const payload = questions.map((q, i) => ({ q: q.question, a: answers[i] || 'No answer' }))
      const res = await fetch('/api/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skill, answers: payload }),
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setResult({ score: 0, feedback: 'Error submitting assessment.', overall: 0 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {skill === 'coding' && 'C programming language assessment. Answer questions about C concepts.'}
        {skill === 'aptitude' && 'Test your logical reasoning, pattern recognition, and quantitative skills.'}
        {skill === 'communication' && 'Evaluate your professional communication and articulation skills.'}
      </p>

      {!questions.length && !result && (
        <button
          onClick={generateQuestions}
          disabled={generating}
          className="mt-4 flex items-center gap-2 rounded border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {generating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {generating ? 'Generating Questions...' : 'Start Assessment'}
        </button>
      )}

      {questions.length > 0 && !result && (
        <div className="mt-4 space-y-4">
          {questions.map((q, i) => (
            <div key={i} className="rounded border border-border bg-card p-3">
              <p className="text-xs font-medium text-card-foreground">
                Q{i + 1}: {q.question}
              </p>
              <textarea
                value={answers[i] || ''}
                onChange={(e) => {
                  const updated = [...answers]
                  updated[i] = e.target.value
                  setAnswers(updated)
                }}
                placeholder="Type your answer here..."
                rows={3}
                className="mt-2 w-full resize-none rounded border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
              />
            </div>
          ))}

          <button
            onClick={submitAssessment}
            disabled={loading || answers.every((a) => !a.trim())}
            className="flex items-center gap-2 rounded border border-border bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? 'Evaluating...' : 'Submit Assessment'}
          </button>
        </div>
      )}

      {result && (
        <div className="mt-4 rounded border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-chart-2" />
            <span className="text-sm font-semibold text-card-foreground">Assessment Complete</span>
          </div>
          <div className="mt-3 flex gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-chart-1">{result.score}</p>
              <p className="text-[10px] text-muted-foreground">{title} Score</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{result.overall}</p>
              <p className="text-[10px] text-muted-foreground">Overall</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{result.feedback}</p>
          <button
            onClick={() => {
              setQuestions([])
              setAnswers([])
              setResult(null)
            }}
            className="mt-3 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            Retake Assessment
          </button>
        </div>
      )}
    </div>
  )
}
