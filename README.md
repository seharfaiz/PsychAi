# PsycheAI — Enterprise AI Psychology Platform

An expert AI psychology assistant for students, clinicians, researchers and educators. Built with Next.js, TypeScript, Prisma, and a provider-agnostic AI layer supporting Anthropic Claude, OpenAI GPT-4o and Google Gemini.

---

## Quick Start

### 1. Clone and install
```bash
git clone https://github.com/yourorg/psyche-ai.git
cd psyche-ai
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
# Edit .env.local with your API keys
```

### 3. Set up database
```bash
npx prisma generate
npx prisma db push
```

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Docker Deployment

```bash
# Start all services
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma db push
```

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Full-stack React framework with App Router |
| TypeScript | Type safety throughout |
| Tailwind CSS | Utility-first styling |
| Prisma | Type-safe ORM |
| PostgreSQL | Primary database |
| Redis | Caching and session storage |
| NextAuth v5 | Authentication (Google, GitHub, credentials) |
| Zustand | Client-side state management |
| Anthropic SDK | Claude AI integration |
| OpenAI SDK | GPT-4o integration |
| Google AI SDK | Gemini integration |

---

## AI Providers

PsycheAI uses a provider-agnostic architecture. Configure any combination:

```env
ANTHROPIC_API_KEY=sk-ant-...   # Claude
OPENAI_API_KEY=sk-...          # GPT-4o
GEMINI_API_KEY=AI...           # Gemini
```

If a provider fails, PsycheAI automatically falls back to the next configured provider.

---

## Features

- Multi-provider AI (Claude, GPT-4o, Gemini) with automatic fallback
- Streaming responses with real-time typing
- Persistent conversation history with search
- Pin and rename conversations
- Dark/light mode
- Context-aware memory across long conversations
- Evidence-based psychology knowledge system
- Mobile responsive
- Production-ready security (auth, rate limiting, validation)

---

## Crisis Resources

PsycheAI is an educational tool only. For mental health emergencies:
- **988 Suicide & Crisis Lifeline**: Call or text 988
- **Crisis Text Line**: Text HOME to 741741
- **Emergency Services**: 911

---

## License

MIT
