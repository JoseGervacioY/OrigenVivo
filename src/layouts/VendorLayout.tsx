import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ClockIcon, LeafIcon, LogOutIcon, PackageIcon, ShieldCheckIcon, XCircleIcon } from '../components/Icons';

export default function VendorLayout() {
  const { user, logout } = useAuth();
  const { simulatedOrders } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  // Si no está autenticado o no es vendedor ni admin
  if (!user || (user.role !== 'vendedor' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 max-w-md text-center shadow-sm">
          <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">Acceso de Productor</h2>
          <p className="text-sm text-[#7A6050] mb-6">
            Debes iniciar sesión con una cuenta de productor o vendedor para ingresar a este panel.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/login"
              className="bg-[#C45E1A] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#A34D12]"
            >
              Iniciar sesión
            </Link>
            <Link
              to="/registro"
              className="border border-[#D8CCBC] text-[#4A3020] px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#FAF6F0]"
            >
              Registrarme
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const status = user.vendorStatus || 'pendiente';
  const pendingOrders = simulatedOrders.reduce(
    (count, order) => count + order.items.filter(
      item => item.producerId === user.id && item.shipmentStatus === 'pendiente'
    ).length,
    0
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full bg-[#2D1F12] text-white p-4 flex flex-col justify-between sm:p-5 lg:w-64 lg:flex-shrink-0 lg:min-h-screen">
        <div>
          <div className="mb-8 px-2">
            <div className="flex items-center gap-2 mb-1">
              <LeafIcon className="w-6 h-6 text-[#C45E1A]" />
              <span className="font-display font-semibold text-lg">Origen Vivo</span>
            </div>
            <p className="text-xs text-[#7A6050]">Panel del Productor</p>
          </div>

          <div className="bg-white/10 rounded-xl p-3 mb-6">
            <p className="font-semibold text-sm text-white truncate">{user.businessName || user.name}</p>
            <p className="text-xs text-[#D8CCBC] truncate">{user.community || 'Maravatío'}</p>
            
            <div className="mt-2.5 pt-2.5 border-t border-white/15 flex items-center gap-1.5">
              {status === 'aprobado' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-300">
                  <ShieldCheckIcon className="w-3.5 h-3.5" />
                  <span>Vendedor Aprobado</span>
                </span>
              )}
              {status === 'pendiente' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <ClockIcon className="w-3.5 h-3.5" />
                  <span>En Revisión Admin</span>
                </span>
              )}
              {status === 'rechazado' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-300">
                  <XCircleIcon className="w-3.5 h-3.5" />
                  <span>Solicitud Rechazada</span>
                </span>
              )}
            </div>
          </div>

          <nav className="space-y-1.5">
            <Link
              to="/vendedor/productos"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/vendedor/productos'
                  ? 'bg-[#C45E1A] text-white'
                  : 'text-[#D8CCBC] hover:bg-[#4A3020]'
              }`}
            >
              <PackageIcon className="w-4 h-4" />
              <span>Mis Productos</span>
            </Link>

            <Link
              to="/vendedor/pedidos"
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/vendedor/pedidos'
                  ? 'bg-[#C45E1A] text-white'
                  : 'text-[#D8CCBC] hover:bg-[#4A3020]'
              }`}
            >
              <span>Pedidos y pagos</span>
              {pendingOrders > 0 && (
                <span className="bg-red-500 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {pendingOrders}
                </span>
              )}
            </Link>
            <Link
              to="/catalogo"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#D8CCBC] hover:bg-[#4A3020] transition-colors"
            >
              <span>Ver Catálogo Público →</span>
            </Link>
            <Link
              to="/ajustes"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#D8CCBC] hover:bg-[#4A3020] transition-colors"
            >
              <span>Ajustes de cuenta</span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-[#4A3020]">
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-2 text-xs text-[#7A6050] hover:text-red-400 transition-colors w-full text-left py-2"
          >
            <LogOutIcon className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Banner de estado para el vendedor */}
        {status === 'pendiente' && (
          <div className="bg-amber-100 border-b border-amber-200 px-6 py-3 text-amber-900 text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Cuenta en espera de aprobación:</strong> Tu perfil fue enviado al administrador. Puedes registrar tus productos, pero solo serán visibles para los clientes una vez que el administrador apruebe tu cuenta.
              </span>
            </div>
          </div>
        )}

        {status === 'rechazado' && (
          <div className="bg-red-100 border-b border-red-200 px-6 py-3 text-red-900 text-sm flex items-center gap-2">
            <XCircleIcon className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span>
              <strong>Solicitud rechazada:</strong> El administrador ha rechazado tu solicitud de vendedor. Si consideras que se trata de un error, contáctanos.
            </span>
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
