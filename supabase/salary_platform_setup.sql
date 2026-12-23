-- 薪情平台（日常薪情＋年度開獎）。原始資料表不直接對外開放，網頁只透過函式讀寫。
create extension if not exists http with schema extensions;
create table if not exists public.salary_reports (
  id bigint generated always as identity primary key,
  source text not null default 'web' check (source in ('web','sheet')),
  cycle integer not null,                       -- 調薪年度：每年 10/1 起算下一年度（2025/11 前 = 2025）
  grade text not null check (grade ~ '^[A-Z][A-Z0-9]{0,5}$'),
  experience numeric not null check (experience between 0 and 60),
  salary numeric not null check (salary > 0),   -- 萬元
  team text check (team in ('Site team','Global team')),
  department text check (char_length(department) <= 40),
  visitor_token uuid,
  reported_at timestamptz not null default now(),
  unique (cycle, visitor_token)
);
create table if not exists public.annual_bonus_reports (
  id bigint generated always as identity primary key,
  source text not null default 'web' check (source in ('web','sheet')),
  year integer not null check (year between 2025 and 2100),
  grade text not null check (grade ~ '^[A-Z][A-Z0-9]{0,5}$'),
  rating smallint check (rating between 1 and 5),
  raise_pct numeric not null,
  promoted boolean not null,
  rsu numeric not null default 0 check (rsu >= 0),
  visitor_token uuid,
  reported_at timestamptz not null default now(),
  unique (year, visitor_token)
);
alter table public.salary_reports enable row level security;
alter table public.annual_bonus_reports enable row level security;
revoke all on public.salary_reports, public.annual_bonus_reports from anon, authenticated;

create or replace function public.salary_cycle(p timestamptz) returns integer language sql immutable set search_path = '' as $$
  select case when p < '2025-11-01 00:00+08'::timestamptz then 2025
    else extract(year from (p at time zone 'Asia/Taipei') + interval '3 months')::integer end;
$$;

-- 明顯漏打小數點的月薪（例如 E1 填 85 萬）改成十分之一，原始數字留在 salary_raw。
-- 條件：超過同職等中位數 4 倍，而且除以 10 之後落在中位數的 0.5～1.6 倍；職等不滿 5 筆不處理。
alter table public.salary_reports add column if not exists salary_raw numeric;
create or replace function public.fix_salary_decimals() returns integer language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  with m as (select grade, percentile_cont(0.5) within group (order by salary)::numeric med from public.salary_reports group by grade having count(*) >= 5)
  update public.salary_reports r set salary_raw = r.salary, salary = round(r.salary / 10, 2)
  from m where m.grade = r.grade and r.source = 'sheet' and r.salary_raw is null and r.salary > m.med * 4 and r.salary / 10 between m.med * 0.5 and m.med * 1.6;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.fix_salary_decimals() from public, anon, authenticated;

