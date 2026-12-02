insert into public.categories (name, slug, description, published)
values
  ('Depósitos a término fijo', 'cdt', 'Depósitos con tasa y plazo definidos.', true),
  ('Fondos de inversión colectiva', 'fic', 'Carteras administradas por una sociedad fiduciaria.', true),
  ('Fondos de capital privado', 'fcp', 'Inversiones en empresas no listadas.', true),
  ('Renta variable', 'acciones', 'Acciones listadas en la bolsa colombiana.', true),
  ('Renta fija pública', 'tes', 'Títulos de deuda pública del Estado.', true),
  ('Criptoactivos', 'cripto', 'Activos digitales de alta volatilidad.', true)
on conflict (slug) do nothing;

-- Inversiones con ficha educativa. `on conflict do update` permite volver a
-- ejecutar el seed sobre una base que ya tenía la versión corta.
insert into public.investments (
  category_id, name, slug, summary, minimum_amount, risk_level, horizon_months,
  how_it_works, pros, cons, liquidity, regulator, lesson_slug, published
)
select
  c.id, v.name, v.slug, v.summary, v.minimum_amount, v.risk_level, v.horizon_months,
  v.how_it_works, v.pros, v.cons, v.liquidity, v.regulator, v.lesson_slug, true
from (
  values
    (
      'cdt', 'CDT bancario', 'cdt-bancario',
      'Tasa fija pactada al inicio del plazo.',
      1000000, 'bajo', 12,
      $t$Le prestas tu dinero a un banco durante un plazo fijo (por ejemplo, 90, 180 o 360 días) y a cambio el banco te paga una tasa de interés que se acuerda el día que abres el CDT. Al vencimiento recibes tu capital más los intereses, o puedes renovarlo. Como la tasa queda fija desde el inicio, sabes de antemano cuánto vas a recibir.$t$,
      array[
        'Sabes desde el inicio cuánto vas a ganar',
        'Los depósitos en entidades inscritas a Fogafín cuentan con seguro de depósitos hasta un tope por persona y entidad',
        'Es fácil de abrir en bancos y aplicaciones'
      ],
      array[
        'En general no puedes retirar el dinero antes del vencimiento',
        'Si la inflación sube, la ganancia real puede ser baja',
        'Los rendimientos tienen retención en la fuente'
      ],
      'Baja: el dinero queda comprometido hasta el vencimiento.',
      'Superintendencia Financiera de Colombia; seguro de depósitos de Fogafín',
      'tipos-de-inversion'
    ),
    (
      'fic', 'FIC conservador', 'fic-conservador',
      'Fondo colectivo con enfoque conservador.',
      500000, 'bajo', 12,
      $t$Un fondo de inversión colectiva reúne el dinero de muchas personas y un administrador profesional (una sociedad fiduciaria o comisionista) lo invierte en una cartera diversificada. En un fondo conservador la cartera suele estar en CDT, cuentas de ahorro y bonos de corto plazo. Tu dinero se convierte en "unidades" del fondo, cuyo valor sube o baja cada día según los resultados de la cartera.$t$,
      array[
        'Diversificación desde montos bajos',
        'Gestión profesional de la cartera',
        'Muchos fondos abiertos permiten retirar el dinero en pocos días'
      ],
      array[
        'La rentabilidad no está garantizada y puede ser negativa en algunos días',
        'Cobra una comisión de administración',
        'No cuenta con el seguro de depósitos de Fogafín'
      ],
      'Media a alta: los fondos abiertos permiten retiros; los que tienen pacto de permanencia penalizan el retiro anticipado.',
      'Superintendencia Financiera de Colombia',
      'liquidez-y-plazo'
    ),
    (
      'fcp', 'Fondo de capital privado', 'fcp-inversion',
      'Participaciones en empresas privadas.',
      50000000, 'alto', 60,
      $t$Un fondo de capital privado invierte en empresas o proyectos que no cotizan en bolsa: compañías en crecimiento, inmuebles o infraestructura. El gestor compra participaciones, ayuda a que el negocio crezca y, después de varios años, busca venderlas con ganancia. El inversionista entra con un monto alto y debe esperar al final del ciclo del fondo para recuperar su dinero.$t$,
      array[
        'Acceso a negocios que no están en la bolsa',
        'Potencial de rentabilidad alto en el largo plazo',
        'Diversifica frente a inversiones tradicionales'
      ],
      array[
        'Montos mínimos muy altos',
        'El dinero queda comprometido varios años',
        'Riesgo alto: un proyecto puede no salir como se esperaba'
      ],
      'Muy baja: normalmente solo se recupera el dinero al liquidar las inversiones del fondo.',
      'Superintendencia Financiera de Colombia',
      'liquidez-y-plazo'
    ),
    (
      'acciones', 'Acciones de bolsa', 'acciones-bolsa',
      'Compra de acciones en el mercado público.',
      100000, 'alto', 36,
      $t$Una acción es una pequeña parte de una empresa. Si compras acciones de una compañía que cotiza en la Bolsa de Valores de Colombia, te vuelves socio: ganas si el precio de la acción sube o si la empresa reparte dividendos, y pierdes si el precio baja. Para comprarlas necesitas una sociedad comisionista de bolsa o una plataforma autorizada.$t$,
      array[
        'Potencial de crecimiento alto en el largo plazo',
        'Puedes recibir dividendos',
        'Se pueden vender en la bolsa en días hábiles'
      ],
      array[
        'El precio puede caer mucho en poco tiempo',
        'Requiere estudiar las empresas o diversificar bien',
        'Hay comisiones por compra y venta'
      ],
      'Alta para acciones muy negociadas; baja para acciones con poco volumen.',
      'Superintendencia Financiera de Colombia; Autorregulador del Mercado de Valores (AMV)',
      'riesgo-y-rentabilidad'
    ),
    (
      'tes', 'TES renta fija', 'tes-renta-fija',
      'Bonos del Estado colombiano.',
      100000, 'bajo', 24,
      $t$Los TES son títulos de deuda que emite el Gobierno Nacional a través del Ministerio de Hacienda. Al comprarlos le prestas dinero al Estado, que se compromete a pagarte intereses (cupones) y devolverte el capital en una fecha definida. Si los vendes antes del vencimiento, su precio en el mercado puede ser mayor o menor al que pagaste, según cómo se muevan las tasas de interés.$t$,
      array[
        'El emisor es el Gobierno Nacional',
        'Pagos de intereses conocidos',
        'Existe un mercado secundario para venderlos antes del vencimiento'
      ],
      array[
        'Si las tasas de interés suben, su precio de mercado baja',
        'Requiere un intermediario para comprarlos',
        'Plazos largos en muchos casos'
      ],
      'Media: se pueden vender antes, pero al precio que tenga el mercado ese día.',
      'Ministerio de Hacienda (emisor); Superintendencia Financiera de Colombia (intermediarios)',
      'tipos-de-inversion'
    ),
    (
      'cripto', 'Criptoactivo', 'cripto-activo',
      'Activo digital con alta volatilidad.',
      50000, 'alto', 12,
      $t$Un criptoactivo es un activo digital que se registra en una red descentralizada (blockchain), como bitcoin. Su precio depende solo de la oferta y la demanda, por eso puede subir o bajar con fuerza en horas. En Colombia no es moneda de curso legal y las plataformas de intercambio no están vigiladas como un banco, así que el riesgo de pérdida o fraude es mayor.$t$,
      array[
        'Se puede comprar con montos pequeños',
        'Opera las 24 horas',
        'Potencial de ganancias altas en periodos cortos'
      ],
      array[
        'Volatilidad muy alta: puede perder gran parte de su valor',
        'No tiene la protección de una entidad vigilada ni seguro de depósitos',
        'Riesgo de estafas y de perder el acceso a la billetera'
      ],
      'Alta en plataformas grandes, aunque el precio al vender puede ser muy distinto al de compra.',
      'Sin vigilancia como valor; la Superintendencia Financiera advierte sobre sus riesgos',
      'comparar-alternativas'
    )
) as v(
  category_slug, name, slug, summary, minimum_amount, risk_level, horizon_months,
  how_it_works, pros, cons, liquidity, regulator, lesson_slug
)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do update set
  summary = excluded.summary,
  how_it_works = excluded.how_it_works,
  pros = excluded.pros,
  cons = excluded.cons,
  liquidity = excluded.liquidity,
  regulator = excluded.regulator,
  lesson_slug = excluded.lesson_slug;

