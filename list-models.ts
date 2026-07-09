import { GoogleGenerativeAI } from '@google/generative-ai'

async function main() {
  const apiKey = process.env.GEMINI_API_KEY!
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`)
  const data = await response.json()
  console.log(data.models.map((m: any) => m.name).filter((n: string) => n.includes('gemma')))
}

main()
