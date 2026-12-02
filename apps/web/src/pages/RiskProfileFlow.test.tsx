import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LessonDetailPage } from './LessonDetailPage'
import {
  completeLesson,
  getLessonProgress,
  getLessons,
  getMyProfile,
  saveRiskProfile,
} from '../lib/api'
import type { Lesson, MyProfile } from '../types/api'

vi.mock('../lib/api', () => ({
  getLessons: vi.fn(),
  getLessonProgress: vi.fn(),
  completeLesson: vi.fn(),
  getMyProfile: vi.fn(),
  saveRiskProfile: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    token: 'token-de-prueba',
    user: { email: 'ana@example.com' },
    loading: false,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  }),
}))

const lessons: Lesson[] = [
  {
    id: 'l1',
    title: 'Qué es una inversión',
    slug: 'que-es',
    content: 'Texto',
    published: true,
    summary: '',
    position: 1,
    reading_minutes: 5,
    quiz: [],
  },
  {
    id: 'risk',
    title: 'Riesgo y rentabilidad',
    slug: 'riesgo-y-rentabilidad',
    content: '## La regla\n\nA mayor rentabilidad, mayor riesgo.',
    published: true,
    summary: 'Resumen',
    position: 2,
    reading_minutes: 8,
    quiz: [
      {
        question: '¿Más rentabilidad implica más riesgo?',
        options: ['Sí', 'No'],
        answer: 0,
        explanation: 'Es la regla básica.',
      },
    ],
  },
]

const baseProfile: MyProfile = {
  id: 'u1',
  display_name: null,
  role: 'user',
  risk_profile: null,
  completed_lessons: 0,
  total_lessons: 2,
  risk_lesson_id: 'risk',
  can_choose_risk_profile: false,
}

function renderLesson(slug: string) {
  render(
    <MemoryRouter initialEntries={[`/lecciones/${slug}`]}>
      <Routes>
        <Route path="/lecciones/:slug" element={<LessonDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Lección de riesgo → quiz → perfil', () => {
  beforeEach(() => {
    vi.mocked(getLessons).mockResolvedValue(lessons)
    vi.mocked(getLessonProgress).mockResolvedValue([])
    vi.mocked(completeLesson).mockResolvedValue(undefined)
    vi.mocked(getMyProfile)
      .mockResolvedValueOnce(baseProfile)
      .mockResolvedValue({ ...baseProfile, completed_lessons: 1, can_choose_risk_profile: true })
    vi.mocked(saveRiskProfile).mockResolvedValue({
      ...baseProfile,
      completed_lessons: 1,
      can_choose_risk_profile: true,
      risk_profile: 'agresivo',
    })
  })

  afterEach(() => {
    cleanup()
    vi.resetAllMocks()
  })

  it('muestra el contenido en Markdown y bloquea completar sin aprobar el quiz', async () => {
    renderLesson('riesgo-y-rentabilidad')

    expect(await screen.findByRole('heading', { name: 'La regla' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marcar completada' })).toBeDisabled()

    fireEvent.click(screen.getByLabelText('No'))
    fireEvent.click(screen.getByRole('button', { name: 'Comprobar respuestas' }))

    expect(await screen.findByText(/Incorrecto/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Marcar completada' })).toBeDisabled()
    expect(completeLesson).not.toHaveBeenCalled()
  })

  it('habilita y guarda el perfil tras aprobar el quiz y completar la lección', async () => {
    renderLesson('riesgo-y-rentabilidad')

    expect(
      await screen.findByText('Al completarla podrás definir tu perfil de riesgo.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Sí'))
    fireEvent.click(screen.getByRole('button', { name: 'Comprobar respuestas' }))
    expect(await screen.findByRole('status')).toHaveTextContent('¡Muy bien!')

    fireEvent.click(screen.getByRole('button', { name: 'Marcar completada' }))

    fireEvent.click(await screen.findByLabelText(/Agresivo/))
    fireEvent.click(screen.getByRole('button', { name: 'Guardar perfil' }))

    expect(await screen.findByText(/Perfil guardado/)).toBeInTheDocument()
    expect(saveRiskProfile).toHaveBeenCalledWith('agresivo', 'token-de-prueba')
    expect(completeLesson).toHaveBeenCalledWith('risk', 'token-de-prueba')
    expect(await screen.findByText('Ver sugerencias para tu perfil')).toBeInTheDocument()
  })
})
