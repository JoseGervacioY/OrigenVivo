import { Link } from 'react-router';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { CategoryIcon, LocationIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function Inicio() {
  const { publicProducts, approvedVendors, categories } = useStore();

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#2D1F12] text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1400&h=700&fit=crop&auto=format"
          alt="Productos locales de Maravatío"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative max-w-6xl mx-auto px-4 py-24 md:py-36">
          <p className="text-[#C45E1A] font-semibold text-sm uppercase tracking-widest mb-4">
            Maravatío, Michoacán
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6 max-w-2xl">
            Conoce lo que se produce en Maravatío
          </h1>
          <p className="text-lg md:text-xl text-[#D8CCBC] max-w-xl mb-10 leading-relaxed">
            Descubre productos locales elaborados por artesanos, agricultores y pequeños productores de nuestra región.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/catalogo"
              className="bg-[#C45E1A] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#A34D12] transition-colors text-center shadow-sm"
            >
              Explorar productos
            </Link>
            <Link
              to="/productores"
              className="bg-white/10 text-white border border-white/30 px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/20 transition-colors text-center"
            >
              Conocer productores
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#6B3F1F] text-white py-8">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="font-display text-3xl font-bold">{publicProducts.length}</p>
            <p className="text-[#D8CCBC] text-sm mt-1">Productos activos</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">{approvedVendors.length}</p>
            <p className="text-[#D8CCBC] text-sm mt-1">Productores verificados</p>
          </div>
          <div>
            <p className="font-display text-3xl font-bold">{categories.length}</p>
            <p className="text-[#D8CCBC] text-sm mt-1">Categorías</p>
          </div>
        </div>
      </section>

      {/* Categorías */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#2D1F12]">Categorías</h2>
          <Link to="/categorias" className="text-[#C45E1A] font-semibold hover:underline">
            Ver todas →
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map(cat => (
            <Link
              key={cat.id}
              to={`/categorias#${cat.id}`}
              className="bg-white border border-[#D8CCBC] rounded-xl p-5 text-center hover:shadow-md hover:border-[#C45E1A] transition-all group flex flex-col items-center justify-between"
            >
              <div className="w-12 h-12 rounded-xl bg-[#FAF6F0] flex items-center justify-center mb-3 text-[#C45E1A] group-hover:bg-[#C45E1A] group-hover:text-white transition-colors">
                <CategoryIcon id={cat.id} className="w-6 h-6" />
              </div>
              <p className="font-semibold text-[#2D1F12] text-sm leading-snug">{cat.name}</p>
              <p className="mt-2 text-xs text-[#C45E1A] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                Ver productos →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Productos destacados */}
      <section className="bg-[#F0E9DF] py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#2D1F12]">Productos destacados</h2>
            <Link to="/catalogo" className="text-[#C45E1A] font-semibold hover:underline">
              Ver todos →
            </Link>
          </div>
          {publicProducts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {publicProducts.slice(0, 4).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#D8CCBC] rounded-2xl p-10 text-center shadow-sm">
              <p className="font-display text-lg font-semibold text-[#2D1F12] mb-1">
                Catálogo en preparación
              </p>
              <p className="text-sm text-[#7A6050] max-w-md mx-auto mb-5">
                Próximamente se publicarán aquí los primeros productos elaborados por artesanos y agricultores de Maravatío.
              </p>
              <Link
                to="/registro"
                className="inline-block bg-[#C45E1A] text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-[#A34D12]"
              >
                ¿Eres productor? Únete a nosotros
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Productores */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#2D1F12]">Conoce a nuestros productores</h2>
          <Link to="/productores" className="text-[#C45E1A] font-semibold hover:underline">
            Ver todos →
          </Link>
        </div>
        {approvedVendors.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {approvedVendors.map(producer => (
              <div key={producer.id} className="bg-white border border-[#D8CCBC] rounded-xl p-5 text-center hover:shadow-md transition-shadow">
                {producer.image && (
                  <img
                    src={getImageUrl(producer.image, 120, 120)}
                    alt={producer.businessName || producer.name}
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-[#E8DDD0]"
                  />
                )}
                <h3 className="font-display font-semibold text-[#2D1F12]">{producer.businessName || producer.name}</h3>
                <p className="text-sm text-[#C45E1A] font-medium mt-1">{producer.producerType || 'Artesano'}</p>
                <p className="text-xs text-[#7A6050] mt-1 flex items-center justify-center gap-1">
                  <LocationIcon className="w-3 h-3 text-[#C45E1A]" />
                  <span>{producer.community || 'Maravatío'}</span>
                </p>
                <Link
                  to={`/productor/${producer.id}`}
                  className="mt-3 inline-block bg-[#E8DDD0] text-[#4A3020] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#D8CCBC] transition-colors"
                >
                  Ver productos
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#D8CCBC] rounded-2xl p-10 text-center shadow-sm">
            <p className="font-display text-lg font-semibold text-[#2D1F12] mb-1">
              Registro de productores en curso
            </p>
            <p className="text-sm text-[#7A6050] max-w-md mx-auto mb-4">
              Estamos conectando con las familias productoras locales para compartir su trabajo y tradición.
            </p>
            <Link
              to="/registro"
              className="inline-block bg-[#E8DDD0] text-[#4A3020] px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#D8CCBC] transition-colors"
            >
              ¿Eres productor? Contáctanos
            </Link>
          </div>
        )}
      </section>

      {/* CTA Nosotros */}
      <section className="bg-[#6B3F1F] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">¿Qué es Origen Vivo?</h2>
          <p className="text-[#D8CCBC] text-lg leading-relaxed mb-8">
            Origen Vivo busca dar visibilidad a los productos y personas que mantienen vivas las tradiciones, actividades agrícolas y formas de producción de Maravatío.
          </p>
          <Link
            to="/nosotros"
            className="bg-[#C45E1A] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#A34D12] transition-colors shadow-sm"
          >
            Conocer más
          </Link>
        </div>
      </section>
    </div>
  );
}