-- 從舊的 Google 試算表重新匯入（只給後台執行）：先清掉上次匯入的，再整批寫入；網站直接填的不受影響。
create or replace function public.import_salary_sheets() returns jsonb language plpgsql security definer set search_path = '' as $$
declare m1 jsonb; b jsonb; y integer; u text; out jsonb := '{}'::jsonb; n integer;
begin
  perform set_config('http.curlopt_timeout_msec', '40000', true);
  select content::jsonb into m1 from extensions.http_get('https://script.google.com/macros/s/AKfycbyEdRQZgPNfANU58JrP3tmYtupoJKofJBjUK4UbnU8yawitwbbQNopolfGVgNOQFfJVRA/exec');
  if jsonb_typeof(m1) <> 'array' or jsonb_array_length(m1) < 100 then raise exception 'salary sheet unreadable'; end if;
  delete from public.salary_reports where source = 'sheet';
  insert into public.salary_reports (source, cycle, grade, experience, salary, team, department, reported_at)
  select 'sheet', public.salary_cycle(ts), grade, exp2, sal,
    case when team ilike 'site%' then 'Site team' when team ilike 'global%' then 'Global team' end,
    nullif(nullif(left(btrim(dept), 40), ''), '未填寫'), ts
  from (
    select max(v) filter (where k like '時間%')::timestamptz ts,
      regexp_replace(upper(max(v) filter (where k like '%GJS%')), '[^A-Z0-9]', '', 'g') grade,
      substring(max(v) filter (where k like '%年資%') from '^\s*(\d*\.?\d+)')::numeric exp,
      substring(max(v) filter (where k like '月薪%') from '^\s*(\d*\.?\d+)')::numeric sal,
      max(v) filter (where k like 'Global%') team, max(v) filter (where k like '部門%') dept
    from jsonb_array_elements(m1) with ordinality r(j, i), lateral jsonb_each_text(r.j) e(k, v) group by i
  ) s0, lateral (select case when s0.exp > 60 and s0.sal > 30 then s0.exp / 10 else s0.exp end) fx(exp2)
  where grade ~ '^[A-Z][A-Z0-9]{0,5}$' and exp2 between 0 and 60 and sal > 0;
  get diagnostics n = row_count;
  out := out || jsonb_build_object('salary_sheet', jsonb_array_length(m1), 'salary_in', n, 'salary_fixed', public.fix_salary_decimals());
  foreach y in array array[2025, 2026] loop
    u := case y when 2025 then 'AKfycbwWd9ozWC4ATM6Oeo_vzhtxjjIFjWivXR6yi-2IwZ8j3G8gvwSqypNtwinHc3q7oWwX' else 'AKfycbzkbhv1JJQTK5Ks0XB6EiUxFAlo4hjapkoBptVwDBwEopnz46oyU5eO28aY4tAhinBp' end;
    select content::jsonb into b from extensions.http_get('https://script.google.com/macros/s/' || u || '/exec');
    if jsonb_typeof(b) <> 'array' or jsonb_array_length(b) < 100 then raise exception 'bonus sheet % unreadable', y; end if;
    delete from public.annual_bonus_reports where source = 'sheet' and year = y;
    insert into public.annual_bonus_reports (source, year, grade, rating, raise_pct, promoted, rsu, reported_at)
    select 'sheet', y, grade, case when rk ~ '^\s*[1-5](\.0+)?\s*$' then rk::numeric::smallint end,
      round(case when rs > 0 and rs < 0.3 and raw_raise not like '%\%%' then rs * 100 else coalesce(rs, 0) end, 2),
      coalesce(pr ~* '(有|yes|y|是|true)' or pr = '1', false), coalesce(rsu, 0), ts
    from (
      select max(v) filter (where k like '時間%')::timestamptz ts,
        regexp_replace(upper(regexp_replace(max(v) filter (where k like '%GJS%'), '^.*>', '')), '[^A-Z0-9]', '', 'g') grade,
        max(v) filter (where k like 'Ranking%') rk,
        max(v) filter (where k like 'Annual%') raw_raise,
        substring(max(v) filter (where k like 'Annual%') from '^\s*(-?\d*\.?\d+)')::numeric rs,
        lower(max(v) filter (where k like 'Promotion%')) pr,
        substring(max(v) filter (where k like 'RSU%') from '^\s*(\d*\.?\d+)')::numeric rsu
      from jsonb_array_elements(b) with ordinality r(j, i), lateral jsonb_each_text(r.j) e(k, v) group by i
    ) s where grade ~ '^[A-Z][A-Z0-9]{0,5}$';
    get diagnostics n = row_count;
    out := out || jsonb_build_object('bonus' || y || '_sheet', jsonb_array_length(b), 'bonus' || y || '_in', n);
  end loop;
  return out;
end $$;

-- 公開清單：實際數字；填寫時間只到月份；同名部門未滿 5 筆顯示為「其他」。
create or replace function public.get_salary_rows() returns jsonb language sql stable security definer set search_path = '' as $$
  with d as (select upper(regexp_replace(department, '\s', '', 'g')) k, count(*) n from public.salary_reports where department is not null group by 1)
  select coalesce(jsonb_agg(jsonb_build_array(r.grade, r.experience, r.salary, left(r.team, 1),
      case when r.department is null then null when d.n >= 5 then d.k else '其他' end,
      r.cycle, to_char(r.reported_at at time zone 'Asia/Taipei', 'YYYY-MM')) order by r.grade, r.salary, r.experience), '[]'::jsonb)
  from public.salary_reports r left join d on d.k = upper(regexp_replace(r.department, '\s', '', 'g'));
