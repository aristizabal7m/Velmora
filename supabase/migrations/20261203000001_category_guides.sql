-- Guía educativa por tipo de inversión (Markdown), mostrada en la ficha de cada producto.

alter table public.categories
  add column content text not null default '';
