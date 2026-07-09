import { GoogleGenerativeAI } from '@google/generative-ai'

async function main() {
  const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  
  const model = client.getGenerativeModel({ model: "gemma-2-27b-it" })
  
  try {
    const chat = model.startChat({
      history: [],
      systemInstruction: { role: 'system', parts: [{ text: "You are a helpful assistant." }] },
    })

    const result = await chat.sendMessageStream("Hello")
    
    for await (const chunk of result.stream) {
      console.log(chunk.text())
    }
  } catch (error) {
    console.error("Error with gemma:", error)
  }
}

main()
