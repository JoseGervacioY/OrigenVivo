-- Ejecutar despues de docs/database_schema.sql en Supabase SQL Editor.
-- Persiste pedidos/pagos simulados, stock y estado de envio con RLS.

begin;

alter table public.products
  add column if not exists stock integer not null default 1;

alter table public.orders
  add column if not exists buyer_name text not null default '',
  add column if not exists payment_status text not null default 'sin_pago';

alter table public.order_items
  add column if not exists product_name text,
  add column if not exists producer_id uuid,
  add column if not exists shipment_status text not null default 'pendiente';

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

update public.orders o
set buyer_name = coalesce(p.name, 'Comprador')
from public.profiles p
where p.id = o.buyer_id
  and o.buyer_name = '';

update public.orders
set buyer_name = 'Comprador'
where buyer_name = '';

update public.order_items oi
set product_name = coalesce(p.name, 'Producto eliminado'),
    producer_id = coalesce(oi.producer_id, p.producer_id)
from public.products p
where p.id = oi.product_id
  and (oi.product_name is null or oi.producer_id is null);

update public.order_items
set product_name = 'Producto eliminado'
where product_name is null;

alter table public.order_items
  alter column product_name set default 'Producto eliminado',
  alter column product_name set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.products'::regclass
      and conname = 'products_stock_nonnegative_check'
  ) then
    alter table public.products
      add constraint products_stock_nonnegative_check check (stock >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.orders'::regclass
      and conname = 'orders_payment_status_check'
  ) then
    alter table public.orders
      add constraint orders_payment_status_check
      check (payment_status in ('sin_pago', 'pagado_simulado'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.order_items'::regclass
      and conname = 'order_items_shipment_status_check'
  ) then
    alter table public.order_items
      add constraint order_items_shipment_status_check
      check (shipment_status in ('pendiente', 'enviado'));
  end if;
end;
$$;

create index if not exists idx_order_items_producer
  on public.order_items(producer_id);

-- Los pedidos del productor siguen siendo visibles aunque el producto se elimine.
create or replace function public.is_vendor_for_order(order_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.order_items oi
    where oi.order_id = $1
      and oi.producer_id = auth.uid()
  );
$$;

create or replace function public.is_vendor_for_order_item(p_order_item_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.order_items oi
    where oi.id = p_order_item_id
      and oi.producer_id = auth.uid()
  );
$$;

drop policy if exists "Compradores pueden ver sus propios pedidos" on public.orders;
drop policy if exists "Compradores pueden crear pedidos" on public.orders;
drop policy if exists "Compradores autenticados pueden crear pedidos" on public.orders;
drop policy if exists "Ver pedidos propios o asociados a productos" on public.orders;
drop policy if exists "Actualizacion de pedidos" on public.orders;
drop policy if exists "Solo admin puede eliminar pedidos" on public.orders;

create policy "Ver pedidos propios o asociados a productos"
  on public.orders for select
  using (
    public.is_order_buyer(id)
    or public.is_vendor_for_order(id)
    or public.is_admin()
  );

create policy "Actualizacion de pedidos"
  on public.orders for update
  using (
    public.is_admin()
    or (auth.uid() = buyer_id and status = 'pendiente')
  )
  with check (
    public.is_admin()
    or (auth.uid() = buyer_id and status = 'cancelado')
  );

create policy "Solo admin puede eliminar pedidos"
  on public.orders for delete
  using (public.is_admin());

drop policy if exists "Cualquiera puede insertar items de su pedido" on public.order_items;
drop policy if exists "Ver items de pedidos propios" on public.order_items;
drop policy if exists "Ver items de pedidos" on public.order_items;
drop policy if exists "Comprador agrega items a su pedido" on public.order_items;
drop policy if exists "Solo admin puede modificar items de pedido" on public.order_items;
drop policy if exists "Solo admin puede eliminar items de pedido" on public.order_items;

create policy "Ver items de pedidos"
  on public.order_items for select
  using (
    public.is_order_buyer(order_id)
    or public.is_vendor_for_order_item(id)
    or public.is_admin()
  );

create policy "Solo admin puede modificar items de pedido"
  on public.order_items for update
  using (public.is_admin());

create policy "Solo admin puede eliminar items de pedido"
  on public.order_items for delete
  using (public.is_admin());

create or replace function public.create_simulated_order(p_items jsonb, p_notes text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_buyer_id uuid := auth.uid();
  v_buyer_name text;
  v_order_id uuid;
  v_order_item_id uuid;
  v_created_at timestamptz := now();
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_order_items jsonb := '[]'::jsonb;
begin
  if v_buyer_id is null or not exists (
    select 1 from public.profiles
    where id = v_buyer_id and role = 'cliente'
  ) then
    raise exception 'Debes iniciar sesion en Supabase con una cuenta de comprador.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Los articulos del pedido no tienen un formato valido.';
  end if;
  if jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito esta vacio.';
  end if;

  select name into v_buyer_name
  from public.profiles
  where id = v_buyer_id;

  insert into public.orders (
    buyer_id, buyer_name, total_price, notes, status, payment_status, created_at
  ) values (
    v_buyer_id, coalesce(v_buyer_name, 'Comprador'), 0,
    nullif(trim(coalesce(p_notes, '')), ''),
    'pendiente', 'pagado_simulado', v_created_at
  )
  returning id into v_order_id;

  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    if coalesce(v_item->>'quantity', '') !~ '^[1-9][0-9]*$' then
      raise exception 'La cantidad de un articulo no es valida.';
    end if;
    v_quantity := (v_item->>'quantity')::integer;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    if not found then
      raise exception 'Uno de los productos ya no existe.';
    end if;
    if v_product.status <> 'activo' or not v_product.available or v_product.stock < v_quantity then
      raise exception 'Inventario insuficiente para el producto "%".', v_product.name;
    end if;
    if v_product.price is null or v_product.price <= 0 then
      raise exception 'El producto "%" no tiene un precio valido.', v_product.name;
    end if;

    update public.products
    set stock = stock - v_quantity,
        available = case when stock - v_quantity = 0 then false else available end,
        updated_at = v_created_at
    where id = v_product.id;

    v_total := v_total + (v_product.price * v_quantity);

    insert into public.order_items (
      order_id, product_id, product_name, producer_id,
      quantity, unit_price, shipment_status
    ) values (
      v_order_id, v_product.id, v_product.name, v_product.producer_id,
      v_quantity, v_product.price, 'pendiente'
    )
    returning id into v_order_item_id;

    v_order_items := v_order_items || jsonb_build_array(jsonb_build_object(
      'id', v_order_item_id,
      'product_id', v_product.id,
      'product_name', v_product.name,
      'producer_id', v_product.producer_id,
      'quantity', v_quantity,
      'unit_price', v_product.price,
      'shipment_status', 'pendiente'
    ));
  end loop;

  update public.orders
  set total_price = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'buyer_id', v_buyer_id,
    'buyer_name', coalesce(v_buyer_name, 'Comprador'),
    'total_price', v_total,
    'notes', nullif(trim(coalesce(p_notes, '')), ''),
    'status', 'pendiente',
    'payment_status', 'pagado_simulado',
    'created_at', v_created_at,
    'order_items', v_order_items
  );
end;
$$;

create or replace function public.mark_simulated_shipment_sent(p_order_item_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Inicia sesion para actualizar el envio.';
  end if;

  update public.order_items
  set shipment_status = 'enviado'
  where id = p_order_item_id
    and producer_id = auth.uid()
    and shipment_status = 'pendiente';

  if not found and not exists (
    select 1 from public.order_items
    where id = p_order_item_id
      and producer_id = auth.uid()
      and shipment_status = 'enviado'
  ) then
    raise exception 'No tienes permiso para actualizar este envio o el articulo no existe.';
  end if;
end;
$$;

revoke all on function public.create_simulated_order(jsonb, text) from public;
revoke all on function public.mark_simulated_shipment_sent(uuid) from public;
grant execute on function public.create_simulated_order(jsonb, text) to authenticated;
grant execute on function public.mark_simulated_shipment_sent(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;

