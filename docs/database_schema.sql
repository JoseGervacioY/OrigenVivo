-- ==============================================================================
-- ESQUEMA DE BASE DE DATOS Y SEGURIDAD (RLS) - "ORIGEN VIVO"
-- Base de datos: PostgreSQL en Supabase
-- Nivel de seguridad: Blindaje con Row Level Security (RLS) y Funciones Security Definer
-- ==============================================================================

-- 1. EXTENSIONES
create extension if not exists "uuid-ossp";

-- Limpieza previa dinámica de todas las políticas RLS públicas
-- Debe ejecutarse antes de recrear cualquier política.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'categories', 'products', 'orders', 'order_items')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      policy_record.policyname,
      policy_record.schemaname,
      policy_record.tablename
    );
  end loop;
end;
$$;

-- Limpieza previa dinámica de Storage
do $$
declare
  policy_record record;
begin
  for policy_record in
    select policyname
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
  loop
    execute format('drop policy if exists %I on storage.objects', policy_record.policyname);
  end loop;
end;
$$;

-- ==============================================================================
-- 2. TABLA: PROFILES (Perfiles de usuarios sincronizados con Supabase Auth)
-- ==============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null check (role in ('admin', 'vendedor', 'cliente')) default 'cliente',
  phone text,
  
  -- Campos para productores / artesanos
  business_name text,
  producer_type text default 'Artesana / Artesano',
  community text default 'Maravatío, Michoacán',
  vendor_location_type text check (vendor_location_type in ('local_fisico', 'ambulante')),
  vendor_location_description text,
  address text,
  latitude double precision,
  longitude double precision,
  check ((latitude is null) = (longitude is null)),
  description text,
  image_url text,
  vendor_status text check (vendor_status in ('pendiente', 'aprobado', 'rechazado')),

  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==============================================================================
-- 3. FUNCIONES DE SEGURIDAD (SECURITY DEFINER)
-- Evitan recursión infinita en RLS y validan roles de forma segura y centralizada
-- ==============================================================================

-- Comprobar si el usuario actual autenticado es Administrador
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Comprobar si el usuario actual es un Vendedor oficialmente Aprobado
create or replace function public.is_approved_vendor()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'vendedor' and vendor_status = 'aprobado'
  );
$$;

-- Obtener el rol del usuario actual
create or replace function public.current_user_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Comprueba la propiedad de un pedido sin activar las políticas RLS de orders.
create or replace function public.is_order_buyer(p_order_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.orders
    where id = p_order_id and buyer_id = auth.uid()
  );
$$;

-- Comprueba si el usuario actual vende productos incluidos en el pedido.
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
    join public.products p on p.id = oi.product_id
    where oi.order_id = order_id
      and p.producer_id = auth.uid()
  );
$$;

-- Comprueba si el usuario actual es vendedor del producto de un item.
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
    join public.products p on p.id = oi.product_id
    where oi.id = p_order_item_id
      and p.producer_id = auth.uid()
  );
$$;

-- ==============================================================================
-- 4. PREVENCIÓN DE ESCALADA DE PRIVILEGIOS (TRIGGER)
-- Un usuario común NO puede cambiarse a sí mismo a 'admin' o autoaprobarse como vendedor
-- ==============================================================================
create or replace function public.protect_profile_roles()
returns trigger as $$
begin
  -- Si el usuario que ejecuta la acción no es administrador del sistema
  if not public.is_admin() then
    -- Bloquear cambio de rol no autorizado
    if new.role is distinct from old.role then
      raise exception 'Operación denegada: No tienes permisos para modificar tu rol de usuario.';
    end if;

    -- Bloquear auto-aprobación del estatus de vendedor
    if new.vendor_status is distinct from old.vendor_status then
      raise exception 'Operación denegada: Solo el administrador puede aprobar o cambiar el estatus de vendedor.';
    end if;
  end if;

  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists tr_protect_profile_roles on public.profiles;
