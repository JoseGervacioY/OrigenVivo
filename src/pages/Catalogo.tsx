import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { SearchIcon } from '../components/Icons';

export default function Catalogo() {
  const { publicProducts, categories, approvedVendors } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProducer, setSelectedProducer] = useState('');

  const filtered = publicProducts.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || p.categoryId === selectedCategory;
    const matchProd = !selectedProducer || p.producerId === selectedProducer;
    return matchSearch && matchCat && matchProd;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl font-bold text-[#2D1F12] mb-2">Catálogo de Productos</h1>
      <p className="text-[#7A6050] mb-8">
        Encuentra productos locales elaborados por artesanos y agricultores de Maravatío.
      </p>

      {/* Search */}
      <div className="bg-white border border-[#D8CCBC] rounded-xl p-1 flex items-center mb-6 shadow-sm">
        <SearchIcon className="w-5 h-5 text-[#7A6050] mx-3 flex-shrink-0" />
        <input
          type="text"
          placeholder="¿Qué producto estás buscando?"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 py-3 pr-4 text-base outline-none text-[#2D1F12] placeholder:text-[#7A6050]"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="text-[#7A6050] hover:text-[#2D1F12] px-3 text-sm font-semibold"
            aria-label="Borrar búsqueda"
          >
            Borrar
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex-1 min-w-48">
          <label className="block text-sm font-semibold text-[#4A3020] mb-1">Categoría</label>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2.5 text-[#2D1F12] bg-white focus:outline-none focus:ring-2 focus:ring-[#C45E1A]"
          >
            <option value="">Todas las categorías</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-48">
          <label className="block text-sm font-semibold text-[#4A3020] mb-1">Productor</label>
          <select
            value={selectedProducer}
            onChange={e => setSelectedProducer(e.target.value)}
            className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2.5 text-[#2D1F12] bg-white focus:outline-none focus:ring-2 focus:ring-[#C45E1A]"
          >
            <option value="">Todos los productores</option>
            {approvedVendors.map(p => (
              <option key={p.id} value={p.id}>{p.businessName || p.name}</option>
            ))}
          </select>
        </div>

        {(selectedCategory || selectedProducer || search) && (
          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedCategory('');
                setSelectedProducer('');
                setSearch('');
              }}
              className="px-4 py-2.5 border border-[#D8CCBC] rounded-lg text-[#7A6050] hover:bg-[#E8DDD0] transition-colors font-medium text-sm"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Results count */}
      <p className="text-sm text-[#7A6050] mb-6">
        {filtered.length} producto{filtered.length !== 1 ? 's' : ''} disponible{filtered.length !== 1 ? 's' : ''}
      </p>

      {filtered.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-[#D8CCBC] rounded-2xl shadow-sm px-4">
          <div className="w-16 h-16 rounded-full bg-[#E8DDD0] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
            <SearchIcon className="w-8 h-8" />
          </div>
          <p className="font-display text-xl text-[#4A3020] font-semibold">
            {search || selectedCategory || selectedProducer
              ? 'No encontramos productos que coincidan con los filtros'
              : 'Aún no hay productos disponibles en el catálogo'}
          </p>
          <p className="text-[#7A6050] mt-2 text-sm max-w-md mx-auto">
            {search || selectedCategory || selectedProducer
              ? 'Intenta restablecer tus filtros para explorar más opciones.'
              : 'Los productos aparecerán aquí conforme los productores registrados publiquen sus artículos.'}
          </p>
        </div>
      )}
    </div>
  );
}
