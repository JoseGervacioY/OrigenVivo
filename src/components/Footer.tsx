import { Link } from 'react-router';
import { LeafIcon, LocationIcon, MailIcon, PhoneIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="bg-[#2D1F12] text-[#D8CCBC] mt-20">
      <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <LeafIcon className="w-6 h-6 text-[#C45E1A]" />
            <span className="font-display text-xl font-semibold text-white">Origen Vivo</span>
          </div>
          <p className="text-sm leading-relaxed">
            Catálogo interactivo de productos locales de Maravatío, Michoacán. Conectamos artesanos, agricultores y productores con la comunidad.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Navegación</h4>
          <ul className="space-y-2 text-sm">
            {[
              ['/', 'Inicio'],
              ['/catalogo', 'Productos'],
              ['/productores', 'Productores'],
              ['/categorias', 'Categorías'],
              ['/nosotros', 'Nosotros'],
              ['/contacto', 'Contacto'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-white transition-colors">{label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Contacto</h4>
          <ul className="space-y-2.5 text-sm">
            <li className="flex items-center gap-2">
              <LocationIcon className="w-4 h-4 text-[#C45E1A]" />
              <span>Maravatío, Michoacán</span>
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="w-4 h-4 text-[#C45E1A]" />
              <span>hola@origenvivo.mx</span>
            </li>
            <li className="flex items-center gap-2">
              <PhoneIcon className="w-4 h-4 text-[#C45E1A]" />
              <span>+52 443 000 0000</span>
            </li>
          </ul>
          <Link
            to="/admin/login"
            className="inline-block mt-4 text-xs text-[#7A6050] hover:text-[#D8CCBC] transition-colors"
          >
            Acceso administrativo →
          </Link>
        </div>
      </div>
      <div className="border-t border-[#4A3020] text-center py-4 text-xs text-[#7A6050]">
        © 2026 Origen Vivo · Maravatío, Michoacán
      </div>
    </footer>
  );
}