create trigger tr_protect_profile_roles
  before update on public.profiles
  for each row execute function public.protect_profile_roles();

-- ==============================================================================
-- 5. TRIGGER DE CREACIÓN AUTOMÁTICA DE PERFIL AL REGISTRARSE
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
declare
  assigned_role text;
  raw_role text;
begin
  raw_role := new.raw_user_meta_data->>'role';

  -- Solo se permiten roles 'cliente' o 'vendedor' en el autoregistro (NUNCA 'admin')
  if raw_role in ('cliente', 'vendedor') then
    assigned_role := raw_role;
  else
    assigned_role := 'cliente';
  end if;

  insert into public.profiles (
    id,
    name,
    email,
    role,
    phone,
    business_name,
    producer_type,
    community,
    vendor_location_type,
    vendor_location_description,
    address,
    latitude,
    longitude,
    description,
    vendor_status
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Usuario'),
    new.email,
    assigned_role,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'businessName',
    new.raw_user_meta_data->>'producerType',
    new.raw_user_meta_data->>'community',
    new.raw_user_meta_data->>'vendorLocationType',
    new.raw_user_meta_data->>'vendorLocationDescription',
    new.raw_user_meta_data->>'address',
    nullif(new.raw_user_meta_data->>'latitude', '')::double precision,
    nullif(new.raw_user_meta_data->>'longitude', '')::double precision,
    new.raw_user_meta_data->>'description',
    case 
      when assigned_role = 'vendedor' then 'pendiente'
      else null
    end
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- 6. TABLA: CATEGORIES (Taxonomía de categorías)
-- ==============================================================================
create table if not exists public.categories (
  id text primary key,
  name text not null,
  description text,
  icon text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Inserción inicial de las 5 categorías oficiales
insert into public.categories (id, name, description, icon)
values
  ('artesanias', 'Artesanías', 'Piezas únicas hechas a mano con técnicas tradicionales.', 'artesanias'),
  ('agricolas', 'Productos Agrícolas', 'Frutas, verduras y granos cultivados localmente.', 'agricolas'),
  ('alimentos', 'Alimentos', 'Conservas, dulces y alimentos preparados artesanalmente.', 'alimentos'),
  ('tradicionales', 'Productos Tradicionales', 'Artículos con historia y tradición de la región.', 'tradicionales'),
  ('otros', 'Otros Productos Locales', 'Otros productos únicos de Maravatío y sus alrededores.', 'otros')
on conflict (id) do nothing;

-- ==============================================================================
-- 7. TABLA: PRODUCTS (Catálogo de productos)
-- ==============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  producer_id uuid not null references public.profiles(id) on delete cascade,
  category_id text not null references public.categories(id) on delete restrict,
  price numeric(10, 2), -- Null si es por acordar
  description text,
  image_url text,
  location text not null default 'Maravatío, Michoacán',
  available boolean not null default true,
  status text not null default 'activo' check (status in ('activo', 'inactivo')),

  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_products_producer on public.products(producer_id);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_available on public.products(available);
create index if not exists idx_products_status on public.products(status);

-- ==============================================================================
-- 8. TABLA: ORDERS Y ORDER_ITEMS (Carrito y Pedidos de clientes)
-- ==============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references public.profiles(id) on delete set null,
  total_price numeric(10, 2) not null default 0,
  notes text,
  status text not null default 'pendiente' check (status in ('pendiente', 'coordinando', 'completado', 'cancelado')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

-- Mensajes enviados desde el formulario público de contacto.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(btrim(email)) between 3 and 320),
  message text not null check (char_length(btrim(message)) between 1 and 5000),
  created_at timestamp with time zone not null default now()
);

create index if not exists idx_orders_buyer on public.orders(buyer_id);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_product on public.order_items(product_id);
create index if not exists idx_contact_messages_created_at on public.contact_messages(created_at desc);

-- ==============================================================================
-- 9. HABILITACIÓN DE ROW LEVEL SECURITY (RLS) EN TODAS LAS TABLAS
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;

-- Permite a un usuario eliminar únicamente su propia cuenta y su perfil.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  account_id uuid := auth.uid();
begin
  if account_id is null then
    raise exception 'No hay una sesión autenticada';
  end if;

  delete from public.profiles where id = account_id;
  delete from auth.users where id = account_id;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;

-- Permite a un administrador eliminar por completo otra cuenta, sin borrar su propia sesión ni al último administrador.
create or replace function public.delete_user_by_admin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_role text;
  admin_count integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Se requiere una cuenta de administrador para eliminar usuarios';
  end if;

  if p_user_id is null then
    raise exception 'Se debe especificar la cuenta que se desea eliminar';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'No puedes eliminar la cuenta con la que tienes activa la sesión';
  end if;

  perform pg_advisory_xact_lock(hashtext('public.delete_user_by_admin')::bigint);

  select role into target_role
  from public.profiles
  where id = p_user_id;

  if target_role is null then
    raise exception 'No se encontró el perfil de la cuenta que se desea eliminar';
  end if;

  if target_role = 'admin' then
    select count(*) into admin_count
    from public.profiles
    where role = 'admin';

    if admin_count <= 1 then
      raise exception 'No se puede eliminar al último administrador';
    end if;
  end if;

  delete from auth.users where id = p_user_id;
  if not found then
    raise exception 'No se encontró la cuenta de autenticación que se desea eliminar';
  end if;
end;
$$;

revoke all on function public.delete_user_by_admin(uuid) from public;
grant execute on function public.delete_user_by_admin(uuid) to authenticated;
notify pgrst, 'reload schema';

-- ==============================================================================
-- 10. POLÍTICAS RLS DETALLADAS: PROFILES
-- ==============================================================================
drop policy if exists "Cualquiera puede ver perfiles de productores aprobados" on public.profiles;
drop policy if exists "Los usuarios pueden actualizar su propio perfil" on public.profiles;
drop policy if exists "Los administradores pueden actualizar cualquier perfil" on public.profiles;
drop policy if exists "Ver perfiles publicos aprobados o propios" on public.profiles;
drop policy if exists "Usuarios actualizan su propio perfil" on public.profiles;
drop policy if exists "Eliminacion de cuenta propia o por admin" on public.profiles;

-- SELECT: Públicos aprobados, usuarios dueños de su cuenta o Administradores
create policy "Ver perfiles publicos aprobados o propios"
  on public.profiles for select
  using (
    (role = 'vendedor' and vendor_status = 'aprobado')
    or (auth.uid() = id)
    or public.is_admin()
  );

-- UPDATE: Cada usuario puede actualizar sus datos personales; administradores pueden actualizar todo
create policy "Usuarios actualizan su propio perfil"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- DELETE: Administradores o el propio usuario cerrando su cuenta
create policy "Eliminacion de cuenta propia o por admin"
  on public.profiles for delete
  using (auth.uid() = id or public.is_admin());

-- ==============================================================================
-- 11. POLÍTICAS RLS DETALLADAS: CATEGORIES
-- ==============================================================================
drop policy if exists "Cualquiera puede ver categorías" on public.categories;
drop policy if exists "Lectura publica de categorias" on public.categories;
drop policy if exists "Solo admin puede insertar categorias" on public.categories;
drop policy if exists "Solo admin puede actualizar categorias" on public.categories;
drop policy if exists "Solo admin puede eliminar categorias" on public.categories;

-- SELECT: Lectura pública
create policy "Lectura publica de categorias"
  on public.categories for select
  using (true);

-- ESCRITURA/MODIFICACIÓN: Exclusiva de Administradores
create policy "Solo admin puede insertar categorias"
  on public.categories for insert
  with check (public.is_admin());

create policy "Solo admin puede actualizar categorias"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Solo admin puede eliminar categorias"
  on public.categories for delete
  using (public.is_admin());

-- Los visitantes pueden enviar mensajes; solo administradores pueden consultarlos.
drop policy if exists "Cualquiera puede enviar mensajes de contacto" on public.contact_messages;
drop policy if exists "Solo administradores pueden ver mensajes de contacto" on public.contact_messages;
create policy "Cualquiera puede enviar mensajes de contacto"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 120
    and char_length(btrim(email)) between 3 and 320
    and char_length(btrim(message)) between 1 and 5000
  );
