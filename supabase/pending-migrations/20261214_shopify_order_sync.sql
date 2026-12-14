-- Shopify order sync (additive only). Prepared, NOT applied. Legacy tables orders/order_items are untouched.
-- Rollback: see docs/shopify-integration.md (drop only these new objects; no legacy data is affected).

create table public.shopify_orders (
  id uuid primary key default gen_random_uuid(),
  shop_domain text not null,
  shopify_order_id bigint not null,
  order_name text,                       -- Shopify display name, e.g. "#1001"
  order_number bigint,
  email text,
  phone text,
  customer_user_id uuid references auth.users(id) on delete set null,
  shopify_customer_id bigint,
  currency text not null,
  presentment_currency text,
  subtotal_price numeric(14,2),
  total_discounts numeric(14,2),
  total_shipping numeric(14,2),
  total_tax numeric(14,2),
  total_price numeric(14,2),
  current_total_price numeric(14,2),
  total_refunded numeric(14,2) not null default 0,
  taxes_included boolean,
  financial_status text,
  fulfillment_status text,
  payment_method text not null default 'unknown' check (payment_method in ('cod','razorpay','manual','other','unknown')),
  payment_gateway_names text[] not null default '{}',
  discount_codes jsonb not null default '[]',
  discount_applications jsonb not null default '[]',
  shipping_lines jsonb not null default '[]',
  tax_lines jsonb not null default '[]',
  shipping_address jsonb,
  billing_address jsonb,
  cancelled_at timestamptz,
  cancel_reason text,
  closed_at timestamptz,
  shopify_created_at timestamptz,
  shopify_updated_at timestamptz,
  last_topic text,
  invoice_review_notes text[] not null default '{}',
  raw jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (shop_domain, shopify_order_id)
);
create index shopify_orders_customer_idx on public.shopify_orders (customer_user_id, shopify_created_at desc);

create table public.shopify_order_line_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shopify_orders(id) on delete cascade,
  shopify_line_item_id bigint not null,
  shopify_product_id bigint,
  shopify_variant_id bigint,
  sku text,
  title text not null,
  variant_title text,
  quantity integer not null,
  price numeric(14,2) not null,
  total_discount numeric(14,2) not null default 0,
  discount_allocations jsonb not null default '[]',
  tax_lines jsonb not null default '[]',
  properties jsonb not null default '[]',
  unique (order_id, shopify_line_item_id)
);

create table public.shopify_refunds (
  id uuid primary key default gen_random_uuid(),
  shop_domain text not null,
  shopify_refund_id bigint not null,
  shopify_order_id bigint not null,
  order_id uuid references public.shopify_orders(id) on delete set null,
  amount numeric(14,2) not null default 0,
  currency text,
  note text,
  refund_line_items jsonb not null default '[]',
  transactions jsonb not null default '[]',
  shopify_created_at timestamptz,
  raw jsonb not null,
  created_at timestamptz not null default now(),
  unique (shop_domain, shopify_refund_id)
);
create index shopify_refunds_order_idx on public.shopify_refunds (order_id);

create table public.shopify_webhook_events (
  webhook_id text primary key,           -- X-Shopify-Webhook-Id (same on retries)
  shop_domain text not null,
  topic text not null,
  triggered_at timestamptz,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  result text,
  error text
);

-- One row per order per email kind: the unique key blocks duplicate sends on retries/updates.
create table public.shopify_invoice_emails (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shopify_orders(id) on delete cascade,
  kind text not null default 'invoice',
  status text not null default 'pending' check (status in ('pending','sent','failed','skipped')),
  sent_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  unique (order_id, kind)
);

alter table public.shopify_orders enable row level security;
alter table public.shopify_order_line_items enable row level security;
alter table public.shopify_refunds enable row level security;
alter table public.shopify_webhook_events enable row level security;
alter table public.shopify_invoice_emails enable row level security;

