import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { InvestmentDetailPage } from './InvestmentDetailPage'
import { getCategories, getInvestment, getInvestmentCover } from '../lib/api'
import type { Investment } from '../types/api'

vi.mock('../lib/api', () => ({
  getInvestment: vi.fn(),
  getInvestmentCover: vi.fn(),
  getCategories: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ token: null, user: null, loading: false }),
}))

const investment: Investment = {
  id: '1',
  name: 'CDT bancario',
  slug: 'cdt-bancario',
  summary: 'Tasa fija pactada al inicio del plazo.',
  minimum_amount: '1000000',
  risk_level: 'bajo',
  horizon_months: 12,
  category_id: 'cat-cdt',
  published: true,
  disclaimer: 'No garantiza rendimientos.',
  how_it_works: 'Le prestas tu dinero a un banco durante un plazo fijo.',
  pros: ['Sabes cuánto vas a ganar'],
  cons: ['No puedes retirar antes'],
  liquidity: 'Baja hasta el vencimiento.',
  regulator: 'Superintendencia Financiera de Colombia',
  lesson_slug: 'tipos-de-inversion',
}

describe('Detalle de inversión', () => {
  afterEach(() => {
    cleanup()
    vi.resetAllMocks()
  })

  it('muestra la ficha educativa y enlaza la lección relacionada', async () => {
    vi.mocked(getInvestment).mockResolvedValue(investment)
    vi.mocked(getCategories).mockResolvedValue([
      {
        id: 'cat-cdt',
        name: 'Depósitos a término fijo',
        slug: 'cdt',
        description: null,
        published: true,
        content: '## ¿Qué es un CDT?\n\nUn acuerdo con un banco a plazo fijo.',
      },
    ])
    render(
      <MemoryRouter initialEntries={['/inversiones/cdt-bancario']}>
        <Routes>
          <Route path="/inversiones/:slug" element={<InvestmentDetailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'CDT bancario' })).toBeInTheDocument()
    expect(screen.getByText(/Le prestas tu dinero/)).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: '¿Qué es un CDT?' })).toBeInTheDocument()
    expect(screen.getByText('Sabes cuánto vas a ganar')).toBeInTheDocument()
    expect(screen.getByText('No puedes retirar antes')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lee la lección relacionada' })).toHaveAttribute(
      'href',
      '/lecciones/tipos-de-inversion',
    )
    // Sin sesión no se pide la portada (familia de usuario del Abstract Factory).
    expect(getInvestmentCover).not.toHaveBeenCalled()
  })
})
