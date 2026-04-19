'use client'

import { useState } from 'react'

interface TranscriptFormProps {
  onSubmit: (transcript: string, ticker: string) => void
  loading: boolean
}

export function TranscriptForm({ onSubmit, loading }: TranscriptFormProps) {
  const [ticker, setTicker] = useState('')
  const [transcript, setTranscript] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (transcript.trim()) {
      onSubmit(transcript, ticker)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block font-mono text-xs text-amber-500 uppercase tracking-widest mb-2">
          Ticker{' '}
          <span className="text-neutral-600 normal-case tracking-normal">— optional</span>
        </label>
        <input
          type="text"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          placeholder="NVDA"
          maxLength={10}
          className="w-28 bg-neutral-900 border border-neutral-800 text-neutral-100 font-mono text-sm px-3 py-2 rounded-sm focus:outline-none focus:border-amber-500 placeholder:text-neutral-700 transition-colors"
        />
      </div>

      <div>
        <label className="block font-mono text-xs text-amber-500 uppercase tracking-widest mb-2">
          Transcript
        </label>
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Paste the earnings call transcript here…"
          rows={20}
          required
          className="w-full bg-neutral-900 border border-neutral-800 text-neutral-200 font-mono text-sm px-4 py-3 rounded-sm focus:outline-none focus:border-amber-500 placeholder:text-neutral-700 resize-y leading-relaxed transition-colors"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !transcript.trim()}
        className="font-mono text-xs uppercase tracking-widest px-6 py-3 bg-amber-500 text-neutral-950 font-bold rounded-sm hover:bg-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Analyzing…' : 'Run Analysis'}
      </button>
    </form>
  )
}