create policy "Solo administradores pueden ver mensajes de contacto"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());
revoke all on table public.contact_messages from anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;
grant select on table public.contact_messages to authenticated;

-- ==============================================================================
-- 12. POLÍTICAS RLS DETALLADAS: PRODUCTS
-- ==============================================================================
drop policy if exists "Cualquiera puede ver productos activos de vendedores aprobados" on public.products;
drop policy if exists "Vendedores aprobados pueden insertar sus productos" on public.products;
drop policy if exists "Vendedores pueden editar sus propios productos" on public.products;
drop policy if exists "Vendedores o administradores pueden eliminar productos" on public.products;
drop policy if exists "Visualizacion de productos" on public.products;

-- SELECT: Público ve productos activos de vendedores aprobados; vendedor ve todos los suyos; admin ve todo
create policy "Visualizacion de productos"
  on public.products for select
  using (
    (
      status = 'activo' and
      exists (
        select 1 from public.profiles
        where profiles.id = products.producer_id
        and profiles.vendor_status = 'aprobado'
      )
    )
    or (auth.uid() = producer_id)
    or public.is_admin()
  );

-- INSERT: Solo vendedores con estatus aprobado pueden insertar productos con su propio ID (o admin)
create policy "Vendedores aprobados pueden insertar productos"
  on public.products for insert
  with check (
    (auth.uid() = producer_id and public.is_approved_vendor())
    or public.is_admin()
  );

