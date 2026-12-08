import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { ChartIcon, ClockIcon, LeafIcon, LogOutIcon, MailIcon, PackageIcon, UsersIcon } from '../components/Icons';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pendingVendors } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  // Protección de acceso al panel
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 max-w-md text-center shadow-sm">
          <LeafIcon className="w-10 h-10 text-[#6B3F1F] mx-auto mb-2" />
          <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">Acceso Administrativo</h2>
          <p className="text-sm text-[#7A6050] mb-6">
            Inicia sesión con credenciales de administrador para controlar la página y aprobar vendedores.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="bg-[#C45E1A] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#A34D12] transition-colors"
          >
            Ir al inicio de sesión
          </button>
        </div>
      </div>
    );
  }

  const navLinks = [
    { to: '/admin', label: 'Panel General', icon: ChartIcon, end: true },
    { to: '/admin/usuarios', label: 'Usuarios Registrados', icon: UsersIcon },
    { to: '/admin/mensajes', label: 'Mensajes de Contacto', icon: MailIcon },
    {
      to: '/admin/vendedores',
      label: 'Aprobar Vendedores',
      icon: UsersIcon,
      badge: pendingVendors.length > 0 ? pendingVendors.length : undefined,
    },
    { to: '/admin/productos', label: 'Control de Productos', icon: PackageIcon },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0] lg:flex-row">
      <aside className="w-full bg-[#2D1F12] text-white p-4 flex flex-col justify-between sm:p-5 lg:w-64 lg:flex-shrink-0 lg:min-h-screen">
        <div>
          <div className="mb-8 px-2">
            <div className="flex items-center gap-2.5 mb-1">
              <LeafIcon className="w-6 h-6 text-[#C45E1A]" />
              <span className="font-display font-semibold text-lg">Origen Vivo</span>
            </div>
            <p className="text-xs text-[#7A6050]">Panel del Administrador</p>
          </div>

          <div className="bg-white/10 rounded-xl p-3 mb-6">
            <p className="font-semibold text-sm text-white truncate">{user.name}</p>
            <p className="text-xs text-[#D8CCBC] truncate">{user.email}</p>
          </div>

          <nav className="space-y-1.5">
            {navLinks.map(link => {
              const Icon = link.icon;
              const active = link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#C45E1A] text-white'
                      : 'text-[#D8CCBC] hover:bg-[#4A3020]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="bg-amber-400 text-[#2D1F12] text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ClockIcon className="w-3 h-3" />
                      <span>{link.badge}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#4A3020] space-y-2">
          <Link
            to="/"
            className="block text-xs text-[#7A6050] hover:text-[#D8CCBC] transition-colors py-1"
          >
            ← Ver sitio público
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex items-center gap-2 text-xs text-[#7A6050] hover:text-red-400 transition-colors w-full text-left py-1"
          >
            <LogOutIcon className="w-4 h-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
