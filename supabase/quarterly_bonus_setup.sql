-- 季分紅統計專區（QuarterlyBonus.html）
-- 原始資料不對外開放：網頁只能透過下面三個函式送出、撤回、讀取「統計結果」。
-- 隱私規則：未滿 3 筆的組別不回傳；未滿 5 筆不回傳箱型圖；中位數與箱子四捨五入到千元，鬚線與離群值到 5 千元，月數到 0.1。
create table if not exists public.quarterly_bonus_reports (
  id bigint generated always as identity primary key,
  period text not null check (period ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
  grade text not null check (grade ~ '^[A-Z][A-Z0-9]$'),
  rating smallint not null check (rating between 1 and 5),
  monthly_salary integer not null check (monthly_salary between 20000 and 1000000),
  bonus integer not null check (bonus between 0 and 10000000),
  months numeric generated always as (bonus::numeric / monthly_salary) stored,
  visitor_token uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (period, visitor_token),
  check (bonus <= monthly_salary::bigint * 24)
);
create index if not exists quarterly_bonus_updated_idx on public.quarterly_bonus_reports (updated_at);
alter table public.quarterly_bonus_reports enable row level security;
revoke all on public.quarterly_bonus_reports from anon, authenticated;
comment on table public.quarterly_bonus_reports is 'Anonymous self-reported quarterly bonus. No direct public access; RPC returns aggregates only.';

create or replace function public.submit_quarterly_bonus(
  p_period text, p_grade text, p_rating integer, p_salary integer, p_bonus integer, p_token uuid
) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null then raise exception 'missing_token'; end if;
  -- 目前開放填寫的期別；新的一季在這裡加上新期別
  if p_period is null or p_period not in ('2027-01') then raise exception 'period_closed'; end if;
  -- 全站每分鐘上限，避免被灌票
  if (select count(*) from public.quarterly_bonus_reports where updated_at > now() - interval '1 minute') >= 60 then
    raise exception 'too_busy';
  end if;
  insert into public.quarterly_bonus_reports (period, grade, rating, monthly_salary, bonus, visitor_token)
  values (p_period, upper(btrim(p_grade)), p_rating, p_salary, p_bonus, p_token)
  on conflict (period, visitor_token) do update
    set grade = excluded.grade, rating = excluded.rating, monthly_salary = excluded.monthly_salary,
        bonus = excluded.bonus, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.withdraw_quarterly_bonus(p_period text, p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  delete from public.quarterly_bonus_reports where period = p_period and visitor_token = p_token;
  get diagnostics v = row_count;
  return jsonb_build_object('ok', true, 'removed', v);
end $$;

create or replace function public.get_quarterly_bonus_stats(p_period text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with r as (
    select grade, rating::integer as rating, bonus::numeric as bonus, months
    from public.quarterly_bonus_reports where period = p_period
  ), g as (
    select grouping(grade) as gg, grouping(rating) as gr, grade, rating, count(*)::integer as n,
      percentile_cont(array[0.25,0.5,0.75]) within group (order by bonus::double precision) as b,
      percentile_cont(array[0.25,0.5,0.75]) within group (order by months::double precision) as m
    from r group by grouping sets ((), (grade), (rating), (grade, rating))
  ), w as (
    -- 箱型圖：鬚線 = 1.5×IQR 範圍內的最低／最高；範圍外是離群值。滿 5 筆才算，金額取到 5 千元。
    select g.*, x.* from g left join lateral (
      select
        round(min(r.bonus) filter (where bi) / 5000) * 5000 as b_lo,
        round(max(r.bonus) filter (where bi) / 5000) * 5000 as b_hi,
        jsonb_agg(round(r.bonus / 5000) * 5000 order by r.bonus) filter (where not bi) as b_out,
        round(min(r.months) filter (where mi), 1) as m_lo,
        round(max(r.months) filter (where mi), 1) as m_hi,
        jsonb_agg(round(r.months, 1) order by r.months) filter (where not mi) as m_out
      from (
        select r0.bonus, r0.months,
          r0.bonus between (g.b[1] - 1.5 * (g.b[3] - g.b[1]))::numeric and (g.b[3] + 1.5 * (g.b[3] - g.b[1]))::numeric as bi,
          r0.months between (g.m[1] - 1.5 * (g.m[3] - g.m[1]))::numeric - 0.000001 and (g.m[3] + 1.5 * (g.m[3] - g.m[1]))::numeric + 0.000001 as mi
        from r r0 where (g.gg = 1 or r0.grade = g.grade) and (g.gr = 1 or r0.rating = g.rating)
      ) r
    ) x on g.n >= 5
  ), o as (
    select gg, gr, n, jsonb_strip_nulls(jsonb_build_object(
      'grade', grade, 'rating', rating, 'n', n,
      'bonus', round(b[2]::numeric, -3), 'months', round(m[2]::numeric, 1),
      'bonus_q1', case when n >= 5 then round(b[1]::numeric, -3) end,
      'bonus_q3', case when n >= 5 then round(b[3]::numeric, -3) end,
      'months_q1', case when n >= 5 then round(m[1]::numeric, 1) end,
      'months_q3', case when n >= 5 then round(m[3]::numeric, 1) end,
      'bonus_lo', least(b_lo, case when n >= 5 then round(b[1]::numeric, -3) end),
      'bonus_hi', greatest(b_hi, case when n >= 5 then round(b[3]::numeric, -3) end),
      'bonus_out', b_out,
      'months_lo', least(m_lo, case when n >= 5 then round(m[1]::numeric, 1) end),
      'months_hi', greatest(m_hi, case when n >= 5 then round(m[3]::numeric, 1) end),
      'months_out', m_out)) as j
    from w
  )
  select jsonb_build_object(
    'total', (select count(*) from r),
    'overall', (select j from o where gg = 1 and gr = 1 and n >= 3),
    'by_grade', coalesce((select jsonb_agg(j) from o where gg = 0 and gr = 1 and n >= 3), '[]'::jsonb),
    'by_rating', coalesce((select jsonb_agg(j) from o where gg = 1 and gr = 0 and n >= 3), '[]'::jsonb),
    'cells', coalesce((select jsonb_agg(j) from o where gg = 0 and gr = 0 and n >= 3), '[]'::jsonb),
    'waiting_grades', (select count(*) from o where gg = 0 and gr = 1 and n < 3),
    -- 月數分布：每 0.5 個月一格，滿 10 筆才提供
    'hist', case when (select count(*) from r) >= 10 then
      (select jsonb_agg(jsonb_build_object('from', x.k * 0.5, 'n', x.n) order by x.k)
       from (select floor(months / 0.5) as k, count(*) as n from r group by 1) x) end
  );
$$;

revoke all on function public.submit_quarterly_bonus(text,text,integer,integer,integer,uuid) from public;
revoke all on function public.withdraw_quarterly_bonus(text,uuid) from public;
revoke all on function public.get_quarterly_bonus_stats(text) from public;
grant execute on function public.submit_quarterly_bonus(text,text,integer,integer,integer,uuid) to anon, authenticated;
grant execute on function public.withdraw_quarterly_bonus(text,uuid) to anon, authenticated;
grant execute on function public.get_quarterly_bonus_stats(text) to anon, authenticated;

-- ===== 2026-12-23 追加：逐筆清單 =====
-- listed：填寫時已看到「會公開逐筆清單」說明的資料才是 true；舊頁面送出的不列出。
alter table public.quarterly_bonus_reports add column if not exists listed boolean not null default false;
drop function if exists public.submit_quarterly_bonus(text,text,integer,integer,integer,uuid);
create or replace function public.submit_quarterly_bonus(
  p_period text, p_grade text, p_rating integer, p_salary integer, p_bonus integer, p_token uuid, p_listed boolean default false
) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null then raise exception 'missing_token'; end if;
  -- 目前開放填寫的期別；新的一季在這裡加上新期別
  if p_period is null or p_period not in ('2027-01') then raise exception 'period_closed'; end if;
  if (select count(*) from public.quarterly_bonus_reports where updated_at > now() - interval '1 minute') >= 60 then
    raise exception 'too_busy';
  end if;
  insert into public.quarterly_bonus_reports (period, grade, rating, monthly_salary, bonus, visitor_token, listed)
  values (p_period, upper(btrim(p_grade)), p_rating, p_salary, p_bonus, p_token, coalesce(p_listed, false))
  on conflict (period, visitor_token) do update
    set grade = excluded.grade, rating = excluded.rating, monthly_salary = excluded.monthly_salary,
        bonus = excluded.bonus, listed = excluded.listed, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;
-- 滿 50 筆才回傳內容，未滿只回傳目前筆數
create or replace function public.get_quarterly_bonus_rows(p_period text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with r as (select * from public.quarterly_bonus_reports where period = p_period and listed)
  select jsonb_build_object('n', (select count(*) from r), 'need', 50, 'rows',
    case when (select count(*) from r) >= 50 then
      (select jsonb_agg(jsonb_build_object('grade', grade, 'rating', rating, 'salary', monthly_salary, 'bonus', bonus, 'months', round(months, 2))
        order by grade, rating, monthly_salary, bonus) from r) end);
$$;
revoke all on function public.submit_quarterly_bonus(text,text,integer,integer,integer,uuid,boolean) from public;
revoke all on function public.get_quarterly_bonus_rows(text) from public;
grant execute on function public.submit_quarterly_bonus(text,text,integer,integer,integer,uuid,boolean) to anon, authenticated;
grant execute on function public.get_quarterly_bonus_rows(text) to anon, authenticated;
