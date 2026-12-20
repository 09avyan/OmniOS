-- Plans, subscriptions, manual payments, plan requests, audit log, money settings (owner, 20 Dec 2026).
-- Money is integer paise. The app never writes these tables: shops use RPCs, admin uses admin_* functions (0034).
-- Additive and safe to re-run.

-- ---------- plans ----------
create table if not exists public.plans (
  id text primary key,
  name text not null,
  price_month_paise int not null default 0 check (price_month_paise >= 0),
  price_year_paise int check (price_year_paise >= 0),          -- null = no yearly price (pilot plans)
  limits jsonb not null default '{}'::jsonb,                   -- phones, receipts_month, receipt_nudge, sarvam_min_month, ai_day
  features text[] not null default '{}',
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.plans enable row level security;

insert into public.plans (id, name, price_month_paise, price_year_paise, limits, features, sort) values
  ('free', 'Free', 0, 0, '{"phones":2,"receipts_month":15,"sarvam_min_month":0,"ai_day":20}', '{}', 0),
  ('plus', 'Dukaan Plus', 14900, 149900, '{"phones":4,"receipts_month":60,"receipt_nudge":40,"sarvam_min_month":60,"ai_day":100}',
    '{better_hearing,vasooli_assist,briefing_push,weekly_report,reorder_list,festival_prep,forecast}', 1),
  ('pro', 'Dukaan Pro', 29900, 299900, '{"phones":6,"receipts_month":100,"sarvam_min_month":120,"ai_day":150}',
    '{better_hearing,vasooli_assist,briefing_push,weekly_report,reorder_list,festival_prep,forecast,auto_vasooli,briefing_whatsapp,profit,supplier_dues,staff_control,monthly_statement,winback,area_forecast,printer,priority_support}', 2),
  -- pilot trial: 2 phones (owner, 20 Dec)
  ('pilot', 'Pilot', 0, null, '{"phones":2,"receipts_month":40,"sarvam_min_month":30,"ai_day":100}',
    '{better_hearing,vasooli_assist,briefing_push,weekly_report,reorder_list,festival_prep,forecast}', 3),
  ('pilot_pro', 'Pilot Pro', 9900, null, '{"phones":6,"receipts_month":60,"sarvam_min_month":30,"ai_day":100}',
    '{better_hearing,vasooli_assist,briefing_push,weekly_report,reorder_list,festival_prep,forecast,profit,supplier_dues,staff_control,monthly_statement,winback,printer,priority_support}', 4)
on conflict (id) do nothing;

-- ---------- discounts ----------
create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{2,30}$'),
  kind text not null check (kind in ('percent','flat','credit')),
  value int not null check (value >= 0),                        -- percent: 0-100; flat / credit: paise
  plan_ids text[] not null default '{}',
  first_cycle_only boolean not null default false,
  valid_from date, valid_to date,
  max_uses int,
  note text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (kind <> 'percent' or value <= 100)
);
alter table public.discounts enable row level security;
insert into public.discounts (code, kind, value, plan_ids, first_cycle_only, note)
values ('PILOT50', 'percent', 50, '{plus,pro}', true, 'Pilot stores: 50% off the first year of Plus or Pro. Valid 30 days from the launch date set in Admin.')
on conflict (code) do nothing;

-- ---------- stores: pilot + place ----------
alter table public.stores add column if not exists is_pilot boolean not null default false;
alter table public.stores add column if not exists pilot_cluster text;
alter table public.stores add column if not exists pincode text;
alter table public.stores add column if not exists city text;
do $$ begin
  alter table public.stores add constraint stores_pincode_chk check (pincode is null or pincode ~ '^[1-9][0-9]{5}$');
exception when duplicate_object then null; end $$;
create index if not exists stores_pincode_idx on public.stores (pincode) where pincode is not null;
create index if not exists stores_city_idx on public.stores (lower(city)) where city is not null;

