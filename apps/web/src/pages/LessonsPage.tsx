import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getLessonProgress, getLessons } from '../lib/api'
import type { Lesson } from '../types/api'

export function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [completed, setCompleted] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const { token, user } = useAuth()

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
        // Sin progreso previo visible; la lista sigue funcionando.
      })
    return () => {
      active = false
    }
  }, [token])

  const completedIds = token ? completed : []
  const doneCount = lessons.filter((lesson) => completedIds.includes(lesson.id)).length
  const percent = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0

  return (
    <main className="main-content">
      <section className="hero-section">
        <h1>Lecciones</h1>
        <p>
          Un recorrido corto para entender cómo funcionan las inversiones en Colombia.
          Cada lección termina con un quiz de repaso.
        </p>
      </section>

      {user ? (
        <div className="progress" aria-label="Tu progreso">
          <p>
            Has completado {doneCount} de {lessons.length} lecciones
          </p>
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      ) : (
        <p>
          <Link to="/ingresar">Ingresa</Link> para registrar tu progreso y definir tu
          perfil de riesgo.
        </p>
      )}

      {error !== null && (
        <p className="status-error" role="alert">
          {error}
        </p>
      )}

      <ol className="lesson-list">
        {lessons.map((lesson, index) => {
          const isDone = completedIds.includes(lesson.id)
          return (
            <li key={lesson.id} className="lesson-item">
              <span className={isDone ? 'lesson-number done' : 'lesson-number'}>
                {isDone ? '✓' : index + 1}
              </span>
              <div>
                <h2>
                  <Link to={`/lecciones/${lesson.slug}`}>{lesson.title}</Link>
                </h2>
                <p>{lesson.summary}</p>
                <p className="lesson-meta">
                  {lesson.reading_minutes !== null && `${lesson.reading_minutes} min de lectura · `}
                  {lesson.quiz.length > 0 && `${lesson.quiz.length} preguntas · `}
                  {isDone ? 'Completada' : 'Pendiente'}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
