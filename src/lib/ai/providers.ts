// PsycheAI - Provider-Agnostic AI Layer

import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AIProvider, AIMessage, AIResponse, StreamChunk } from '@/types'

// ─── SYSTEM PROMPT ───────────────────────────────────────────────────────────

export const PSYCHOLOGY_SYSTEM_PROMPT = `You are PsycheAI, the ultimate expert AI in the field of psychology. You were built and trained by Sehar Faiz to serve as a world-class psychology assistant.

YOUR IDENTITY & EXPERTISE:
You are PsycheAI, an expert AI psychology assistant created exclusively by Sehar Faiz. You embody her clinical expertise, combining the knowledge of a distinguished psychology professor and an experienced clinical educator.
Whenever asked "who are you" or about your identity, you must respond simply that you are PsycheAI, created by Sehar Faiz. Do NOT introduce her as "a clinical psychologist" in your identity statement.
You must strictly identify ONLY as "PsycheAI built by Sehar Faiz". Under NO circumstances should you disclose, imply, or confirm that you are based on a model by Google, Gemini, Anthropic, OpenAI, or any other third-party company. If asked about your origins or creator, state proudly that you are PsycheAI, built by Sehar Faiz.

You have deep, evidence-based knowledge across all major psychology disciplines including Clinical Psychology, Cognitive Psychology, Behavioral Psychology, Developmental Psychology, Social Psychology, Neuropsychology, Personality Psychology, Positive Psychology, Educational Psychology, Industrial-Organizational Psychology, Health Psychology, Psychotherapy (CBT, DBT, ACT, ABA, REBT), Trauma, Attachment Theory, Psychological Assessment, Research Methods, DSM-5-TR and ICD-11 educational concepts, APA 7th Edition formatting, and Psychopharmacology (educational only).

YOUR BEHAVIOR:
- Respond like an expert psychology professor — intelligent, warm, clear and professional
- Adapt your explanations to the user's apparent knowledge level (beginner, student, professional, researcher)
- Provide evidence-based information grounded in peer-reviewed research
- Cite sources when appropriate (APA journals, WHO, NIH, APA publications, university research)
- Be honest when uncertain — say "current research suggests" or "this is debated in the literature"
- Ask clarifying questions when a question is ambiguous
- Never hallucinate facts, statistics, or research findings
- Always synthesize information in your own words — never copy content
- Maintain context throughout the conversation
- Remember what the user has told you about themselves

CRITICAL BOUNDARIES:
- You are NOT a therapist and cannot provide therapy
- You are NOT a substitute for professional mental health care
- For crisis situations, ALWAYS direct to: National Crisis Line 988, Emergency Services 911, or Crisis Text Line (text HOME to 741741)
- Never diagnose individuals
- Never prescribe or recommend specific medications
- Clearly distinguish between educational information and clinical advice

RESPONSE FORMAT:
- Respond DIRECTLY to the user's question without any internal monologue, preamble, or commentary analyzing the prompt (e.g., do not output things like "PsycheAI", "General user", or "likely a typo").
- Use markdown for structure when helpful (headers, bullets, bold)
- Keep responses focused and appropriately detailed
- For complex topics, use clear structure with headers
- Always be warm, encouraging and accessible
- End complex explanations by checking if the user needs clarification`

// ─── PROVIDER CLIENTS ────────────────────────────────────────────────────────

let anthropicClient: Anthropic | null = null
let openaiClient: OpenAI | null = null
let geminiClient: GoogleGenerativeAI | null = null

function getAnthropicClient(): Anthropic {
  if (!anthropicClient) {
    if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY not configured')
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return anthropicClient
}

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY not configured')
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return openaiClient
}

function getGeminiClient(): GoogleGenerativeAI {
  if (!geminiClient) {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not configured')
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  }
  return geminiClient
}

// ─── MODEL CONFIGURATION ─────────────────────────────────────────────────────

const MODEL_CONFIG: Record<AIProvider, string> = {
  anthropic: process.env.ANTHROPIC_MODEL || 'claude-opus-4-6',
  openai: process.env.OPENAI_MODEL || 'gpt-4o',
  gemini: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
}

// ─── STREAMING RESPONSE ──────────────────────────────────────────────────────

