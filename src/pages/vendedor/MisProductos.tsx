import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import type { Product } from '../../types';
import { AlertTriangleIcon, LocationIcon, PackageIcon, PlusIcon } from '../../components/Icons';
import { getImageUrl } from '../../utils/imageUrl';

export default function MisProductos() {
  const { user } = useAuth();
  const { products, categories, addProduct, updateProduct, deleteProduct, getCategory } = useStore();

  // Filtrar solo los productos del vendedor autenticado
  const myProducts = products.filter(p => p.producerId === user?.id);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    categoryId: categories[0]?.id || 'artesanias',
    price: '',
    description: '',
    location: user?.community || 'Maravatío, Michoacán',
    image: '',
    available: true,
  });

  function startEdit(product: Product) {
    setForm({
      name: product.name,
      categoryId: product.categoryId,
      price: product.price?.toString() ?? '',
      description: product.description,
      location: product.location,
      image: product.image,
      available: product.available,
    });
    setImageFile(null);
    setImagePreview(product.image ? getImageUrl(product.image, 400, 240) : null);
    setEditingId(product.id);
    setShowModal(true);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || isSaving) return;

    setIsSaving(true);
    try {
      if (editingId) {
        await updateProduct(
          editingId,
          {
            name: form.name.trim(),
            categoryId: form.categoryId,
            price: form.price ? Number(form.price) : null,
            description: form.description.trim(),
            location: form.location.trim(),
            image: form.image.trim(),
            available: form.available,
          },
          imageFile || undefined
        );
      } else {
        await addProduct(
          {
            name: form.name.trim(),
            producerId: user?.id || 'vendedor_actual',
            categoryId: form.categoryId,
            price: form.price ? Number(form.price) : null,
            description: form.description.trim(),
            image: form.image.trim() || 'photo-1558618666-fcd25c85cd64',
            location: form.location.trim() || user?.community || 'Maravatío, Michoacán',
            available: form.available,
          },
          imageFile || undefined
        );
      }

      setShowModal(false);
      setEditingId(null);
      setImageFile(null);
      setImagePreview(null);
      setForm({
        name: '',
        categoryId: categories[0]?.id || 'artesanias',
        price: '',
        description: '',
        location: user?.community || 'Maravatío, Michoacán',
        image: '',
        available: true,
      });
    } catch (err) {
      console.error('Error al guardar producto:', err);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Mis Productos</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Administra los artículos que ofreces a la comunidad de Maravatío.
          </p>
        </div>

        <button
          onClick={() => {
            setForm({
              name: '',
              categoryId: categories[0]?.id || 'artesanias',
              price: '',
              description: '',
              location: user?.community || 'Maravatío, Michoacán',
              image: '',
              available: true,
            });
            setImageFile(null);
            setImagePreview(null);
            setEditingId(null);
            setShowModal(true);
          }}
          className="bg-[#C45E1A] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#A34D12] transition-colors flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Agregar producto</span>
        </button>
      </div>

      {/* Grid de productos o estado vacío */}
      {myProducts.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-16 text-center max-w-xl mx-auto shadow-sm my-8">
          <div className="w-16 h-16 rounded-full bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
            <PackageIcon className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-2">
            Aún no has registrado productos
          </h2>
          <p className="text-sm text-[#7A6050] mb-6">
            Comienza dando de alta tus artesanías, cosechas o alimentos elaborados en la región.
          </p>
          <button
            onClick={() => {
              setEditingId(null);
              setImageFile(null);
              setImagePreview(null);
              setShowModal(true);
            }}
            className="bg-[#C45E1A] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#A34D12] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Publicar mi primer producto</span>
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myProducts.map(product => {
            const category = getCategory(product.categoryId);
            return (
              <div
                key={product.id}
                className="bg-white border border-[#D8CCBC] rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-[#E8DDD0]">
                    <img
                      src={getImageUrl(product.image, 400, 240)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 right-2.5 bg-white/95 text-xs px-2.5 py-1 rounded-full font-medium shadow-sm text-[#4A3020]">
                      {category?.name || 'General'}
                    </span>
                    <span
                      className={`absolute top-2.5 left-2.5 text-xs px-2.5 py-1 rounded-full font-medium shadow-sm ${
                        product.available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {product.available ? 'Disponible' : 'Agotado'}
                    </span>
                  </div>

                  <div className="p-4">
                    <h3 className="font-display font-bold text-[#2D1F12] text-lg mb-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#7A6050] mb-2 flex items-center gap-1">
                      <LocationIcon className="w-3 h-3 text-[#C45E1A]" />
                      <span>{product.location}</span>
                    </p>
                    <p className="text-xs text-[#4A3020] line-clamp-2 mb-3">
                      {product.description}
                    </p>
                    <p className="font-semibold text-lg text-[#6B3F1F]">
                      {product.price ? `$${product.price} MXN` : 'Precio por acordar'}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-[#F0E9DF] flex items-center justify-end gap-3 bg-[#FAF6F0]/50">
                  <button
                    onClick={() => startEdit(product)}
                    className="text-xs font-semibold text-[#4A3020] hover:text-[#C45E1A] transition-colors cursor-pointer"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setConfirmDelete(product.id)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Producto */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-xl my-8">
            <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-1">
              {editingId ? 'Editar Producto' : 'Nuevo Producto'}
            </h2>
            <p className="text-xs text-[#7A6050] mb-6">
              Ingresa los detalles e imágenes de tu artículo para que aparezca en el catálogo.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Nombre del producto *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="ej. Rebozo de telar de cintura"
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              {/* Subida de Imagen a Supabase Storage */}
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Fotografía del producto
                </label>
                <div className="flex items-center gap-4">
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Vista previa"
                      className="w-20 h-20 rounded-xl object-cover border border-[#D8CCBC] bg-[#FAF6F0]"
                    />
                  )}
                  <label className="flex-1 cursor-pointer border border-dashed border-[#D8CCBC] hover:border-[#C45E1A] rounded-xl p-3 text-center transition-colors bg-[#FAF6F0]/40">
                    <span className="text-xs font-semibold text-[#C45E1A] block">
                      {imageFile ? 'Cambiar fotografía' : 'Subir foto desde tu dispositivo'}
                    </span>
                    <span className="text-[11px] text-[#7A6050] block mt-0.5">
                      JPG, PNG o WebP (Almacenada en Supabase Storage)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={e => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] bg-white outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    Precio ($ MXN)
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={e => setForm({ ...form, price: e.target.value })}
                    placeholder="ej. 250"
                    className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Ubicación / Comunidad
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="ej. San Jerónimo, Maravatío"
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe cómo se elabora, materiales, origen tradicional..."
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="avail_vendor"
                  checked={form.available}
                  onChange={e => setForm({ ...form, available: e.target.checked })}
                  className="accent-[#C45E1A] w-4 h-4 rounded cursor-pointer"
                />
                <label htmlFor="avail_vendor" className="text-sm font-medium text-[#2D1F12] cursor-pointer">
                  Disponible para compra y entrega inmediata
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#F0E9DF]">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-[#D8CCBC] rounded-xl text-sm text-[#4A3020] hover:bg-[#FAF6F0] cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#C45E1A] text-white rounded-xl text-sm font-bold hover:bg-[#A34D12] cursor-pointer disabled:opacity-50 transition-colors"
                >
                  {isSaving ? 'Guardando...' : editingId ? 'Guardar Cambios' : 'Registrar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminar */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <AlertTriangleIcon className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#2D1F12] mb-2">
              ¿Eliminar este producto?
            </h3>
            <p className="text-xs text-[#7A6050] mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-[#D8CCBC] rounded-xl text-sm text-[#4A3020] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  deleteProduct(confirmDelete);
                  setConfirmDelete(null);
                }}
                className="px-5 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 cursor-pointer"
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
