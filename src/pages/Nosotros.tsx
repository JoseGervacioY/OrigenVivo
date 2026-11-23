import { Link } from 'react-router';
import { LeafIcon, LocationIcon, UserIcon, UsersIcon } from '../components/Icons';

export default function Nosotros() {
  const values = [
    { icon: LeafIcon, title: 'Productos locales', desc: 'Valoramos todo lo que se produce en nuestra región.' },
    { icon: UsersIcon, title: 'Tradición', desc: 'Honramos las técnicas y recetas que se han pasado por generaciones.' },
    { icon: UserIcon, title: 'Trabajo humano', desc: 'Cada producto tiene el esfuerzo y dedicación de una persona real.' },
    { icon: LocationIcon, title: 'Identidad regional', desc: 'Maravatío tiene una riqueza cultural que merece ser conocida.' },
  ];

  return (
    <div>
      {/* Hero */}
      <div className="relative bg-[#2D1F12] text-white py-20">
        <img
          src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1400&h=500&fit=crop&auto=format"
          alt="Maravatío"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Sobre Origen Vivo</h1>
          <p className="text-[#D8CCBC] text-lg max-w-2xl mx-auto">
            Una iniciativa para visibilizar y valorar los productos locales de Maravatío, Michoacán.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Misión */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <span className="text-[#C45E1A] font-semibold text-sm uppercase tracking-wider">Nuestra misión</span>
            <h2 className="font-display text-3xl font-bold text-[#2D1F12] mt-2 mb-4">
              Dar voz a quienes trabajan con sus manos
            </h2>
            <p className="text-[#4A3020] leading-relaxed mb-4">
              Origen Vivo busca dar visibilidad a los productos y personas que mantienen vivas las tradiciones, actividades agrícolas y formas de producción de Maravatío.
            </p>
            <p className="text-[#4A3020] leading-relaxed">
              No somos una tienda en línea. Somos un catálogo comunitario que conecta a los productores con los habitantes y visitantes de la región.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&h=400&fit=crop&auto=format"
              alt="Agricultura local"
              className="w-full h-72 object-cover"
            />
          </div>
        </div>

        {/* Valores */}
        <h2 className="font-display text-3xl font-bold text-[#2D1F12] text-center mb-10">Lo que nos guía</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {values.map(v => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="bg-white border border-[#D8CCBC] rounded-xl p-6 text-center shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-[#FAF6F0] flex items-center justify-center mx-auto mb-3 text-[#C45E1A]">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-[#2D1F12] mb-2">{v.title}</h3>
                <p className="text-sm text-[#7A6050] leading-relaxed">{v.desc}</p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="bg-[#6B3F1F] text-white rounded-2xl p-10 text-center">
          <h3 className="font-display text-2xl font-bold mb-3">¿Tienes algo que compartir?</h3>
          <p className="text-[#D8CCBC] mb-6">Si eres productor local y quieres que tu trabajo aparezca en Origen Vivo, escríbenos.</p>
          <Link
            to="/contacto"
            className="inline-block bg-[#C45E1A] text-white px-8 py-4 rounded-xl font-bold hover:bg-[#A34D12] transition-colors"
          >
            Contáctanos
          </Link>
        </div>
      </div>
    </div>
  );
}