-- UPDATE: Propietario del producto (si sigue aprobado) o administrador
create policy "Vendedores pueden actualizar sus productos"
  on public.products for update
  using (
    (auth.uid() = producer_id and public.is_approved_vendor())
    or public.is_admin()
  )
  with check (
    (auth.uid() = producer_id and public.is_approved_vendor())
    or public.is_admin()
  );

-- DELETE: Propietario del producto o administrador
create policy "Vendedores o administradores pueden eliminar productos"
  on public.products for delete
  using (
    auth.uid() = producer_id
    or public.is_admin()
  );

-- ==============================================================================
-- 13. POLÍTICAS RLS DETALLADAS: ORDERS
-- ==============================================================================
drop policy if exists "Compradores pueden ver sus propios pedidos" on public.orders;
drop policy if exists "Compradores pueden crear pedidos" on public.orders;
drop policy if exists "Ver pedidos propios o asociados a productos" on public.orders;
drop policy if exists "Compradores autenticados pueden crear pedidos" on public.orders;
drop policy if exists "Actualizacion de pedidos" on public.orders;
drop policy if exists "Solo admin puede eliminar pedidos" on public.orders;

-- SELECT: Comprador ve sus pedidos; Vendedores ven pedidos que contienen sus productos; Admin ve todos
create policy "Ver pedidos propios o asociados a productos"
  on public.orders for select
  using (
    public.is_order_buyer(id)
    or public.is_vendor_for_order(id)
    or public.is_admin()
  );

-- INSERT: Usuarios autenticados con rol de comprador
create policy "Compradores autenticados pueden crear pedidos"
  on public.orders for insert
  with check (auth.uid() = buyer_id);

-- UPDATE: Admin gestiona estatus; comprador puede cancelar su propio pedido si está pendiente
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

-- DELETE: Solo administradores
create policy "Solo admin puede eliminar pedidos"
  on public.orders for delete
  using (public.is_admin());

