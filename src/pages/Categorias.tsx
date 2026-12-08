import { Link } from 'react-router';
import { useStore } from '../context/StoreContext';
import { CategoryIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function Categorias() {
  const { categories, getProductsByCategory } = useStore();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl font-bold text-[#2D1F12] mb-2">Categorías</h1>
      <p className="text-[#7A6050] mb-10">Explora los productos de Maravatío por tipo.</p>

      <div className="space-y-12">
        {categories.map(cat => {
          const catProducts = getProductsByCategory(cat.id);
          return (
            <div key={cat.id} id={cat.id} className="scroll-mt-20">
              <div className="flex flex-col items-start gap-4 mb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center text-[#C45E1A] flex-shrink-0">
                    <CategoryIcon id={cat.id} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold text-[#2D1F12]">{cat.name}</h2>
                    <p className="text-sm text-[#7A6050]">{cat.description}</p>
                  </div>
                </div>
                <Link
                  to="/catalogo"
                  className="block w-full text-center bg-[#C45E1A] text-white px-5 py-2 rounded-lg font-semibold text-sm hover:bg-[#A34D12] transition-colors whitespace-nowrap sm:w-auto"
                >
                  Ver productos
                </Link>
              </div>
              {catProducts.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {catProducts.map(p => (
                    <div key={p.id} className="bg-white border border-[#D8CCBC] rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                      {p.image?.trim() && (
                        <img
                          src={getImageUrl(p.image, 300, 180)}
                          alt={p.name}
                          className="w-full h-36 object-cover bg-[#E8DDD0]"
                        />
                      )}
                      <div className="p-3">
                        <p className="font-semibold text-[#2D1F12] text-sm leading-snug">{p.name}</p>
                        {p.price && <p className="text-[#6B3F1F] font-bold mt-1">${p.price} MXN</p>}
                        <Link
                          to={`/producto/${p.id}`}
                          className="mt-2 block text-center bg-[#E8DDD0] text-[#4A3020] py-1.5 rounded-lg text-sm font-semibold hover:bg-[#D8CCBC] transition-colors"
                        >
                          Ver producto
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#F0E9DF] rounded-xl p-8 text-center">
                  <p className="text-[#7A6050]">Próximamente más productos en esta categoría.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
