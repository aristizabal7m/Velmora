import type {
  Category,
  CurrentUser,
  HealthResponse,
  Investment,
  InvestmentFilters,
  Lesson,
  MediaUrl,
  MyProfile,
  Recommendation,
  RiskProfile,
} from '../types/api'

const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
).replace(/\/$/, '')

function authInit(token: string | null, init?: RequestInit): RequestInit {
  if (!token) return init ?? {}
  return {
    ...init,
    headers: { ...init?.headers, Authorization: `Bearer ${token}` },
  }
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: unknown }
    if (typeof body.detail === 'string') return body.detail
  } catch {
    // Respuesta sin JSON: se usa el mensaje genérico.
  }
  return `La API respondió ${response.status}`
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init)
  if (!response.ok) {
    throw new Error(await errorMessage(response))
  }
  return (await response.json()) as T
}

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/health', { signal })
}

export function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/api/v1/categories')
}

export function getLessons(): Promise<Lesson[]> {
  return apiFetch<Lesson[]>('/api/v1/lessons')
}

export function getInvestment(slug: string): Promise<Investment> {
  return apiFetch<Investment>(`/api/v1/investments/${encodeURIComponent(slug)}`)
}

/** Portada resuelta con la familia de acceso del usuario (Abstract Factory). */
export function getInvestmentCover(slug: string, token: string): Promise<MediaUrl> {
  return apiFetch<MediaUrl>(
    `/api/v1/investments/${encodeURIComponent(slug)}/cover`,
    authInit(token),
  )
}

export function getInvestments(
  filters: InvestmentFilters,
  token: string | null = null,
): Promise<Investment[]> {
  const params = new URLSearchParams()
  if (filters.risk) params.set('risk', filters.risk)
  if (filters.category) params.set('category', filters.category)
  // El presupuesto limita la inversión mínima que pide cada alternativa.
  if (filters.budget) params.set('max_amount', filters.budget)
  if (filters.horizon) params.set('max_horizon', filters.horizon)
  const query = params.size > 0 ? `?${params.toString()}` : ''
  return apiFetch<Investment[]>(`/api/v1/investments${query}`, authInit(token))
}

export function getRecommendations(
  profile: RiskProfile,
  token: string | null = null,
): Promise<Recommendation[]> {
  return apiFetch<Recommendation[]>(
    `/api/v1/investments/recommendations?profile=${profile}`,
    authInit(token),
  )
}

export function getMe(token: string): Promise<CurrentUser> {
  return apiFetch<CurrentUser>('/api/v1/auth/me', authInit(token))
}

export async function completeLesson(id: string, token: string): Promise<void> {
  await apiFetch<unknown>(
    `/api/v1/lessons/${encodeURIComponent(id)}/complete`,
    authInit(token, { method: 'POST' }),
  )
}

export function getLessonProgress(token: string): Promise<string[]> {
  return apiFetch<string[]>('/api/v1/lessons/progress', authInit(token))
}

export function getMyProfile(token: string): Promise<MyProfile> {
  return apiFetch<MyProfile>('/api/v1/profile', authInit(token))
}

export function saveRiskProfile(
  riskProfile: RiskProfile,
  token: string,
): Promise<MyProfile> {
  return apiFetch<MyProfile>(
    '/api/v1/profile/risk-profile',
    authInit(token, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ risk_profile: riskProfile }),
    }),
  )
}

export function getMyRecommendations(token: string): Promise<Recommendation[]> {
  return apiFetch<Recommendation[]>(
    '/api/v1/investments/recommendations/me',
    authInit(token),
  )
}
