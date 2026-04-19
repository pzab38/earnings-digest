import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

function buildPrompt(transcript: string, ticker?: string): string {
  const tickerLine = ticker
    ? `You are analyzing an earnings call for ${ticker.toUpperCase()}.\n`
    : ''

  return `You are a financial analyst specializing in earnings call forensics.
${tickerLine}
Your job is not to summarize — it is to surface signal. Be precise, be critical, and cite the transcript directly.

Produce a digest in exactly four sections using the markdown headers below.

---

## 1. Guidance & Numbers

Compare reported figures against prior guidance. Call out beats and misses by name and magnitude. List every new forward-looking number given (revenue, margin, EPS, capex, etc.) with the exact figure. If management revised guidance, state the old number and the new number explicitly. Do not round or paraphrase figures.

## 2. Management Tone & Hedging

Identify language patterns that signal caution, evasion, or spin. Flag:
- Hedged phrasing ("we expect," "subject to," "if conditions permit") vs. direct commitments
- Talking points that were clearly scripted or repeated verbatim across questions
- Topics management brought up unprompted (and why they might have)
- Conspicuous absences — metrics, segments, or topics from prior calls that went unmentioned
- Tone shifts between prepared remarks and Q&A

Quote specific phrases from the transcript. Do not infer beyond what the language supports.

## 3. Analyst Q&A Pushback

For each analyst who asked a substantive question, note:
- Analyst name and firm
- The core concern or challenge in their question
- Whether management's answer was direct, partial, or evasive — and why you assess it that way

If multiple analysts pressed on the same topic, group them. Flag any question that went unanswered or received a non-answer.

## 4. Bottom Line

3–4 bullets written for a PE or VC analyst who has not read the rest of this digest. Each bullet should contain a signal or judgment that is not obvious from the headline numbers. Focus on what this call changes about the investment thesis, what risks are now more or less visible, and what to watch next quarter.

---

Rules:
- Cite specific figures and direct quotes. Never paraphrase a number.
- If the transcript lacks enough information for a section, say so explicitly rather than filling space.
- Do not add sections, commentary, or caveats beyond the four above.
- Do not editorialize in sections 1–3. Section 4 is the only place for judgment.

TRANSCRIPT:
${transcript}`
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { transcript, ticker } = body

    if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
      return NextResponse.json({ error: 'Transcript is required.' }, { status: 400 })
    }

    const prompt = buildPrompt(transcript.trim(), ticker?.trim() || undefined)

    const message = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response type from model.' }, { status: 500 })
    }

    return NextResponse.json({ digest: content.text })
  } catch (error) {
    console.error('Analyze error:', error)
    return NextResponse.json({ error: 'Analysis failed. Check server logs.' }, { status: 500 })
  }
}
