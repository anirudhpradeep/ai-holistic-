'use client'

import { useState, useEffect } from 'react'
import useSWR from 'swr'
import { Loader2, Save, Check } from 'lucide-react'

const fetcher = (u: string) => fetch(u).then((r) => r.json())

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export function PracticeContent() {
  const { data: savedData, isLoading: loadingData } = useSWR<{ content: string; url: string }>('/api/practice', fetcher, { revalidateOnFocus: false })
  const [url, setUrl] = useState('')
  const [code, setCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (savedData && !initialized) {
      setUrl(savedData.url || '')
      setCode(savedData.content || '')
      setInitialized(true)
    }
  }, [savedData, initialized])

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: code, url }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      // silent fail
    } finally {
      setSaving(false)
    }
  }

  const videoId = extractYouTubeId(url)

  if (loadingData) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Learning &amp; Practice</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Paste a YouTube link and write C code or notes side by side.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 rounded border border-border bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : saved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? 'Saving...' : saved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="mt-3">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste YouTube URL here..."
          className="w-full rounded border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-1 gap-3 overflow-hidden">
        <div className="flex-1 overflow-hidden rounded border border-border bg-card">
          {videoId ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube video"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
              Paste a valid YouTube URL to see the video here
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-hidden rounded border border-border">
          <div className="flex items-center border-b border-border bg-secondary px-3 py-1.5">
            <span className="text-[10px] font-medium text-secondary-foreground">Editor - C / Text</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={`// Write your C code or notes here\n#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}`}
            className="flex-1 resize-none bg-background p-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}