-- Lecciones en Markdown. Las cifras son orientativas y educativas.
insert into public.lessons (
  title, slug, summary, position, reading_minutes, content, quiz, published
)
values
(
  'Qué es una inversión',
  'que-es-una-inversion',
  'La diferencia entre ahorrar e invertir, por qué la inflación importa y cómo funciona el interés compuesto.',
  1, 7,
  $md$Invertir es **poner tu dinero a trabajar hoy para tener más en el futuro**. A cambio de esa posible ganancia aceptas algo: esperar un tiempo, asumir un riesgo, o ambas cosas.

## Ahorrar no es lo mismo que invertir

**Ahorrar** es guardar una parte de lo que ganas. **Invertir** es usar ese ahorro para comprar algo que pueda generar rendimientos: un CDT, una participación en un fondo, acciones de una empresa o bonos del Estado.

| | Ahorro | Inversión |
| --- | --- | --- |
| Objetivo | Tener dinero disponible | Hacer crecer el dinero |
| Riesgo | Muy bajo | De bajo a muy alto |
| Rendimiento | Bajo o nulo | Mayor, pero no garantizado |
| Plazo | Inmediato | Meses o años |

Lo ideal es hacer las dos cosas: primero un **fondo de emergencia** (de 3 a 6 meses de gastos) en algo seguro y disponible, y después invertir el dinero que no vas a necesitar pronto.

## El enemigo silencioso: la inflación

La inflación es el aumento general de los precios. Si los precios suben 5 % en un año, un millón de pesos guardado debajo del colchón compra menos al año siguiente: lo que hoy cuesta $1.000.000 costará $1.050.000.

Por eso **no invertir también tiene un costo**: tu dinero pierde poder de compra. Una inversión solo te hace más rico de verdad si su rentabilidad supera la inflación. A eso se le llama **rentabilidad real**.

> **Ejemplo:** un CDT paga 9 % al año y la inflación fue 5 %. Tu ganancia real es de aproximadamente 4 %.

## El interés compuesto

Cuando reinviertes las ganancias, la siguiente vez ganas intereses sobre tu dinero **y** sobre los intereses anteriores. Ese efecto bola de nieve es el interés compuesto.

Si inviertes $1.000.000 al 10 % efectivo anual y reinviertes todo:

| Año | Saldo aproximado |
| --- | --- |
| 1 | $1.100.000 |
| 3 | $1.331.000 |
| 5 | $1.610.510 |
| 10 | $2.593.742 |

En 10 años el dinero casi se triplica sin aportar un peso más. Una regla rápida, la **regla del 72**: divide 72 entre la tasa anual y obtienes en cuántos años se duplica tu dinero (72 ÷ 10 ≈ 7,2 años).

## Antes de invertir, pregúntate

1. **¿Para qué es este dinero?** Una meta concreta te ayuda a elegir el plazo.
2. **¿Cuándo lo voy a necesitar?** Si es en pocos meses, no lo pongas en algo volátil.
3. **¿Cuánto podría perder sin que me afecte?** Esa es tu tolerancia al riesgo.

## Ideas clave

- Invertir es renunciar a usar el dinero hoy a cambio de un posible beneficio futuro.
- La inflación reduce el poder de compra del dinero que no se invierte.
- El interés compuesto premia la paciencia: el tiempo es tu mejor aliado.
- Arma primero un fondo de emergencia y después invierte.$md$,
  $q$[
    {
      "question": "¿Cuál es la principal diferencia entre ahorrar e invertir?",
      "options": [
        "Ahorrar busca hacer crecer el dinero asumiendo riesgo",
        "Invertir busca hacer crecer el dinero, con un riesgo y un plazo",
        "No hay diferencia, son sinónimos"
      ],
      "answer": 1,
      "explanation": "Ahorrar es guardar dinero disponible; invertir es ponerlo a trabajar aceptando riesgo y plazo."
    },
    {
      "question": "Si tu inversión rinde 6 % y la inflación es 6 %, ¿cuál es tu ganancia real aproximada?",
      "options": ["6 %", "12 %", "0 %"],
      "answer": 2,
      "explanation": "La rentabilidad real descuenta la inflación: 6 % − 6 % ≈ 0 %."
    },
    {
      "question": "Según la regla del 72, ¿en cuántos años se duplica un dinero que rinde 8 % anual?",
      "options": ["Unos 9 años", "Unos 5 años", "Unos 15 años"],
      "answer": 0,
      "explanation": "72 ÷ 8 = 9 años, aproximadamente."
    }
  ]$q$::jsonb,
  true
),
(
  'Riesgo y rentabilidad',
  'riesgo-y-rentabilidad',
  'Por qué a mayor rentabilidad esperada hay más riesgo, qué es la volatilidad y cuál es tu perfil de inversionista.',
  2, 8,
  $md$Es la regla más importante de las inversiones: **a mayor rentabilidad esperada, mayor riesgo**. Nadie te va a pagar mucho por algo seguro. Si alguien promete ganancias altas y sin riesgo, desconfía.

## Qué es el riesgo

En inversiones, riesgo es **la posibilidad de que el resultado sea distinto al esperado**, incluso perder parte del dinero. Los principales tipos son:

- **Riesgo de mercado:** el precio de lo que compraste baja (por ejemplo, una acción).
- **Riesgo de crédito:** quien te debe no te paga (por ejemplo, una empresa que emitió un bono).
- **Riesgo de liquidez:** necesitas el dinero y no puedes vender rápido o a buen precio.
- **Riesgo de inflación:** tu rentabilidad no alcanza a cubrir la subida de precios.

## La volatilidad

La volatilidad mide **qué tanto sube y baja** el valor de una inversión. Un CDT casi no tiene volatilidad: sabes cuánto recibirás. Una acción puede subir 3 % un día y caer 5 % al siguiente. Un criptoactivo puede moverse 20 % en una semana.

Más volatilidad no significa que vayas a perder, pero sí que el camino será más agitado y que **el momento en que necesites el dinero importa mucho**.

## La escalera riesgo-rentabilidad

| Alternativa | Riesgo | Rentabilidad esperada | Plazo sugerido |
| --- | --- | --- | --- |
| Cuenta de ahorros | Muy bajo | Muy baja | Inmediato |
| CDT | Bajo | Baja a media | 3 a 12 meses |
| TES y FIC conservador | Bajo a medio | Media | 1 a 3 años |
| Acciones | Alto | Alta, no garantizada | Más de 3 años |
| Fondos de capital privado | Alto | Alta, no garantizada | Más de 5 años |
| Criptoactivos | Muy alto | Muy incierta | Solo dinero que puedas perder |

## El plazo reduce el riesgo

Con más tiempo, las caídas tienen oportunidad de recuperarse. Por eso las inversiones volátiles se recomiendan para **metas de largo plazo** y las estables para metas cercanas.

## Diversificar: no poner todos los huevos en la misma canasta

Si repartes tu dinero entre varias alternativas, una caída en una de ellas pesa menos en el total. Diversificar no elimina el riesgo, pero lo reduce.

## ¿Cuál es tu perfil?

- **Conservador:** prioriza no perder. Acepta rentabilidades bajas a cambio de estabilidad.
- **Moderado:** acepta algunas caídas temporales para buscar más rentabilidad.
- **Agresivo:** busca la mayor rentabilidad posible y tolera caídas fuertes, con plazos largos.

Al completar esta lección podrás elegir tu perfil en VELMORA y recibir sugerencias acordes.

## Ideas clave

- Más rentabilidad esperada siempre implica más riesgo.
- La volatilidad mide qué tanto cambia el valor de una inversión.
- El plazo y la diversificación ayudan a manejar el riesgo.
- Tu perfil depende de tu objetivo, tu plazo y cuánto puedes perder sin afectarte.$md$,
  $q$[
    {
      "question": "Alguien te ofrece 10 % mensual garantizado y sin riesgo. ¿Qué indica la regla riesgo-rentabilidad?",
      "options": [
        "Es una gran oportunidad",
        "Es una señal de alerta: rentabilidad alta sin riesgo no existe",
        "Es normal para inversiones en Colombia"
      ],
      "answer": 1,
      "explanation": "A mayor rentabilidad, mayor riesgo. Una promesa así suele indicar una estafa."
    },
    {
      "question": "¿Qué mide la volatilidad?",
      "options": [
        "Qué tanto sube y baja el valor de una inversión",
        "El monto mínimo para invertir",
        "Los impuestos que se pagan"
      ],
      "answer": 0,
      "explanation": "La volatilidad mide las variaciones del valor en el tiempo."
    },
    {
      "question": "Necesitas el dinero en 4 meses para una matrícula. ¿Qué es más adecuado?",
      "options": ["Acciones", "Criptoactivos", "Un CDT o un fondo conservador"],
      "answer": 2,
      "explanation": "Para plazos cortos conviene una alternativa estable y con fecha de disponibilidad conocida."
    }
  ]$q$::jsonb,
  true
),
(
  'Tipos de inversión en Colombia',
  'tipos-de-inversion',
  'CDT, fondos de inversión colectiva, TES, acciones, fondos de capital privado y criptoactivos: cómo funciona cada uno.',
  3, 9,
  $md$En Colombia hay alternativas para casi cualquier monto y perfil. Conocer cómo funciona cada una te ayuda a elegir con criterio y no solo por la rentabilidad que anuncian.

## CDT (Certificado de Depósito a Término)

Le prestas dinero a un banco por un plazo fijo y él te paga una **tasa pactada desde el inicio**. Es una de las opciones más conocidas para empezar.

- **Para quién:** perfiles conservadores y metas de corto o mediano plazo.
- **A tener en cuenta:** en general no puedes retirar el dinero antes del vencimiento. Los depósitos en entidades inscritas a Fogafín tienen un seguro de depósitos hasta un tope por persona y por entidad.

## Fondos de Inversión Colectiva (FIC)

Muchas personas juntan su dinero y un administrador profesional lo invierte. Hay fondos conservadores (CDT, bonos de corto plazo), moderados y de acciones.

- **Para quién:** quien quiere diversificar con poco dinero y no tiene tiempo de gestionar.
- **A tener en cuenta:** cobran comisión de administración y la rentabilidad varía cada día.

## TES (Títulos de Tesorería)

Son bonos que emite el Gobierno Nacional. Le prestas al Estado y recibes intereses periódicos.

- **Para quién:** perfiles conservadores o moderados con plazos de uno o más años.
- **A tener en cuenta:** si los vendes antes del vencimiento, el precio depende de las tasas de interés del momento.

## Acciones

Compras una parte de una empresa que cotiza en la bolsa. Ganas si el precio sube o si la empresa reparte dividendos.

- **Para quién:** perfiles moderados o agresivos con horizonte de varios años.
- **A tener en cuenta:** el precio puede caer con fuerza. Diversificar entre varias empresas o usar un fondo reduce el riesgo.

## Fondos de Capital Privado (FCP)

Invierten en empresas o proyectos que no están en la bolsa, como inmobiliarios o de infraestructura.

- **Para quién:** inversionistas con montos altos y la posibilidad de inmovilizar el dinero por años.
- **A tener en cuenta:** baja liquidez y montos mínimos elevados.

## Criptoactivos

Activos digitales como bitcoin, que funcionan en redes descentralizadas.

- **Para quién:** solo con dinero que puedas perder por completo.
- **A tener en cuenta:** no son moneda de curso legal en Colombia, son muy volátiles y las plataformas no están vigiladas como un banco.

## Comparación rápida

| Alternativa | Riesgo | Liquidez | Monto para empezar |
| --- | --- | --- | --- |
| CDT | Bajo | Baja hasta el vencimiento | Bajo a medio |
| FIC conservador | Bajo | Alta en fondos abiertos | Bajo |
| TES | Bajo a medio | Media | Medio |
| Acciones | Alto | Alta en acciones muy negociadas | Bajo |
| FCP | Alto | Muy baja | Muy alto |
| Criptoactivos | Muy alto | Alta, con precio incierto | Muy bajo |

## Quién vigila

La **Superintendencia Financiera de Colombia** vigila a bancos, fiduciarias, comisionistas de bolsa y fondos. Antes de invertir, verifica que la entidad aparezca en su lista de entidades vigiladas.

## Ideas clave

- Cada alternativa combina de forma distinta riesgo, liquidez y monto mínimo.
- El CDT y los FIC conservadores son puntos de partida comunes.
- Las acciones y los fondos de capital privado son para plazos largos.
- Verifica siempre que la entidad esté vigilada por la Superintendencia Financiera.$md$,
  $q$[
    {
      "question": "¿Qué alternativa te convierte en socio de una empresa?",
      "options": ["Un CDT", "Una acción", "Un TES"],
      "answer": 1,
      "explanation": "Una acción es una parte de la propiedad de una empresa."
    },
    {
      "question": "¿Quién emite los TES?",
      "options": ["Los bancos", "Las empresas privadas", "El Gobierno Nacional"],
      "answer": 2,
      "explanation": "Los TES son títulos de deuda pública del Gobierno Nacional."
    },
    {
      "question": "¿Dónde verificas que una entidad esté autorizada para captar o administrar tu dinero?",
      "options": [
        "En sus redes sociales",
        "En la lista de entidades vigiladas de la Superintendencia Financiera",
        "Preguntando a otros inversionistas"
      ],
      "answer": 1,
      "explanation": "La Superintendencia Financiera publica las entidades que vigila."
    }
  ]$q$::jsonb,
  true
),
(
  'Liquidez y plazo',
  'liquidez-y-plazo',
  'Qué tan rápido puedes recuperar tu dinero, por qué importa y cómo alinear cada inversión con tus metas.',
  4, 6,
  $md$La **liquidez** es qué tan rápido puedes convertir una inversión en dinero disponible sin perder valor. Es una característica que mucha gente olvida hasta que necesita el dinero.

## Liquidez alta y baja

- **Liquidez alta:** puedes retirar el dinero en horas o pocos días. Ejemplos: cuenta de ahorros, fondos abiertos sin pacto de permanencia.
- **Liquidez media:** puedes vender, pero quizá a un precio distinto al que esperabas. Ejemplos: TES y acciones.
- **Liquidez baja:** el dinero queda comprometido hasta una fecha. Ejemplos: CDT y fondos de capital privado.

Normalmente, **a menor liquidez, mayor rentabilidad esperada**: te pagan por comprometer tu dinero.

## El plazo de cada meta

Organiza tus metas por plazo y usa la alternativa adecuada para cada una:

| Meta | Plazo | Alternativas sugeridas |
| --- | --- | --- |
| Fondo de emergencia | Inmediato | Cuenta de ahorros, FIC abierto conservador |
| Viaje o matrícula | Menos de 1 año | CDT de corto plazo, FIC conservador |
| Cuota inicial de vivienda | 1 a 5 años | CDT escalonados, TES, FIC moderado |
| Retiro o patrimonio | Más de 5 años | Acciones, fondos de acciones, capital privado |

## La estrategia de escalera

En lugar de poner todo en un solo CDT a un año, puedes dividirlo en varios con vencimientos distintos (3, 6, 9 y 12 meses). Así cada cierto tiempo tienes dinero disponible y, si no lo necesitas, lo reinviertes.

> **Ejemplo:** con $4.000.000 abres cuatro CDT de $1.000.000 a 3, 6, 9 y 12 meses. Cada trimestre vence uno.

## Pacto de permanencia

Algunos fondos exigen que el dinero se quede un tiempo mínimo. Si retiras antes, pagas una **penalidad**. Léelo en el reglamento del fondo antes de entrar.

## Ideas clave

- La liquidez es la facilidad de recuperar el dinero sin perder valor.
- Menos liquidez suele significar más rentabilidad esperada.
- Asigna a cada meta una inversión con un plazo compatible.
- Revisa si hay pacto de permanencia o penalidades por retiro anticipado.$md$,
  $q$[
    {
      "question": "¿Qué es la liquidez de una inversión?",
      "options": [
        "Su rentabilidad anual",
        "La facilidad de convertirla en dinero sin perder valor",
        "El monto mínimo para entrar"
      ],
      "answer": 1,
      "explanation": "Liquidez es qué tan rápido y sin pérdida recuperas el dinero."
    },
    {
      "question": "¿Dónde conviene tener el fondo de emergencia?",
      "options": [
        "En acciones",
        "En un fondo de capital privado",
        "En una alternativa de liquidez alta y bajo riesgo"
      ],
      "answer": 2,
      "explanation": "El fondo de emergencia debe estar disponible de inmediato y sin riesgo de pérdida."
    },
    {
      "question": "¿Qué ventaja tiene una escalera de CDT?",
      "options": [
        "Tener dinero disponible periódicamente",
        "Evitar todos los impuestos",
        "Garantizar rentabilidades altas"
      ],
      "answer": 0,
      "explanation": "Al escalonar vencimientos, cada cierto tiempo se libera una parte del dinero."
    }
  ]$q$::jsonb,
  true
),
(
  'Costos e impuestos',
  'costos-e-impuestos',
  'Comisiones, el 4x1000, la retención en la fuente y por qué debes comparar la rentabilidad neta.',
  5, 6,
  $md$Dos inversiones con la misma rentabilidad anunciada pueden dejarte resultados muy distintos. La diferencia está en los **costos** y los **impuestos**. Lo que importa es la **rentabilidad neta**: lo que realmente queda en tu bolsillo.

## Tasa efectiva anual (E.A.)

Las entidades pueden anunciar tasas de distintas formas (nominal, mensual, efectiva). Para comparar, usa siempre la **tasa efectiva anual (E.A.)**, que ya incluye el efecto de la capitalización de intereses.

> Una tasa de 1 % mensual no es 12 % E.A.: al capitalizar cada mes equivale a cerca de 12,7 % E.A.

## Comisiones

- **Comisión de administración:** la cobran los fondos de inversión colectiva, como un porcentaje anual del dinero administrado.
- **Comisión de compra y venta:** la cobran las comisionistas de bolsa o plataformas al negociar acciones o bonos.
- **Cuotas de manejo:** algunas cuentas o plataformas cobran una tarifa fija.

Una comisión de 1,5 % anual parece pequeña, pero en un fondo que rinde 8 % se lleva casi una quinta parte de la ganancia.

## Impuestos más comunes

- **Gravamen a los movimientos financieros (4x1000):** se cobra 4 pesos por cada 1.000 que retiras o transfieres desde cuentas. Puedes marcar una cuenta de ahorros como exenta hasta cierto tope mensual.
- **Retención en la fuente:** se descuenta de los rendimientos financieros, por ejemplo de los intereses de un CDT. Es un anticipo del impuesto de renta.
- **Declaración de renta:** los rendimientos y el patrimonio cuentan para saber si debes declarar y cuánto pagar.

Los porcentajes y topes cambian con la normativa tributaria; consúltalos con tu entidad o con la DIAN antes de invertir.

## Cómo comparar bien

| Pregunta | Por qué importa |
| --- | --- |
| ¿La tasa es E.A.? | Permite comparar alternativas en la misma unidad |
| ¿Qué comisiones cobra? | Reducen la rentabilidad cada año |
| ¿Tiene retención en la fuente? | Reduce lo que recibes en cada pago |
| ¿Hay penalidad por retiro? | Puede convertir una ganancia en pérdida |

## Ideas clave

- Compara siempre la rentabilidad neta, no solo la anunciada.
- Usa la tasa efectiva anual para comparar.
- Las comisiones pequeñas pesan mucho con los años.
- El 4x1000 y la retención en la fuente afectan lo que recibes.$md$,
  $q$[
    {
      "question": "¿Qué tasa debes usar para comparar inversiones?",
      "options": ["La tasa nominal", "La tasa efectiva anual (E.A.)", "La tasa mensual"],
      "answer": 1,
      "explanation": "La E.A. incluye la capitalización y permite comparar en la misma unidad."
    },
    {
      "question": "¿Qué es el 4x1000?",
      "options": [
        "Una comisión de los fondos",
        "Un impuesto a los movimientos financieros",
        "Una tasa de interés"
      ],
      "answer": 1,
      "explanation": "Es el gravamen a los movimientos financieros: 4 pesos por cada 1.000."
    },
    {
      "question": "¿Qué es la rentabilidad neta?",
      "options": [
        "La rentabilidad anunciada por la entidad",
        "Lo que queda después de costos e impuestos",
        "La rentabilidad antes de inflación"
      ],
      "answer": 1,
      "explanation": "La neta descuenta comisiones e impuestos: es lo que realmente ganas."
    }
  ]$q$::jsonb,
  true
),
(
  'Cómo comparar alternativas',
  'comparar-alternativas',
  'Un método paso a paso para elegir según tu perfil y objetivos, y las señales para reconocer una estafa.',
  6, 8,
  $md$Ya conoces el riesgo, la liquidez, los costos y los tipos de inversión. Esta lección los junta en un método sencillo para decidir, y te enseña a reconocer cuándo una oferta es demasiado buena para ser verdad.

## Método en cinco pasos

1. **Define la meta y el plazo.** "Cuota inicial en 3 años" es mejor que "ganar plata".
2. **Conoce tu perfil.** ¿Conservador, moderado o agresivo? Sé honesto sobre cuánto podrías perder.
3. **Filtra por liquidez.** Descarta lo que no te devuelva el dinero cuando lo necesites.
4. **Compara la rentabilidad neta.** Usa la tasa E.A. y descuenta comisiones e impuestos.
5. **Verifica la entidad.** Que esté vigilada por la Superintendencia Financiera.

## Ejemplo práctico

Laura tiene $5.000.000 y quiere usarlos para un posgrado en 2 años. Es de perfil moderado.

| Criterio | CDT a 1 año | FIC conservador | Acciones |
| --- | --- | --- | --- |
| Riesgo | Bajo | Bajo | Alto |
| Liquidez | Al vencimiento | Alta | Alta, precio incierto |
| Encaja con 2 años | Sí, renovándolo | Sí | Arriesgado |

Para Laura tiene sentido combinar CDT y un fondo conservador. Las acciones son demasiado volátiles para una meta tan cercana.

## Diversifica según tu perfil

Una forma orientativa de repartir el dinero de largo plazo:

| Perfil | Renta fija (CDT, TES, FIC conservador) | Renta variable (acciones, fondos de acciones) |
| --- | --- | --- |
| Conservador | 80 % a 100 % | 0 % a 20 % |
| Moderado | 50 % a 70 % | 30 % a 50 % |
| Agresivo | 20 % a 40 % | 60 % a 80 % |

Son referencias educativas, no una asesoría personalizada.

## Señales de alerta: cómo reconocer una estafa

Las pirámides y la captación ilegal de dinero siguen engañando a miles de personas. Desconfía si:

- Te **prometen rentabilidades altas y garantizadas**, por ejemplo 5 % o 10 % mensual.
- Te **presionan** para decidir rápido ("solo quedan cupos hoy").
- Ganas por **traer a más personas**.
- La entidad **no aparece** en la lista de vigiladas de la Superintendencia Financiera.
- Te piden **consignar a cuentas personales** o enviar criptoactivos a desconocidos.
- No hay contrato ni reglamento claro, o no puedes retirar tu dinero cuando quieres.

Si algo parece demasiado bueno para ser verdad, probablemente no lo es.

## Ideas clave

- Decide con un método: meta, perfil, liquidez, rentabilidad neta y entidad.
- Diversifica según tu perfil y tu plazo.
- Las promesas de ganancias altas y garantizadas son la principal señal de estafa.
- Verifica siempre que la entidad esté vigilada antes de entregar tu dinero.$md$,
  $q$[
    {
      "question": "¿Cuál es el primer paso para elegir una inversión?",
      "options": [
        "Buscar la rentabilidad más alta",
        "Definir la meta y el plazo",
        "Preguntar qué compran los amigos"
      ],
      "answer": 1,
      "explanation": "La meta y el plazo determinan qué alternativas tienen sentido."
    },
    {
      "question": "¿Cuál de estas es una señal de estafa?",
      "options": [
        "La entidad publica su reglamento",
        "Te prometen 8 % mensual garantizado",
        "La entidad está vigilada por la Superintendencia Financiera"
      ],
      "answer": 1,
      "explanation": "Una rentabilidad alta y garantizada es la señal más común de una pirámide."
    },
    {
      "question": "Para una meta a 2 años con perfil moderado, ¿qué combinación tiene más sentido?",
      "options": [
        "Todo en criptoactivos",
        "Todo en un fondo de capital privado",
        "CDT y un fondo conservador"
      ],
      "answer": 2,
      "explanation": "Para plazos cortos conviene renta fija con liquidez acorde a la meta."
    }
  ]$q$::jsonb,
  true
)
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  position = excluded.position,
  reading_minutes = excluded.reading_minutes,
  content = excluded.content,
  quiz = excluded.quiz,
  published = excluded.published;
