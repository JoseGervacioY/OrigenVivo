import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { CartIcon, LeafIcon, LogInIcon, LogOutIcon } from './Icons';

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Productos' },
  { to: '/productores', label: 'Productores' },
  { to: '/ubicaciones', label: 'Ubicaciones' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { totalCount } = useCart();

  // El carrito solo es visible si hay una sesión iniciada y el rol es 'cliente' (comprador)
  const isBuyer = Boolean(user && user.role === 'cliente');

  return (
    <header className="bg-white border-b border-[#D8CCBC] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <LeafIcon className="w-7 h-7 text-[#6B3F1F] group-hover:text-[#C45E1A] transition-colors" />
          <span className="font-display text-xl font-semibold text-[#6B3F1F]">Origen Vivo</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? 'bg-[#6B3F1F] text-white'
                  : 'text-[#4A3020] hover:bg-[#E8DDD0]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Acciones de usuario y carrito */}
        <div className="hidden md:flex items-center gap-3">
          {/* Botón Carrito: Exclusivo para usuario comprador con sesión iniciada */}
          {isBuyer && (
            <Link
              to="/carrito"
              className="relative p-2 rounded-xl text-[#4A3020] hover:bg-[#FAF6F0] transition-colors border border-transparent hover:border-[#D8CCBC]"
              title="Ver mi carrito"
              aria-label="Ver mi carrito"
            >
              <CartIcon className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C45E1A] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {totalCount}
                </span>
              )}
            </Link>
          )}
          {isBuyer && (
            <Link
              to="/comprador/compras"
              className="text-xs text-[#4A3020] px-2.5 py-1.5 rounded-lg font-semibold border border-[#D8CCBC] hover:bg-[#FAF6F0]"
            >
              Mis compras
            </Link>
          )}

          {/* Estado de Sesión */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#D8CCBC]">
              <div className="text-right">
                <p className="text-xs font-bold text-[#2D1F12] truncate max-w-28">{user.name}</p>
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  user.role === 'admin'
                    ? 'bg-purple-100 text-purple-800'
                    : user.role === 'vendedor'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {user.role === 'admin' ? 'Admin' : user.role === 'vendedor' ? 'Vendedor' : 'Comprador'}
                </span>
              </div>

              {/* Botón hacia panel respectivo */}
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="bg-[#2D1F12] text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:bg-[#4A3020] transition-colors"
                >
                  Panel Admin
                </Link>
              )}

              {user.role === 'vendedor' && (
                <Link
                  to="/vendedor/productos"
                  className="bg-[#C45E1A] text-white text-xs px-3 py-1.5 rounded-lg font-semibold hover:bg-[#A34D12] transition-colors"
                >
                  Mis Productos
                </Link>
              )}

              {user.role !== 'admin' && (
                <Link
                  to="/ajustes"
                  className="text-xs text-[#4A3020] px-2.5 py-1.5 rounded-lg font-semibold border border-[#D8CCBC] hover:bg-[#FAF6F0]"
                >
                  Ajustes
                </Link>
              )}

              <button
                onClick={logout}
                className="p-1.5 text-[#7A6050] hover:text-red-600 rounded-lg transition-colors"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOutIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-[#4A3020] text-sm font-semibold px-3 py-2 rounded-lg hover:bg-[#FAF6F0] transition-colors flex items-center gap-1.5"
              >
                <LogInIcon className="w-4 h-4 text-[#7A6050]" />
                <span>Ingresar</span>
              </Link>
              <Link
                to="/registro"
                className="bg-[#C45E1A] text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-[#A34D12] transition-colors shadow-sm"
              >
                Registrarme
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu and cart button */}
        <div className="flex md:hidden items-center gap-2">
          {/* Carrito móvil: Solo para comprador con sesión iniciada */}
          {isBuyer && (
            <Link
              to="/comprador/compras"
              onClick={() => setOpen(false)}
              className="block w-full text-center border border-[#D8CCBC] text-[#4A3020] py-2.5 rounded-lg font-semibold text-sm mb-2"
            >
              Historial de compras
            </Link>
          )}
          {isBuyer && (
            <Link
              to="/carrito"
              className="relative p-2 rounded-lg text-[#4A3020]"
              aria-label="Ver carrito"
            >
              <CartIcon className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#C45E1A] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </Link>
          )}

          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-[#4A3020] hover:bg-[#E8DDD0] transition-colors"
            aria-label="Abrir menú"
          >
            {open ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-[#D8CCBC] px-4 pb-4">
          <nav className="space-y-1 py-2">
            {links.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`block py-2.5 px-3 rounded-lg text-base font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-[#6B3F1F] text-white'
                    : 'text-[#4A3020] hover:bg-[#E8DDD0]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#D8CCBC] space-y-2">
            {user ? (
              <div>
                <div className="px-3 py-2 bg-[#FAF6F0] rounded-lg mb-2">
                  <p className="font-bold text-sm text-[#2D1F12]">{user.name}</p>
                  <p className="text-xs text-[#7A6050]">{user.email}</p>
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800 mt-1">
                    {user.role === 'admin' ? 'Administrador' : user.role === 'vendedor' ? 'Vendedor' : 'Comprador'}
                  </span>
                </div>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center bg-[#2D1F12] text-white py-2.5 rounded-lg font-semibold text-sm mb-2"
                  >
                    Panel Administrador
                  </Link>
                )}
                {user.role === 'vendedor' && (
                  <Link
                    to="/vendedor/productos"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center bg-[#C45E1A] text-white py-2.5 rounded-lg font-semibold text-sm mb-2"
                  >
                    Panel de Mis Productos
                  </Link>
                )}
                {isBuyer && (
                  <Link
                    to="/carrito"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center bg-[#C45E1A] text-white py-2.5 rounded-lg font-semibold text-sm mb-2"
                  >
                    Ver mi Carrito ({totalCount})
                  </Link>
                )}
                {user.role !== 'admin' && (
                  <Link
                    to="/ajustes"
                    onClick={() => setOpen(false)}
                    className="block w-full text-center border border-[#D8CCBC] text-[#4A3020] py-2.5 rounded-lg font-semibold text-sm mb-2"
                  >
                    Ajustes de cuenta
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="w-full text-center text-xs text-red-600 font-semibold py-2"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg border border-[#D8CCBC] text-sm font-semibold text-[#4A3020]"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/registro"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#C45E1A] text-white text-sm font-semibold"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
