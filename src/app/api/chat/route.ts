import { NextRequest, NextResponse } from 'next/server'
import { streamAIResponse, getDefaultProvider } from '@/lib/ai/providers'
import type { AIProvider, StreamChunk } from '@/types'
import { z } from 'zod'

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system']),
      content: z.string()
    })
  ),
  provider: z.enum(['anthropic', 'openai', 'gemini']).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = chatSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request', details: parsed.error }, { status: 400 })
    }

    const { messages, provider: requestedProvider } = parsed.data
    const provider: AIProvider = requestedProvider || getDefaultProvider()

    const encoder = new TextEncoder()
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          await streamAIResponse(
            messages,
            provider,
            (chunk: StreamChunk) => {
              if (chunk.type === 'text' && chunk.content) {
                const data = JSON.stringify({ type: 'text', content: chunk.content })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
              } else if (chunk.type === 'done') {
                const doneData = JSON.stringify({ type: 'done' })
                controller.enqueue(encoder.encode(`data: ${doneData}\n\n`))
              } else if (chunk.type === 'error') {
                const errData = JSON.stringify({ type: 'error', error: chunk.error || 'Unknown error' })
                controller.enqueue(encoder.encode(`data: ${errData}\n\n`))
              }
            }
          )

          controller.close()
        } catch (error) {
          const errData = JSON.stringify({
            type: 'error',
            error: 'An error occurred generating the response. Please try again.'
          })
          controller.enqueue(encoder.encode(`data: ${errData}\n\n`))
          controller.close()
        }
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