-- ---------- subscriptions ----------
create table if not exists public.store_subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  plan_id text not null references public.plans(id),
  cycle text not null check (cycle in ('month','year','pilot','custom')),
  starts_on date not null,
  ends_on date not null,                                        -- paid till (inclusive)
  grace_days int not null default 7 check (grace_days between 0 and 60),
  price_paise int not null default 0 check (price_paise >= 0),  -- list price for the cycle when it was sold
  discount_id uuid references public.discounts(id),
  status text not null default 'active' check (status in ('active','cancelled','replaced')),
  note text,
  created_by text,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
alter table public.store_subscriptions enable row level security;
create unique index if not exists store_subscriptions_one_active on public.store_subscriptions (store_id) where status = 'active';
create index if not exists store_subscriptions_ends_idx on public.store_subscriptions (ends_on) where status = 'active';
create index if not exists store_subscriptions_store_idx on public.store_subscriptions (store_id, created_at desc);

-- ---------- payments (never deleted, only voided) ----------
create table if not exists public.receipt_counters (fy text primary key, n int not null default 0);
alter table public.receipt_counters enable row level security;

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete set null,  -- null for sponsor payments
  subscription_id uuid references public.store_subscriptions(id),
  source text not null check (source in ('subscription','sponsor','other')),
  campaign_id uuid,                                               -- sponsor_campaigns (0035)
  amount_paise int not null check (amount_paise > 0),
  method text not null check (method in ('upi','cash','bank','razorpay')), -- TODO: razorpay reserved, not built
  reference text,
  paid_on date not null,
  received_by text,
  note text,
  voided boolean not null default false,
  void_reason text,
  receipt_no text not null unique,
  created_at timestamptz not null default now(),
  check (not voided or void_reason is not null)
);
alter table public.payments enable row level security;
create index if not exists payments_paid_on_idx on public.payments (paid_on) where not voided;
create index if not exists payments_store_idx on public.payments (store_id, paid_on desc);
create index if not exists payments_campaign_idx on public.payments (campaign_id) where campaign_id is not null;

-- DU/2026-27/0001: one counter per Indian financial year (April-March)
create or replace function public.next_receipt_no(p_on date) returns text language plpgsql security definer set search_path = '' as $$
declare y int := extract(year from p_on)::int - case when extract(month from p_on) < 4 then 1 else 0 end; v_fy text; k int;
begin
  v_fy := y || '-' || lpad(((y + 1) % 100)::text, 2, '0');
  insert into public.receipt_counters as c (fy, n) values (v_fy, 1) on conflict (fy) do update set n = c.n + 1 returning c.n into k;
  return 'DU/' || v_fy || '/' || lpad(k::text, 4, '0');
end $$;

-- ---------- plan requests ("Mujhe yeh plan chahiye": owner is told in Admin, then calls the shop) ----------
create table if not exists public.plan_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  plan_id text not null references public.plans(id),
  cycle text not null check (cycle in ('month','year')),
  status text not null default 'open' check (status in ('open','done','dropped')),
  note text,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
alter table public.plan_requests enable row level security;
create unique index if not exists plan_requests_one_open on public.plan_requests (store_id) where status = 'open';
create index if not exists plan_requests_open_idx on public.plan_requests (created_at desc) where status = 'open';

-- ---------- audit log ----------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who text not null,
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb
);
alter table public.audit_log enable row level security;
create index if not exists audit_log_entity_idx on public.audit_log (entity, entity_id, at desc);
create index if not exists audit_log_at_idx on public.audit_log (at desc);

-- ---------- money settings (owner contact shown to shops, UPI for reminders, PILOT50 launch date) ----------
create table if not exists public.app_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
alter table public.app_settings enable row level security;
insert into public.app_settings (key, value) values
  ('contact', '{"name":null,"phone":null}'),
  ('pay_upi', '{"vpa":null,"name":null}'),
  ('pilot50_launch', 'null')
on conflict (key) do nothing;

revoke all on public.plans, public.discounts, public.store_subscriptions, public.receipt_counters, public.payments,
  public.plan_requests, public.audit_log, public.app_settings from anon, authenticated;
revoke all on function public.next_receipt_no(date) from public, anon, authenticated;
grant execute on function public.next_receipt_no(date) to service_role;
