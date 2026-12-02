import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LessonQuiz } from '../components/LessonQuiz'
import { Markdown } from '../components/Markdown'
import { RiskProfilePicker } from '../components/RiskProfilePicker'
import { useAuth } from '../hooks/useAuth'
import { useMyProfile } from '../hooks/useMyProfile'
import { completeLesson, getLessonProgress, getLessons } from '../lib/api'
import type { Lesson } from '../types/api'

export function LessonDetailPage() {
  const { slug = '' } = useParams()
  const [lessons, setLessons] = useState<Lesson[] | null>(null)
  const [completed, setCompleted] = useState<string[]>([])
  const [passedSlug, setPassedSlug] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { token, user } = useAuth()
  const { profile, setProfile, reload } = useMyProfile(token)

  useEffect(() => {
    getLessons()
      .then(setLessons)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Error desconocido')
      })
  }, [])

  useEffect(() => {
    if (!token) return
    let active = true
    getLessonProgress(token)
      .then((ids) => {
        if (active) setCompleted(ids)
      })
      .catch(() => {
        // Sin progreso previo visible.
      })
    return () => {
      active = false
    }
  }, [token])

  if (error !== null) {
    return (
      <main className="main-content">
        <p className="status-error" role="alert">
          {error}
        </p>
      </main>
    )
  }

  if (lessons === null) {
    return (
      <main className="main-content">
        <p>Cargando lección…</p>
      </main>
    )
  }

  const index = lessons.findIndex((item) => item.slug === slug)
  const lesson = index >= 0 ? lessons[index] : null

  if (lesson === null) {
    return (
      <main className="main-content">
        <h1>Lección no encontrada</h1>
        <Link to="/lecciones">Volver a las lecciones</Link>
      </main>
    )
  }

  const previous = index > 0 ? lessons[index - 1] : null
  const next = index < lessons.length - 1 ? lessons[index + 1] : null
  const isDone = token !== null && completed.includes(lesson.id)
  const quizPassed = lesson.quiz.length === 0 || passedSlug === lesson.slug
  const isRiskLesson = lesson.id === profile?.risk_lesson_id

  async function markComplete(id: string) {
    if (!token) return
    try {
      await completeLesson(id, token)
      setCompleted((ids) => (ids.includes(id) ? ids : [...ids, id]))
      setError(null)
      reload()
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : 'Error desconocido')
    }
  }

  return (
    <main className="main-content lesson-page">
      <p className="breadcrumb">
        <Link to="/lecciones">Lecciones</Link> · Lección {index + 1} de {lessons.length}
      </p>
      <header className="lesson-header">
        <h1>{lesson.title}</h1>
        <p className="lesson-summary">{lesson.summary}</p>
        <p className="lesson-meta">
          {lesson.reading_minutes !== null && `${lesson.reading_minutes} min de lectura`}
          {isDone && ' · Completada'}
        </p>
      </header>

      <article>
        <Markdown>{lesson.content}</Markdown>
      </article>

      {!isDone && lesson.quiz.length > 0 && (
        <LessonQuiz
          key={lesson.slug}
          quiz={lesson.quiz}
          onPassed={() => setPassedSlug(lesson.slug)}
        />
      )}

      <section className="lesson-complete">
        {isRiskLesson && !isDone && user && (
          <p className="disclaimer">Al completarla podrás definir tu perfil de riesgo.</p>
        )}
        {user ? (
          <button
            type="button"
            disabled={isDone || !quizPassed}
            onClick={() => void markComplete(lesson.id)}
          >
            {isDone ? 'Completada' : 'Marcar completada'}
          </button>
        ) : (
          <p>
            <Link to="/ingresar">Ingresa</Link> para registrar tu progreso.
          </p>
        )}
        {!isDone && !quizPassed && user && (
          <p className="lesson-meta">Responde bien el quiz para completar la lección.</p>
        )}
        {isRiskLesson && isDone && token && profile?.can_choose_risk_profile && (
          <>
            <RiskProfilePicker
              token={token}
              current={profile.risk_profile}
              onSaved={setProfile}
            />
            {profile.risk_profile && (
              <p>
                <Link to="/">Ver sugerencias para tu perfil</Link>
              </p>
            )}
          </>
        )}
      </section>

      <nav className="lesson-nav" aria-label="Navegación entre lecciones">
        {previous ? (
          <Link to={`/lecciones/${previous.slug}`}>← {previous.title}</Link>
        ) : (
          <span />
        )}
        {next && <Link to={`/lecciones/${next.slug}`}>{next.title} →</Link>}
      </nav>
    </main>
  )
}
