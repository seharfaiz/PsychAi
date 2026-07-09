// PsycheAI - Core TypeScript Types

export type AIProvider = 'anthropic' | 'openai' | 'gemini'
export type MessageRole = 'user' | 'assistant' | 'system'
export type ThemeType = 'light' | 'dark' | 'system'
export type KnowledgeLevel = 'beginner' | 'student' | 'professional' | 'researcher' | 'auto'
export type ResponseStyle = 'concise' | 'balanced' | 'detailed'

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  content: string
  tokens?: number
  model?: string
  provider?: AIProvider
  isError?: boolean
  metadata?: Record<string, unknown>
  createdAt: Date
}

export interface Conversation {
  id: string
  userId: string
  title: string
  summary?: string
  isPinned: boolean
  isDeleted: boolean
  domain?: string
  messages?: Message[]
  createdAt: Date
  updatedAt: Date
}

export interface UserPreferences {
  theme: ThemeType
  language: string
  aiProvider: AIProvider
  responseStyle: ResponseStyle
  knowledgeLevel: KnowledgeLevel
  showCitations: boolean
  streamResponses: boolean
  soundEnabled: boolean
  compactMode: boolean
}

export interface AIMessage {
  role: MessageRole
  content: string
}

export interface AIResponse {
  content: string
  model: string
  provider: AIProvider
  tokens?: number
  citations?: Citation[]
}

export interface Citation {
  title: string
  source: string
  url?: string
  year?: number
}

export interface StreamChunk {
  type: 'text' | 'done' | 'error'
  content?: string
  error?: string
}

export interface ConversationMemory {
  summary: string
  keyTopics: string[]
  userLevel?: string
}

export interface MemoryItem {
  type: string
  content: string
  metadata?: Record<string, unknown>
}

export interface ChatRequest {
  message: string
  conversationId?: string
  provider?: AIProvider
}

export interface ApiError {
  error: string
  code?: string
  status?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  providers: Record<AIProvider, boolean>
  database: boolean
  cache: boolean
  timestamp: string
}
