'use client'

import { useState } from 'react'
import { TranscriptForm } from '@/components/TranscriptForm'
import { DigestOutput } from '@/components/DigestOutput'

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [digest, setDigest] = useState<string | null>(null)
  const [submittedTicker, setSubmittedTicker] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (transcript: string, ticker: string) => {
    setLoading(true)
    setError(null)
    setDigest(null)
    setSubmittedTicker(ticker)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, ticker }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        return
      }

      setDigest(data.digest)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-6 py-16 max-w-3xl mx-auto">
      <header className="mb-14">
        <p className="font-mono text-xs text-amber-500 uppercase tracking-widest mb-4">
          Earnings Digest
        </p>
        <h1 className="font-serif text-3xl text-neutral-100 font-normal leading-tight">
          Earnings Call Analysis
        </h1>
        <p className="mt-3 font-mono text-sm text-neutral-600">
          Paste a transcript. Get signal.
        </p>
      </header>

      <TranscriptForm onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="mt-8 font-mono text-sm text-red-400 border border-red-900/50 rounded-sm px-4 py-3">
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-14 font-mono text-sm text-neutral-600 animate-pulse">
          Analyzing transcript…
        </div>
      )}

      {digest && <DigestOutput ticker={submittedTicker} digest={digest} />}
    </main>
  )
}
