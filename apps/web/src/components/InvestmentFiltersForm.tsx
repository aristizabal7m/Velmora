import type { Category, InvestmentFilters, RiskLevel } from '../types/api'

interface Props {
  categories: Category[]
  filters: InvestmentFilters
  onChange: (filters: InvestmentFilters) => void
}

const HORIZON_OPTIONS = [
  { value: '', label: 'Sin límite de tiempo' },
  { value: '12', label: 'En 1 año o menos' },
  { value: '24', label: 'En 2 años o menos' },
  { value: '36', label: 'En 3 años o menos' },
  { value: '60', label: 'En 5 años o menos' },
]

export function InvestmentFiltersForm({ categories, filters, onChange }: Props) {
  return (
    <form className="filters" aria-label="Filtros de inversión">
      <div className="filter-field">
        <label htmlFor="filter-budget">¿Cuánto quieres invertir? (COP)</label>
        <input
          id="filter-budget"
          type="number"
          min="0"
          step="50000"
          placeholder="Ej. 1000000"
          value={filters.budget}
          aria-describedby="budget-help"
          onChange={(event) => onChange({ ...filters, budget: event.target.value })}
        />
        <span id="budget-help" className="field-help">
          Verás las alternativas cuya inversión mínima cabe en este monto.
        </span>
      </div>
      <div className="filter-field">
        <label htmlFor="filter-horizon">¿En cuánto tiempo necesitas el dinero?</label>
        <select
          id="filter-horizon"
          value={filters.horizon}
          aria-describedby="horizon-help"
          onChange={(event) => onChange({ ...filters, horizon: event.target.value })}
        >
          {HORIZON_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span id="horizon-help" className="field-help">
          Oculta las alternativas con un plazo orientativo más largo.
        </span>
      </div>
      <label>
        Nivel de riesgo
        <select
          value={filters.risk}
          onChange={(event) =>
            onChange({
              ...filters,
              risk: event.target.value as RiskLevel | '',
            })
          }
        >
          <option value="">Todos</option>
          <option value="bajo">Bajo</option>
          <option value="medio">Medio</option>
          <option value="alto">Alto</option>
        </select>
      </label>
      <label>
        Tipo de inversión
        <select
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.target.value })}
        >
          <option value="">Todos</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
    </form>
  )
}
