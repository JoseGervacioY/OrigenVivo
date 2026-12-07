import { createBrowserRouter, Navigate } from 'react-router';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import VendorLayout from './layouts/VendorLayout';

// Vistas públicas
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import Categorias from './pages/Categorias';
import ProductoDetalle from './pages/ProductoDetalle';
import Productores from './pages/Productores';
import Ubicaciones from './pages/Ubicaciones';
import PerfilProductor from './pages/PerfilProductor';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Registro from './pages/Registro';
import AjustesCuenta from './pages/AjustesCuenta';
import HistorialCompras from './pages/comprador/HistorialCompras';

// Vistas de administración
import AdminDashboard from './pages/admin/AdminDashboard';
import AprobacionVendedores from './pages/admin/AprobacionVendedores';
import GestionProductos from './pages/admin/GestionProductos';
import MensajesContacto from './pages/admin/MensajesContacto';
import UsuariosRegistrados from './pages/admin/UsuariosRegistrados';

// Vistas de productor / vendedor
import MisProductos from './pages/vendedor/MisProductos';
import MisPedidos from './pages/vendedor/MisPedidos';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: PublicLayout,
    children: [
      { index: true, Component: Inicio },
      { path: 'catalogo', Component: Catalogo },
      { path: 'categorias', Component: Categorias },
      { path: 'producto/:id', Component: ProductoDetalle },
      { path: 'productores', Component: Productores },
      { path: 'ubicaciones', Component: Ubicaciones },
      { path: 'productor/:id', Component: PerfilProductor },
      { path: 'nosotros', Component: Nosotros },
      { path: 'contacto', Component: Contacto },
      { path: 'carrito', Component: Carrito },
      { path: 'comprador/compras', Component: HistorialCompras },
      { path: 'login', Component: Login },
      { path: 'registro', Component: Registro },
      { path: 'ajustes', Component: AjustesCuenta },
    ],
  },
  {
    path: '/admin/login',
    Component: () => <Navigate to="/login" replace />,
  },
  {
    path: '/admin',
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      { path: 'usuarios', Component: UsuariosRegistrados },
      { path: 'mensajes', Component: MensajesContacto },
      { path: 'vendedores', Component: AprobacionVendedores },
      { path: 'productores', Component: AprobacionVendedores },
      { path: 'productos', Component: GestionProductos },
    ],
  },
  {
    path: '/vendedor',
    Component: VendorLayout,
    children: [
      { index: true, Component: () => <Navigate to="/vendedor/productos" replace /> },
      { path: 'productos', Component: MisProductos },
      { path: 'pedidos', Component: MisPedidos },
    ],
  },
]);
