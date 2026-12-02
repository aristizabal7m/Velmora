import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Markdown } from '../components/Markdown'
import { getCategories, getInvestment, getInvestmentCover } from '../lib/api'
import type { Category, Investment } from '../types/api'

const formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export function InvestmentDetailPage() {
  const { slug = '' } = useParams()
  const { token } = useAuth()
  const [investment, setInvestment] = useState<Investment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [coverFailed, setCoverFailed] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    let active = true
    getInvestment(slug)
      .then((data) => {
        if (active) setInvestment(data)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Error desconocido')
      })
    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    let active = true
    getCategories()
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch(() => {
        // Sin guía del tipo: la ficha del producto se muestra igual.
      })
    return () => {
      active = false
    }
  }, [])

  // La portada sale de la familia de acceso del usuario (Abstract Factory):
  // solo se pide con sesión iniciada y se oculta si el archivo no existe.
  useEffect(() => {
    if (!token) return
    let active = true
    getInvestmentCover(slug, token)
      .then((cover) => {
        if (active) setCoverUrl(cover.url)
      })
      .catch(() => {
        // Sin portada: la página se muestra igual.
      })
    return () => {
      active = false
    }
  }, [slug, token])

  if (error !== null) {
    return (
      <main className="main-content">
        <p className="status-error" role="alert">
          {error}
        </p>
        <Link to="/">Volver a explorar</Link>
      </main>
    )
  }

  if (investment === null) {
    return (
      <main className="main-content">
        <p>Cargando inversión…</p>
      </main>
    )
  }

  const showCover = token !== null && coverUrl !== null && !coverFailed
  const category = categories.find((item) => item.id === investment.category_id) ?? null

  return (
    <main className="main-content investment-page">
      <p className="breadcrumb">
        <Link to="/">Explorar</Link> · {investment.name}
      </p>

      {showCover && (
        <img
          className="investment-cover"
          src={coverUrl}
          alt={`Portada de ${investment.name}`}
          onError={() => setCoverFailed(true)}
        />
      )}

      <header className="lesson-header">
        <h1>{investment.name}</h1>
        <p className="lesson-summary">{investment.summary}</p>
      </header>

      <dl className="fact-grid">
        <div>
          <dt>Inversión mínima</dt>
          <dd>{formatter.format(Number(investment.minimum_amount))}</dd>
        </div>
        <div>
          <dt>Riesgo</dt>
          <dd className={`risk risk-${investment.risk_level}`}>{investment.risk_level}</dd>
        </div>
        {investment.horizon_months !== null && (
          <div>
            <dt>Plazo orientativo</dt>
            <dd>{investment.horizon_months} meses</dd>
          </div>
        )}
      </dl>

      {category && (
        <p className="category-tag">
          Tipo de inversión: <strong>{category.name}</strong>
        </p>
      )}

      {investment.how_it_works && (
        <section>
          <h2>Cómo funciona este producto</h2>
          <p>{investment.how_it_works}</p>
        </section>
      )}

      {(investment.pros.length > 0 || investment.cons.length > 0) && (
        <div className="pros-cons">
          <section className="pros">
            <h2>Ventajas</h2>
            <ul>
              {investment.pros.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section className="cons">
            <h2>Desventajas</h2>
            <ul>
              {investment.cons.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <dl className="detail-list">
        {investment.liquidity && (
          <div>
            <dt>Liquidez</dt>
            <dd>{investment.liquidity}</dd>
          </div>
        )}
        {investment.regulator && (
          <div>
            <dt>Quién vigila</dt>
            <dd>{investment.regulator}</dd>
          </div>
        )}
      </dl>

      {category && category.content && (
        <section className="type-guide" aria-labelledby="type-guide-title">
          <p className="eyebrow" id="type-guide-title">
            Guía del tipo de inversión · {category.name}
          </p>
          <Markdown>{category.content}</Markdown>
        </section>
      )}

      {investment.lesson_slug && (
        <p className="related-lesson">
          ¿Quieres entenderlo mejor?{' '}
          <Link to={`/lecciones/${investment.lesson_slug}`}>Lee la lección relacionada</Link>
        </p>
      )}

      <p className="disclaimer">{investment.disclaimer}</p>
    </main>
  )
}
