import { useMemo, useState } from 'react';
import { MailIcon, PhoneIcon, SearchIcon, UsersIcon } from '../../components/Icons';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

type UserFilter = 'todos' | UserRole;

const roleLabels: Record<UserRole, string> = {
  admin: 'Administrador',
  vendedor: 'Vendedor',
  cliente: 'Cliente',
};

export default function UsuariosRegistrados() {
  const { user: currentUser, users, deleteUser } = useAuth();
  const [filter, setFilter] = useState<UserFilter>('todos');
  const [search, setSearch] = useState('');
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return users
      .filter(user => filter === 'todos' || user.role === filter)
      .filter(user => {
        if (!normalizedSearch) return true;
        return [
          user.name,
          user.email,
          user.businessName,
          user.phone,
          user.community,
        ].some(value => value?.toLocaleLowerCase().includes(normalizedSearch));
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [filter, search, users]);

  const counts = useMemo(
    () => ({
      todos: users.length,
      admin: users.filter(user => user.role === 'admin').length,
      vendedor: users.filter(user => user.role === 'vendedor').length,
      cliente: users.filter(user => user.role === 'cliente').length,
    }),
    [users]
  );

  const filters: Array<{ value: UserFilter; label: string }> = [
    { value: 'todos', label: 'Todos' },
    { value: 'cliente', label: 'Clientes' },
    { value: 'vendedor', label: 'Vendedores' },
    { value: 'admin', label: 'Administradores' },
  ];

  async function handleDeleteUser(userId: string, name: string, email: string) {
    if (
      !window.confirm(
        `¿Eliminar definitivamente la cuenta de ${name} (${email})? Se borrarán su perfil y acceso a Origen Vivo. Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }

    setDeletingUserId(userId);
    setErrorMessage('');
    try {
      await deleteUser(userId);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo eliminar la cuenta.');
    } finally {
      setDeletingUserId(null);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Usuarios registrados</h1>
        <p className="text-sm text-[#7A6050] mt-1">
          Consulta las cuentas registradas en Origen Vivo.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-xl mb-6">
          {errorMessage}
        </div>
      )}

      <div className="bg-white border border-[#D8CCBC] rounded-2xl p-5 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {filters.map(item => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  filter === item.value
                    ? 'bg-[#C45E1A] text-white'
                    : 'text-[#4A3020] bg-[#FAF6F0] hover:bg-[#E8DDD0]'
                }`}
              >
                {item.label} ({counts[item.value]})
              </button>
            ))}
          </div>
          <label className="relative block w-full lg:max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A6050]" />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Buscar por nombre, correo o localidad"
              className="w-full border border-[#D8CCBC] rounded-lg pl-9 pr-3 py-2.5 text-sm text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
            />
          </label>
        </div>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center">
          <UsersIcon className="w-9 h-9 text-[#C45E1A] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#2D1F12]">
            {users.length === 0 ? 'No hay usuarios cargados' : 'No se encontraron usuarios'}
          </h2>
          <p className="text-sm text-[#7A6050] mt-2">
            {users.length === 0
              ? 'Verifica la conexión y los permisos de lectura de perfiles en Supabase.'
              : 'Prueba con otro filtro o término de búsqueda.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map(user => (
            <article
              key={user.id}
              className="bg-white border border-[#D8CCBC] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-[#2D1F12]">
                    {user.businessName || user.name}
                  </h2>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#F0E9DF] text-[#4A3020] font-semibold">
                    {roleLabels[user.role]}
                  </span>
                  {user.role === 'vendedor' && user.vendorStatus && (
                    <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
                      {user.vendorStatus === 'aprobado'
                        ? 'Aprobado'
                        : user.vendorStatus === 'rechazado'
                        ? 'Rechazado'
                        : 'Pendiente'}
                    </span>
                  )}
                </div>
                {user.businessName && (
                  <p className="text-xs text-[#7A6050] mt-1">Titular: {user.name}</p>
                )}
                <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs text-[#7A6050]">
                  <span className="inline-flex items-center gap-1.5">
                    <MailIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                    {user.email}
                  </span>
                  {user.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <PhoneIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                      {user.phone}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-[#7A6050]">
                Registro: {new Date(user.createdAt).toLocaleDateString('es-MX')}
              </p>
              {user.id !== currentUser?.id && user.id !== 'admin_master' && (
                <button
                  type="button"
                  disabled={deletingUserId !== null}
                  onClick={() => handleDeleteUser(user.id, user.businessName || user.name, user.email)}
                  className="border border-red-300 text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label={`Eliminar cuenta de ${user.name}`}
                >
                  {deletingUserId === user.id ? 'Eliminando...' : 'Eliminar'}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
