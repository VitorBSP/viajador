-- Limite de uso do Guia IA. Rode uma vez no SQL Editor do Supabase.
-- Cada aparelho pode fazer até 30 perguntas por dia, e o app inteiro até 500,
-- para ninguém esgotar a cota gratuita do Gemini. Depois de mudar este arquivo, rode-o de novo
-- no SQL Editor: o deploy do site não publica nada no Supabase.

create table if not exists public.guia_uso (
  aparelho text not null,
  dia date not null default current_date,
  perguntas integer not null default 0,
  primary key (aparelho, dia)
);

-- Sem políticas: ninguém lê ou altera a tabela pelo site, só pela função abaixo.
alter table public.guia_uso enable row level security;

create or replace function public.guia_consumir(p_aparelho text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  total integer;
  usado integer;
begin
  if p_aparelho is null or char_length(p_aparelho) not between 8 and 64 then
    return false;
  end if;
  select coalesce(sum(perguntas), 0) into total from guia_uso where dia = current_date;
  if total >= 500 then
    return false;
  end if;
  -- Só soma enquanto o aparelho está abaixo de 30: quem insiste depois do limite não consome a cota
  -- dos 500 do app. O "where" do "do update" faz a conferência e a soma na mesma instrução, sem corrida.
  insert into guia_uso (aparelho, dia, perguntas) values (p_aparelho, current_date, 1)
  on conflict (aparelho, dia) do update set perguntas = guia_uso.perguntas + 1
    where guia_uso.perguntas < 30
  returning perguntas into usado;
  return usado is not null;
end;
$$;

revoke all on function public.guia_consumir(text) from public;
grant execute on function public.guia_consumir(text) to anon;