-- ==============================================================================
-- 14. POLÍTICAS RLS DETALLADAS: ORDER_ITEMS
-- ==============================================================================
drop policy if exists "Cualquiera puede insertar items de su pedido" on public.order_items;
drop policy if exists "Ver items de pedidos propios" on public.order_items;
drop policy if exists "Ver items de pedidos" on public.order_items;
drop policy if exists "Comprador agrega items a su pedido" on public.order_items;
drop policy if exists "Solo admin puede modificar items de pedido" on public.order_items;
drop policy if exists "Solo admin puede eliminar items de pedido" on public.order_items;

-- SELECT: Comprador del pedido, vendedor del producto o Admin
create policy "Ver items de pedidos"
  on public.order_items for select
  using (
    public.is_order_buyer(order_id)
    or public.is_vendor_for_order_item(id)
    or public.is_admin()
  );

-- INSERT: Solo se pueden agregar items a un pedido que pertenece al usuario autenticado
create policy "Comprador agrega items a su pedido"
  on public.order_items for insert
  with check (public.is_order_buyer(order_id));

-- UPDATE / DELETE: Solo Administrador
create policy "Solo admin puede modificar items de pedido"
  on public.order_items for update
  using (public.is_admin());

create policy "Solo admin puede eliminar items de pedido"
  on public.order_items for delete
  using (public.is_admin());

-- ==============================================================================
-- 15. SEGURIDAD EN SUPABASE STORAGE (BUCKET 'productos')
-- Aislamiento por carpetas: productos/<vendor_id>/<nombre_archivo>
-- ==============================================================================

-- Crear bucket público para productos si no existe
insert into storage.buckets (id, name, public) 
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists "Imágenes públicas de productos" on storage.objects;
drop policy if exists "Vendedores y administradores pueden subir fotos" on storage.objects;
drop policy if exists "Vendedores y administradores pueden borrar fotos" on storage.objects;
drop policy if exists "Lectura publica de imagenes" on storage.objects;
drop policy if exists "Subida segura de imagenes de producto" on storage.objects;
drop policy if exists "Actualizacion de fotos propias" on storage.objects;
drop policy if exists "Borrado de fotos propias" on storage.objects;

-- SELECT: Lectura pública de cualquier imagen de producto
create policy "Lectura publica de imagenes"
  on storage.objects for select
  using (bucket_id = 'productos');

-- INSERT: Vendedores aprobados solo pueden subir en su propia subcarpeta (o admin en cualquier lugar)
create policy "Subida segura de imagenes de producto"
  on storage.objects for insert
  with check (
    bucket_id = 'productos' and (
      public.is_admin() or 
      (
        public.is_approved_vendor() and 
        (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );

-- UPDATE: Solo el dueño de la carpeta o admin puede actualizar la foto
create policy "Actualizacion de fotos propias"
  on storage.objects for update
  using (
    bucket_id = 'productos' and (
      public.is_admin() or 
      (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- DELETE: Solo el dueño de la carpeta o admin puede borrar la foto
create policy "Borrado de fotos propias"
  on storage.objects for delete
  using (
    bucket_id = 'productos' and (
      public.is_admin() or 
      (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- Bucket público para fotos de perfil. Cada usuario solo puede subir en su carpeta.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'perfiles',
  'perfiles',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Lectura publica de fotos de perfiles" on storage.objects;
drop policy if exists "Usuarios suben su propia foto de perfil" on storage.objects;

create policy "Lectura publica de fotos de perfiles"
  on storage.objects for select
  using (bucket_id = 'perfiles');

create policy "Usuarios suben su propia foto de perfil"
  on storage.objects for insert
  with check (
    bucket_id = 'perfiles'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ==============================================================================
-- 16. INSTRUCCIÓN PARA ASIGNAR EL PRIMER ADMINISTRADOR
-- ==============================================================================
-- Una vez que te registres en la aplicación con tu correo de administrador,
-- ejecuta la siguiente línea en el SQL Editor de Supabase reemplazando tu correo:
--
-- UPDATE public.profiles 
-- SET role = 'admin' 
-- WHERE email = 'tu_correo@ejemplo.com';
