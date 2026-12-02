import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { InvestmentCard } from '../components/InvestmentCard'
import { InvestmentFiltersForm } from '../components/InvestmentFiltersForm'
import { useAuth } from '../hooks/useAuth'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useMyProfile } from '../hooks/useMyProfile'
import { riskProfileLabel } from '../lib/riskProfiles'
import {
  getCategories,
  getInvestments,
  getMyRecommendations,
} from '../lib/api'
import type {
  Category,
  Investment,
  InvestmentFilters,
  Recommendation,
} from '../types/api'

const FILTER_DEBOUNCE_MS = 300

function budgetError(filters: InvestmentFilters): string | null {
  if (filters.budget && Number(filters.budget) < 0) {
    return 'El monto a invertir no puede ser negativo.'
  }
  return null
}

const initialFilters: InvestmentFilters = {
  risk: '',
  category: '',
  budget: '',
  horizon: '',
}

export function ExplorePage() {
  const [filters, setFilters] = useState(initialFilters)
  const [categories, setCategories] = useState<Category[]>([])
  const [investments, setInvestments] = useState<Investment[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()
  const { profile } = useMyProfile(token)
  const riskProfile = profile?.risk_profile ?? null
  const debouncedFilters = useDebouncedValue(filters, FILTER_DEBOUNCE_MS)
  const invalidRange = budgetError(debouncedFilters)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const data = await getCategories()
        if (active) setCategories(data)
      } catch {
        if (active) setCategories([])
      }
    })()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (invalidRange !== null) return
    let active = true
    void (async () => {
      if (active) setLoading(true)
      try {
        const data = await getInvestments(debouncedFilters)
        if (!active) return
        setInvestments(data)
        setError(null)
      } catch (reason: unknown) {
        if (!active) return
        setError(reason instanceof Error ? reason.message : 'Error desconocido')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [debouncedFilters, invalidRange])

  useEffect(() => {
    if (!token || !riskProfile) return
    let active = true
    void (async () => {
      try {
        const data = await getMyRecommendations(token)
        if (active) setRecommendations(data)
      } catch {
        if (active) setRecommendations([])
      }
    })()
    return () => {
      active = false
    }
  }, [token, riskProfile])

  const visibleRecommendations = token && riskProfile ? recommendations : []

  return (
    <main className="main-content">
      <section className="hero-section" aria-labelledby="explore-title">
        <h1 id="explore-title">Explora tus opciones de inversión</h1>
        <p>
          Compara alternativas según tu presupuesto, nivel de riesgo y categoría.
          Información educativa para personas en Colombia.
        </p>
      </section>

      <InvestmentFiltersForm
        categories={categories}
        filters={filters}
        onChange={setFilters}
      />

      {invalidRange !== null && (
        <p className="status-error" role="alert">
          {invalidRange}
        </p>
      )}

      {invalidRange === null && error !== null && (
        <p className="status-error" role="alert">
          No se pudieron cargar las inversiones: {error}
        </p>
      )}

      {loading ? (
        <p>Cargando inversiones…</p>
      ) : (
        <section aria-label="Listado de inversiones">
          <h2>Alternativas disponibles</h2>
          <div className="card-grid">
            {investments.map((investment) => (
              <InvestmentCard key={investment.id} investment={investment} />
            ))}
          </div>
          {investments.length === 0 && (
            <p>
              No hay alternativas con estos filtros. Prueba con un monto mayor o un plazo más
              largo.
            </p>
          )}
        </section>
      )}

      {profile && !riskProfile && (
        <section className="investment-card" aria-labelledby="profile-cta-title">
          <h2 id="profile-cta-title">Recibe sugerencias según tu perfil</h2>
          <p>
            {profile.can_choose_risk_profile ? (
              <>
                Ya puedes <Link to="/perfil">definir tu perfil de riesgo</Link>.
              </>
            ) : (
              <>
                Completa la lección <Link to="/lecciones">«Riesgo y rentabilidad»</Link>{' '}
                y define tu perfil de riesgo para ver sugerencias.
              </>
            )}
          </p>
        </section>
      )}

      {visibleRecommendations.length > 0 && (
        <section aria-labelledby="recommendations-title">
          <h2 id="recommendations-title">
            Sugerencias para tu perfil {riskProfileLabel(riskProfile).toLowerCase()}
          </h2>
          <p className="disclaimer">
            Sugerencias educativas basadas en riesgo; no prometen rentabilidad.
          </p>
          <div className="card-grid">
            {visibleRecommendations.map((recommendation) => (
              <article key={recommendation.investment.id} className="investment-card">
                <h3>{recommendation.investment.name}</h3>
                <p>{recommendation.reason}</p>
                <Link
                  className="card-link"
                  to={`/inversiones/${recommendation.investment.slug}`}
                >
                  Ver detalle
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
