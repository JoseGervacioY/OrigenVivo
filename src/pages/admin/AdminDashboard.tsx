import { Link } from 'react-router';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircleIcon, ClockIcon, PackageIcon, ShieldCheckIcon, UsersIcon } from '../../components/Icons';

export default function AdminDashboard() {
  const { products, pendingVendors, approvedVendors, vendors } = useStore();
  const { users } = useAuth();

  const clientsCount = users.filter(u => u.role === 'cliente').length;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Panel de Control</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Supervisa el estado del catálogo, aprueba nuevos vendedores y gestiona la plataforma.
          </p>
        </div>
      </div>

      {/* Alerta de solicitudes pendientes */}
      {pendingVendors.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-200/70 text-amber-900 flex items-center justify-center flex-shrink-0">
              <ClockIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display font-bold text-base text-amber-950">
                {pendingVendors.length} {pendingVendors.length === 1 ? 'vendedor esperando aprobación' : 'vendedores esperando aprobación'}
              </p>
              <p className="text-xs text-amber-800">
                Revisa los perfiles de los artesanos y autoriza su tienda para que comiencen a publicar.
              </p>
            </div>
          </div>
          <Link
            to="/admin/vendedores"
            className="bg-[#C45E1A] text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-[#A34D12] transition-colors whitespace-nowrap shadow-sm"
          >
            Revisar y Aprobar →
          </Link>
        </div>
      )}

      {/* Tarjetas de Estadísticas en Vivo */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <Link
          to="/admin/vendedores"
          className="bg-white border border-[#D8CCBC] rounded-2xl p-6 hover:shadow-md transition-shadow group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
              <ClockIcon className="w-5 h-5" />
            </div>
            <p className="text-xs text-[#7A6050] font-medium uppercase tracking-wider">
              Por Aprobar
            </p>
            <p className="font-display text-3xl font-bold text-[#2D1F12] mt-1">
              {pendingVendors.length}
            </p>
          </div>
          <p className="text-xs text-[#C45E1A] font-semibold mt-4 group-hover:underline">
            Ver solicitudes pendientes →
          </p>
        </Link>

        <Link
          to="/admin/vendedores"
          className="bg-white border border-[#D8CCBC] rounded-2xl p-6 hover:shadow-md transition-shadow group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center mb-3">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <p className="text-xs text-[#7A6050] font-medium uppercase tracking-wider">
              Vendedores Activos
            </p>
            <p className="font-display text-3xl font-bold text-[#2D1F12] mt-1">
              {approvedVendors.length}
            </p>
          </div>
          <p className="text-xs text-[#C45E1A] font-semibold mt-4 group-hover:underline">
            Gestionar productores →
          </p>
        </Link>

        <Link
          to="/admin/productos"
          className="bg-white border border-[#D8CCBC] rounded-2xl p-6 hover:shadow-md transition-shadow group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-3">
              <PackageIcon className="w-5 h-5" />
            </div>
            <p className="text-xs text-[#7A6050] font-medium uppercase tracking-wider">
              Productos Totales
            </p>
            <p className="font-display text-3xl font-bold text-[#2D1F12] mt-1">
              {products.length}
            </p>
          </div>
          <p className="text-xs text-[#C45E1A] font-semibold mt-4 group-hover:underline">
            Control de productos →
          </p>
        </Link>

        <Link
          to="/admin/usuarios"
          className="bg-white border border-[#D8CCBC] rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition-shadow group"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-3">
              <UsersIcon className="w-5 h-5" />
            </div>
            <p className="text-xs text-[#7A6050] font-medium uppercase tracking-wider">
              Clientes Registrados
            </p>
            <p className="font-display text-3xl font-bold text-[#2D1F12] mt-1">
              {clientsCount}
            </p>
          </div>
          <p className="text-xs text-[#C45E1A] mt-4 font-semibold group-hover:underline">
            Ver usuarios registrados →
          </p>
        </Link>
      </div>

      {/* Control Rápido */}
      <div className="bg-white border border-[#D8CCBC] rounded-2xl p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-4 pb-3 border-b border-[#F0E9DF]">
          Resumen de la Comunidad de Vendedores
        </h2>

        {vendors.length === 0 ? (
          <div className="py-8 text-center text-[#7A6050]">
            <p className="text-sm font-medium">Aún no hay productores o vendedores registrados.</p>
            <p className="text-xs mt-1 text-[#A39080]">
              Cuando los artesanos o campesinos se registren en la página, aparecerán aquí para tu aprobación.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E9DF]">
            {vendors.slice(0, 5).map(v => (
              <div key={v.id} className="py-3.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm text-[#2D1F12]">{v.businessName || v.name}</p>
                  <p className="text-xs text-[#7A6050]">
                    {v.producerType || 'Artesano'} · {v.community || 'Maravatío'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                      v.vendorStatus === 'aprobado'
                        ? 'bg-green-100 text-green-800'
                        : v.vendorStatus === 'rechazado'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {v.vendorStatus === 'aprobado'
                      ? 'Aprobado'
                      : v.vendorStatus === 'rechazado'
                      ? 'Rechazado'
                      : 'Pendiente'}
                  </span>
                  <Link
                    to="/admin/vendedores"
                    className="text-xs text-[#C45E1A] font-semibold hover:underline"
                  >
                    Gestionar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