$$;
create or replace function public.get_annual_bonus_rows() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(year, grade, rating, raise_pct, promoted::integer, rsu) order by year, grade, rating, raise_pct, rsu), '[]'::jsonb)
  from public.annual_bonus_reports;
$$;

create or replace function public.submit_salary(p_grade text, p_experience numeric, p_salary numeric, p_team text, p_department text, p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null then raise exception 'missing_token'; end if;
  if p_grade is null or upper(btrim(p_grade)) !~ '^[A-Z][A-Z0-9]$' then raise exception 'bad_grade'; end if;
  if p_salary is null or p_salary not between 2 and 100 then raise exception 'bad_salary'; end if;
  if p_experience is null or p_experience not between 0 and 50 then raise exception 'bad_experience'; end if;
  if (select count(*) from public.salary_reports where source = 'web' and reported_at > now() - interval '1 minute') >= 60 then raise exception 'too_busy'; end if;
  insert into public.salary_reports (cycle, grade, experience, salary, team, department, visitor_token)
  values (public.salary_cycle(now()), upper(btrim(p_grade)), round(p_experience, 1), round(p_salary, 2), p_team, nullif(left(btrim(p_department), 40), ''), p_token)
  on conflict (cycle, visitor_token) do update set grade = excluded.grade, experience = excluded.experience, salary = excluded.salary,
    team = excluded.team, department = excluded.department, reported_at = now();
  return jsonb_build_object('ok', true);
end $$;
create or replace function public.submit_annual_bonus(p_year integer, p_grade text, p_rating integer, p_raise numeric, p_promoted boolean, p_rsu numeric, p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_token is null then raise exception 'missing_token'; end if;
  if p_year is null or p_year not in (2025, 2026) then raise exception 'period_closed'; end if;
  if p_grade is null or upper(btrim(p_grade)) !~ '^[A-Z][A-Z0-9]$' then raise exception 'bad_grade'; end if;
  if p_rating is null or p_rating not between 1 and 5 then raise exception 'bad_rating'; end if;
  if p_raise is null or p_raise not between 0 and 100 then raise exception 'bad_raise'; end if;
  if p_rsu is null or p_rsu not between 0 and 1000000 then raise exception 'bad_rsu'; end if;
  if (select count(*) from public.annual_bonus_reports where source = 'web' and reported_at > now() - interval '1 minute') >= 60 then raise exception 'too_busy'; end if;
  insert into public.annual_bonus_reports (year, grade, rating, raise_pct, promoted, rsu, visitor_token)
  values (p_year, upper(btrim(p_grade)), p_rating, round(p_raise, 2), coalesce(p_promoted, false), round(p_rsu), p_token)
  on conflict (year, visitor_token) do update set grade = excluded.grade, rating = excluded.rating, raise_pct = excluded.raise_pct,
    promoted = excluded.promoted, rsu = excluded.rsu, reported_at = now();
  return jsonb_build_object('ok', true);
end $$;
-- p_kind：'salary' 或 '2025'／'2026'
create or replace function public.withdraw_salary(p_kind text, p_token uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n integer := 0;
begin
  if p_kind = 'salary' then
    delete from public.salary_reports where visitor_token = p_token and cycle = public.salary_cycle(now());
  elsif p_kind ~ '^20\d\d$' then
    delete from public.annual_bonus_reports where visitor_token = p_token and year = p_kind::integer;
  end if;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'removed', n);
end $$;

revoke all on function public.import_salary_sheets() from public, anon, authenticated;
revoke all on function public.salary_cycle(timestamptz) from public, anon, authenticated;
revoke all on function public.get_salary_rows(), public.get_annual_bonus_rows(), public.withdraw_salary(text,uuid),
  public.submit_salary(text,numeric,numeric,text,text,uuid), public.submit_annual_bonus(integer,text,integer,numeric,boolean,numeric,uuid) from public;
grant execute on function public.get_salary_rows(), public.get_annual_bonus_rows(), public.withdraw_salary(text,uuid),
  public.submit_salary(text,numeric,numeric,text,text,uuid), public.submit_annual_bonus(integer,text,integer,numeric,boolean,numeric,uuid) to anon, authenticated;
