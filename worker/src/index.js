// Chat endpoint for the portfolio's "Ask AI" page.
// The browser never sees a provider key: it posts the conversation here, and this Worker
// adds the system prompt, calls a free hosted model, and streams the answer back as text.
// Same call shape as takeoff-ai's model gateway: OpenAI-compatible chat completions.

import { SYSTEM_PROMPT } from './knowledge.js'

const HOURLY_LIMIT = 20 // messages per visitor per clock hour
const MAX_CHARS = 500 // per visitor message
const MAX_TURNS = 8 // most recent messages sent to the model
const MAX_REPLY_CHARS = 2000 // cap on earlier assistant replies echoed back by the browser

// Tried in order. A provider with no key set, or one that refuses (rate limit, outage), is skipped.
function providers(env) {
  return [
    env.GROQ_API_KEY && {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: env.GROQ_API_KEY,
      model: env.GROQ_MODEL,
    },
    env.OPENROUTER_API_KEY && {
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: env.OPENROUTER_API_KEY,
      model: env.OPENROUTER_MODEL,
    },
  ].filter((p) => p && p.model)
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || ''
    const allowed = (env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const originOk = allowed.includes(origin)
    const cors = originOk
      ? {
          'Access-Control-Allow-Origin': origin,
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
          Vary: 'Origin',
        }
      : {}
    const json = (status, body) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors },
      })

    if (request.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors })
    if (new URL(request.url).pathname !== '/chat') return json(404, { error: 'not_found' })
    if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' })
    // Only the portfolio's own pages may call this.
    if (!originOk) return json(403, { error: 'forbidden' })

    const messages = await readMessages(request)
    if (!messages) return json(400, { error: 'bad_request' })

    if (!(await underLimit(request, env))) return json(429, { error: 'rate_limited' })

    if (env.MOCK === '1') return streamText(mockReply(messages), cors)

    const body = {
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      temperature: 0.2,
      max_tokens: 350,
      stream: true,
    }
    for (const p of providers(env)) {
      try {
        const res = await fetch(p.url, {
          method: 'POST',
          headers: { Authorization: `Bearer ${p.key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...body, model: p.model }),
        })
        if (res.ok && res.body) {
          return new Response(res.body.pipeThrough(sseToText()), { headers: textHeaders(cors) })
        }
      } catch {
        // network error: fall through to the next provider
      }
    }
    return json(503, { error: 'busy' })
  },
}

// Accepts { messages: [{ role: 'user' | 'assistant', content: string }] }.
// Returns the last few turns, cleaned, or null when the request is not usable.
async function readMessages(request) {
  let data
  try {
    data = await request.json()
  } catch {
    return null
  }
  if (!data || !Array.isArray(data.messages) || data.messages.length === 0) return null
  const turns = []
  for (const m of data.messages.slice(-MAX_TURNS)) {
    if (!m || typeof m.content !== 'string') return null
    if (m.role !== 'user' && m.role !== 'assistant') return null
    const content = m.content.trim()
    if (!content) return null
    if (m.role === 'user' && content.length > MAX_CHARS) return null
    turns.push({ role: m.role, content: content.slice(0, MAX_REPLY_CHARS) })
  }
  if (turns[turns.length - 1].role !== 'user') return null
  return turns
}

// 20 messages per visitor per clock hour, counted in KV. The address is hashed, never stored raw.
// With no KV bound (local development) there is no limit.
async function underLimit(request, env) {
  if (!env.RATE) return true
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.RATE_SALT || ''}:${ip}`))
  const who = [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
  const key = `rl:${who}:${Math.floor(Date.now() / 3_600_000)}`
  const used = Number(await env.RATE.get(key)) || 0
  if (used >= HOURLY_LIMIT) return false
  await env.RATE.put(key, String(used + 1), { expirationTtl: 3700 })
  return true
}

const textHeaders = (cors) => ({
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  ...cors,
})

// Turns the provider's server-sent events into the bare text of the answer.
function sseToText() {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ''
  const emit = (line, controller) => {
    if (!line.startsWith('data:')) return
    const payload = line.slice(5).trim()
    if (!payload || payload === '[DONE]') return
    try {
      const delta = JSON.parse(payload).choices?.[0]?.delta?.content
      if (delta) controller.enqueue(encoder.encode(delta))
    } catch {
      // a partial or non-JSON line: skip it
    }
  }
  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) emit(line.trim(), controller)
    },
    flush(controller) {
      emit(buffer.trim(), controller)
    },
  })
}

// Local testing without provider keys (MOCK=1 in .dev.vars).
function mockReply(messages) {
  const q = messages[messages.length - 1].content
  return `This is a stand-in reply for local testing, so no AI model was called. You asked: "${q}". Once the Groq and OpenRouter keys are set, a real answer about Joeram's work appears here.`
}

function streamText(text, cors) {
  const encoder = new TextEncoder()
  const words = text.split(' ')
  const stream = new ReadableStream({
    async start(controller) {
      for (const w of words) {
        controller.enqueue(encoder.encode(w + ' '))
        await new Promise((r) => setTimeout(r, 35))
      }
      controller.close()
    },
  })
  return new Response(stream, { headers: textHeaders(cors) })
}
