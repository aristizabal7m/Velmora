-- Contenido educativo ampliado: lecciones largas con quiz y ficha de inversión.

alter table public.lessons
  add column summary text not null default '',
  add column position integer not null default 0,
  add column reading_minutes integer check (reading_minutes is null or reading_minutes > 0),
  add column quiz jsonb not null default '[]'::jsonb
    check (jsonb_typeof(quiz) = 'array');

create index lessons_position_idx on public.lessons (position);

alter table public.investments
  add column how_it_works text,
  add column pros text[] not null default '{}',
  add column cons text[] not null default '{}',
  add column liquidity text,
  add column regulator text,
  add column lesson_slug text;