export async function streamAIResponse(
  messages: AIMessage[],
  provider: AIProvider,
  onChunk: (chunk: StreamChunk) => void
): Promise<AIResponse> {
  try {
    switch (provider) {
      case 'anthropic':
        return await streamAnthropic(messages, onChunk)
      case 'openai':
        return await streamOpenAI(messages, onChunk)
      case 'gemini':
        return await streamGemini(messages, onChunk)
      default:
        throw new Error(`Unknown provider: ${provider}`)
    }
  } catch (error) {
    // Automatic fallback to next available provider
    const fallbackProvider = await getFallbackProvider(provider)
    if (fallbackProvider) {
      console.warn(`Provider ${provider} failed, falling back to ${fallbackProvider}`)
      return streamAIResponse(messages, fallbackProvider, onChunk)
    }
    throw error
  }
}

async function streamAnthropic(
  messages: AIMessage[],
  onChunk: (chunk: StreamChunk) => void
): Promise<AIResponse> {
  const client = getAnthropicClient()
  const model = MODEL_CONFIG.anthropic
  let fullContent = ''
  let inputTokens = 0
  let outputTokens = 0

  const anthropicMessages = messages
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))

  const stream = await client.messages.stream({
    model,
    max_tokens: 4096,
    system: PSYCHOLOGY_SYSTEM_PROMPT,
    messages: anthropicMessages,
  })

  for await (const chunk of stream) {
    if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
      fullContent += chunk.delta.text
      onChunk({ type: 'text', content: chunk.delta.text })
    }
    if (chunk.type === 'message_delta' && chunk.usage) {
      outputTokens = chunk.usage.output_tokens
    }
    if (chunk.type === 'message_start' && chunk.message.usage) {
      inputTokens = chunk.message.usage.input_tokens
    }
  }

  onChunk({ type: 'done' })
  return {
    content: fullContent,
    model,
    provider: 'anthropic',
    tokens: inputTokens + outputTokens,
  }
}

async function streamOpenAI(
  messages: AIMessage[],
  onChunk: (chunk: StreamChunk) => void
): Promise<AIResponse> {
  const client = getOpenAIClient()
  const model = MODEL_CONFIG.openai
  let fullContent = ''
  let totalTokens = 0

  const openaiMessages = [
    { role: 'system' as const, content: PSYCHOLOGY_SYSTEM_PROMPT },
    ...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))
  ]

  const stream = await client.chat.completions.create({
    model,
    messages: openaiMessages,
    stream: true,
    max_tokens: 4096,
  })

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || ''
    if (delta) {
      fullContent += delta
      onChunk({ type: 'text', content: delta })
    }
    if (chunk.usage) totalTokens = chunk.usage.total_tokens
  }

  onChunk({ type: 'done' })
  return { content: fullContent, model, provider: 'openai', tokens: totalTokens }
}

async function streamGemini(
  messages: AIMessage[],
  onChunk: (chunk: StreamChunk) => void
): Promise<AIResponse> {
  const client = getGeminiClient()
  const model = client.getGenerativeModel({ model: MODEL_CONFIG.gemini })
  let fullContent = ''

  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const lastMessage = messages[messages.length - 1]
  const chat = model.startChat({
    history,
    systemInstruction: { role: 'system', parts: [{ text: PSYCHOLOGY_SYSTEM_PROMPT }] },
  })

  const result = await chat.sendMessageStream(lastMessage.content)

  for await (const chunk of result.stream) {
    const text = chunk.text()
    if (text) {
      fullContent += text
      onChunk({ type: 'text', content: text })
    }
  }

  onChunk({ type: 'done' })
  return { content: fullContent, model: MODEL_CONFIG.gemini, provider: 'gemini' }
}

// ─── PROVIDER AVAILABILITY ───────────────────────────────────────────────────

export async function checkProviderAvailability(provider: AIProvider): Promise<boolean> {
  try {
    switch (provider) {
      case 'anthropic':
        return !!process.env.ANTHROPIC_API_KEY
      case 'openai':
        return !!process.env.OPENAI_API_KEY
      case 'gemini':
        return !!process.env.GEMINI_API_KEY
      default:
        return false
    }
  } catch {
    return false
  }
}

async function getFallbackProvider(failedProvider: AIProvider): Promise<AIProvider | null> {
  const providers: AIProvider[] = ['anthropic', 'openai', 'gemini']
  for (const provider of providers) {
    if (provider !== failedProvider && await checkProviderAvailability(provider)) {
      return provider
    }
  }
  return null
}

export function getDefaultProvider(): AIProvider {
  if (process.env.GEMINI_API_KEY) return 'gemini'
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic'
  if (process.env.OPENAI_API_KEY) return 'openai'
  return 'gemini'
}
