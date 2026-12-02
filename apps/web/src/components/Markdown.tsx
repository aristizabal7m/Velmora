import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * Renderiza el contenido de las lecciones (Markdown con tablas GFM).
 * react-markdown no interpreta HTML crudo, así que el contenido no puede
 * inyectar scripts.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
}
