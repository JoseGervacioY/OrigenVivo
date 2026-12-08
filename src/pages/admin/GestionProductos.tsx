import { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types';
import { AlertTriangleIcon, PackageIcon } from '../../components/Icons';
import { getImageUrl } from '../../utils/imageUrl';

export default function GestionProductos() {
  const { products, categories, approvedVendors, deleteProduct, updateProduct, getProducer, getCategory } = useStore();

  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState('');

  const filteredProducts = selectedFilter
    ? products.filter(p => p.categoryId === selectedFilter)
    : products;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Control Global de Productos</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Supervisa, activa, pausa o elimina cualquier producto publicado por los productores en la plataforma.
          </p>
        </div>

        {/* Filtro por categoría */}
        <select
          value={selectedFilter}
          onChange={e => setSelectedFilter(e.target.value)}
          className="border border-[#D8CCBC] rounded-xl px-3.5 py-2 text-sm text-[#2D1F12] bg-white outline-none focus:ring-2 focus:ring-[#C45E1A]"
        >
          <option value="">Todas las categorías ({products.length})</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Tabla de Productos */}
      <div className="bg-white border border-[#D8CCBC] rounded-2xl shadow-sm">
        <div className="overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-[#FAF6F0] border-b border-[#D8CCBC] text-[#7A6050]">
            <tr>
              <th className="text-left py-3.5 px-4 font-semibold">Producto</th>
              <th className="text-left py-3.5 px-4 font-semibold">Vendedor / Taller</th>
              <th className="text-left py-3.5 px-4 font-semibold">Categoría</th>
              <th className="text-left py-3.5 px-4 font-semibold">Precio</th>
              <th className="text-left py-3.5 px-4 font-semibold">Disponibilidad</th>
              <th className="text-right py-3.5 px-4 font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0E9DF]">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-[#7A6050]">
                  <PackageIcon className="w-8 h-8 mx-auto mb-2 text-[#A39080]" />
                  <p className="font-medium text-base text-[#4A3020]">No hay productos registrados</p>
                  <p className="text-xs text-[#7A6050] mt-1">
                    Los productos agregados por los vendedores aparecerán en esta tabla para tu supervisión.
                  </p>
                </td>
              </tr>
            ) : (
              filteredProducts.map(product => {
                const producer = getProducer(product.producerId);
                const category = getCategory(product.categoryId);
                return (
                  <tr key={product.id} className="hover:bg-[#FAF6F0]/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {product.image?.trim() && (
                          <img
                            src={getImageUrl(product.image, 60, 60)}
                            alt={product.name}
                            className="w-11 h-11 rounded-lg object-cover bg-[#E8DDD0] flex-shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-[#2D1F12] text-sm">{product.name}</p>
                          <p className="text-xs text-[#7A6050]">{product.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#4A3020] font-medium">
                      {producer?.name || 'Vendedor no vinculado'}
                    </td>
                    <td className="py-3.5 px-4 text-[#7A6050]">
                      <span className="bg-[#FAF6F0] border border-[#D8CCBC] text-xs px-2.5 py-1 rounded-md">
                        {category?.name || 'General'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#6B3F1F]">
                      {product.price ? `$${product.price} MXN` : 'A consultar'}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => updateProduct(product.id, { available: !product.available })}
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors ${
                          product.available
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        title="Haz clic para cambiar estado"
                      >
                        {product.available ? 'En catálogo' : 'Pausado'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setConfirmDelete(product.id)}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1 rounded hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Modal Confirmar Eliminar */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <AlertTriangleIcon className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#2D1F12] mb-2">
              ¿Eliminar este producto del catálogo?
            </h3>
            <p className="text-xs text-[#7A6050] mb-6">
              Esta acción lo retirará de la página pública de forma permanente.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-[#D8CCBC] rounded-xl text-sm text-[#4A3020] hover:bg-[#FAF6F0]"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  deleteProduct(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="px-5 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