-- Read-only access: customers see only orders linked to their account; admins see all. Writes are server-only.
create policy "Customers read own Shopify orders, admins all" on public.shopify_orders for select to authenticated
  using (customer_user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Customers read own Shopify line items, admins all" on public.shopify_order_line_items for select to authenticated
  using (order_id in (select id from public.shopify_orders where customer_user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Customers read own Shopify refunds, admins all" on public.shopify_refunds for select to authenticated
  using (order_id in (select id from public.shopify_orders where customer_user_id = (select auth.uid())) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins read webhook events" on public.shopify_webhook_events for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins read invoice emails" on public.shopify_invoice_emails for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public._shopify_money(v jsonb) returns numeric language sql immutable as $$
  select case when v is null or v = 'null'::jsonb then null else (v #>> '{}')::numeric end
$$;

-- Atomic, idempotent, out-of-order-safe upsert of one Shopify order and its line items.
create or replace function public.upsert_shopify_order(p_shop text, p_topic text, p_order jsonb, p_payment_method text, p_review_notes text[])
returns text language plpgsql security definer set search_path = public as $$
declare
  v_existing public.shopify_orders%rowtype;
  v_updated timestamptz := (p_order->>'updated_at')::timestamptz;
  v_order_id uuid;
  v_user uuid;
  v_email text := nullif(p_order->>'email', '');
begin
  select * into v_existing from public.shopify_orders
   where shop_domain = p_shop and shopify_order_id = (p_order->>'id')::bigint for update;

  if found and v_existing.shopify_updated_at is not null and v_updated < v_existing.shopify_updated_at then
    return 'stale';
  end if;

  -- Link to a site account only when Shopify marks the customer email verified AND it matches one confirmed account.
  if coalesce((p_order #>> '{customer,verified_email}')::boolean, false) and v_email is not null then
    select u.id into v_user from auth.users u
     where lower(u.email) = lower(v_email) and u.email_confirmed_at is not null;
    if (select count(*) from auth.users u where lower(u.email) = lower(v_email) and u.email_confirmed_at is not null) <> 1 then
      v_user := null;
    end if;
  end if;

  insert into public.shopify_orders as o (
    shop_domain, shopify_order_id, order_name, order_number, email, phone, customer_user_id, shopify_customer_id,
    currency, presentment_currency, subtotal_price, total_discounts, total_shipping, total_tax, total_price, current_total_price,
    taxes_included, financial_status, fulfillment_status, payment_method, payment_gateway_names,
    discount_codes, discount_applications, shipping_lines, tax_lines, shipping_address, billing_address,
    cancelled_at, cancel_reason, closed_at, shopify_created_at, shopify_updated_at, last_topic, invoice_review_notes, raw, updated_at)
  values (
    p_shop, (p_order->>'id')::bigint, p_order->>'name', (p_order->>'order_number')::bigint, v_email, nullif(p_order->>'phone',''), v_user,
    (p_order #>> '{customer,id}')::bigint,
    p_order->>'currency', p_order->>'presentment_currency',
    _shopify_money(p_order->'subtotal_price'), _shopify_money(p_order->'total_discounts'),
    _shopify_money(p_order #> '{total_shipping_price_set,shop_money,amount}'), _shopify_money(p_order->'total_tax'),
    _shopify_money(p_order->'total_price'), _shopify_money(p_order->'current_total_price'),
    (p_order->>'taxes_included')::boolean, p_order->>'financial_status', p_order->>'fulfillment_status', p_payment_method,
    coalesce(array(select jsonb_array_elements_text(coalesce(p_order->'payment_gateway_names','[]'::jsonb))), '{}'),
    coalesce(p_order->'discount_codes','[]'), coalesce(p_order->'discount_applications','[]'),
    coalesce(p_order->'shipping_lines','[]'), coalesce(p_order->'tax_lines','[]'),
    p_order->'shipping_address', p_order->'billing_address',
    (p_order->>'cancelled_at')::timestamptz, p_order->>'cancel_reason', (p_order->>'closed_at')::timestamptz,
    (p_order->>'created_at')::timestamptz, v_updated, p_topic, coalesce(p_review_notes,'{}'), p_order, now())
  on conflict (shop_domain, shopify_order_id) do update set
    order_name = excluded.order_name, email = excluded.email, phone = excluded.phone,
    customer_user_id = coalesce(o.customer_user_id, excluded.customer_user_id), shopify_customer_id = excluded.shopify_customer_id,
    currency = excluded.currency, presentment_currency = excluded.presentment_currency,
    subtotal_price = excluded.subtotal_price, total_discounts = excluded.total_discounts, total_shipping = excluded.total_shipping,
    total_tax = excluded.total_tax, total_price = excluded.total_price, current_total_price = excluded.current_total_price,
    taxes_included = excluded.taxes_included, financial_status = excluded.financial_status, fulfillment_status = excluded.fulfillment_status,
    payment_method = excluded.payment_method, payment_gateway_names = excluded.payment_gateway_names,
    discount_codes = excluded.discount_codes, discount_applications = excluded.discount_applications,
    shipping_lines = excluded.shipping_lines, tax_lines = excluded.tax_lines,
    shipping_address = excluded.shipping_address, billing_address = excluded.billing_address,
    cancelled_at = excluded.cancelled_at, cancel_reason = excluded.cancel_reason, closed_at = excluded.closed_at,
    shopify_updated_at = excluded.shopify_updated_at, last_topic = excluded.last_topic,
    invoice_review_notes = excluded.invoice_review_notes, raw = excluded.raw, updated_at = now()
  returning id into v_order_id;

  delete from public.shopify_order_line_items where order_id = v_order_id;
  insert into public.shopify_order_line_items (order_id, shopify_line_item_id, shopify_product_id, shopify_variant_id, sku, title, variant_title,
    quantity, price, total_discount, discount_allocations, tax_lines, properties)
  select v_order_id, (li->>'id')::bigint, (li->>'product_id')::bigint, (li->>'variant_id')::bigint, li->>'sku', li->>'title', li->>'variant_title',
    (li->>'quantity')::int, _shopify_money(li->'price'), coalesce(_shopify_money(li->'total_discount'),0),
    coalesce(li->'discount_allocations','[]'), coalesce(li->'tax_lines','[]'), coalesce(li->'properties','[]')
  from jsonb_array_elements(coalesce(p_order->'line_items','[]'::jsonb)) li;

  -- Attach refunds that arrived before their order.
  update public.shopify_refunds set order_id = v_order_id
   where shop_domain = p_shop and shopify_order_id = (p_order->>'id')::bigint and order_id is null;

  return case when v_existing.id is null then 'inserted' else 'updated' end;
end $$;

create or replace function public.record_shopify_refund(p_shop text, p_refund jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_order uuid; v_rows int;
begin
  select id into v_order from public.shopify_orders where shop_domain = p_shop and shopify_order_id = (p_refund->>'order_id')::bigint;
  insert into public.shopify_refunds (shop_domain, shopify_refund_id, shopify_order_id, order_id, amount, currency, note,
    refund_line_items, transactions, shopify_created_at, raw)
  values (p_shop, (p_refund->>'id')::bigint, (p_refund->>'order_id')::bigint, v_order,
    coalesce((select sum(_shopify_money(t->'amount')) from jsonb_array_elements(coalesce(p_refund->'transactions','[]'::jsonb)) t
              where t->>'kind' = 'refund' and t->>'status' = 'success'), 0),
    (select t->>'currency' from jsonb_array_elements(coalesce(p_refund->'transactions','[]'::jsonb)) t limit 1),
    p_refund->>'note', coalesce(p_refund->'refund_line_items','[]'), coalesce(p_refund->'transactions','[]'),
    (p_refund->>'created_at')::timestamptz, p_refund)
  on conflict (shop_domain, shopify_refund_id) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then return 'duplicate'; end if;
  if v_order is not null then
    update public.shopify_orders set total_refunded = (select coalesce(sum(amount),0) from public.shopify_refunds where order_id = v_order), updated_at = now()
     where id = v_order;
  end if;
  return 'inserted';
end $$;

revoke execute on function public.upsert_shopify_order(text, text, jsonb, text, text[]) from public, anon, authenticated;
revoke execute on function public.record_shopify_refund(text, jsonb) from public, anon, authenticated;
grant execute on function public.upsert_shopify_order(text, text, jsonb, text, text[]) to service_role;
grant execute on function public.record_shopify_refund(text, jsonb) to service_role;

comment on table public.orders is 'Legacy website orders (pre-Shopify checkout). New orders live in shopify_orders.';
