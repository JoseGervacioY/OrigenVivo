import { useState } from 'react';
import { producers as initialProducers } from '../../data';
import type { Producer } from '../../data';
import { AlertTriangleIcon, LocationIcon } from '../../components/Icons';

export default function GestionProductores() {
  const [items, setItems] = useState<Producer[]>(initialProducers);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', type: '', community: '', description: '' });
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function startEdit(p: Producer) {
    setForm({ name: p.name, type: p.type, community: p.community, description: p.description });
    setEditingId(p.id);
    setShowForm(true);
  }

  function handleSave() {
    if (!form.name.trim()) return;
    if (editingId) {
      setItems(items.map(p => p.id === editingId ? { ...p, ...form } : p));
    } else {
      const newProducer: Producer = {
        id: `p${Date.now()}`,
        name: form.name,
        type: form.type,
        community: form.community,
        description: form.description,
        image: 'photo-1507003211169-0a1dd7228f2d',
        phone: '+52 443 000 0000',
        email: 'contacto@origenvivo.mx',
      };
      setItems([...items, newProducer]);
    }
    setShowForm(false);
    setEditingId(null);
    setForm({ name: '', type: '', community: '', description: '' });
  }

  function handleDelete(id: string) {
    setItems(items.filter(p => p.id !== id));
    setConfirmDelete(null);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Gestión de Productores</h1>
          <p className="text-[#7A6050] mt-1">{items.length} productores registrados</p>
        </div>
        <button
          onClick={() => {
            setForm({ name: '', type: '', community: '', description: '' });
            setEditingId(null);
            setShowForm(true);
          }}
          className="bg-[#C45E1A] text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#A34D12] transition-colors"
        >
          + Agregar productor
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-4">
              {editingId ? 'Editar productor' : 'Nuevo productor'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">Nombre</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="ej. Artesano local"
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">Tipo de productor</label>
                <input
                  type="text"
                  placeholder="ej. Artesana, Agricultor..."
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">Comunidad o localidad</label>
                <input
                  type="text"
                  placeholder="ej. San Jerónimo, Maravatío"
                  value={form.community}
                  onChange={e => setForm({ ...form, community: e.target.value })}
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">Descripción</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Historia o técnicas empleadas..."
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-[#D8CCBC] rounded-lg text-sm text-[#4A3020] hover:bg-[#FAF6F0]"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-[#C45E1A] text-white rounded-lg text-sm font-semibold hover:bg-[#A34D12]"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl text-center">
            <AlertTriangleIcon className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="font-display text-lg font-bold text-[#2D1F12] mb-2">¿Eliminar este productor?</h3>
            <p className="text-sm text-[#7A6050] mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-[#D8CCBC] rounded-lg text-sm text-[#4A3020] hover:bg-[#FAF6F0]"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="px-5 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-xl p-12 text-center shadow-sm">
          <p className="font-medium text-base text-[#4A3020]">No hay productores registrados</p>
          <p className="text-xs text-[#7A6050] mt-1">
            Usa el botón superior "+ Agregar productor" para comenzar a registrar artesanos o agricultores.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(p => (
            <div key={p.id} className="bg-white border border-[#D8CCBC] rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <img
                    src={`https://images.unsplash.com/${p.image}?w=80&h=80&fit=crop&auto=format`}
                    alt={p.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-[#E8DDD0]"
                  />
                  <div>
                    <h3 className="font-display font-semibold text-[#2D1F12]">{p.name}</h3>
                    <p className="text-xs text-[#C45E1A] font-medium">{p.type}</p>
                    <p className="text-xs text-[#7A6050] flex items-center gap-1 mt-0.5">
                      <LocationIcon className="w-3 h-3 text-[#C45E1A]" />
                      <span>{p.community}</span>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4A3020] line-clamp-2 mb-4">{p.description}</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F0E9DF]">
                <button
                  onClick={() => startEdit(p)}
                  className="text-xs text-[#4A3020] hover:text-[#C45E1A] px-2 py-1 rounded hover:bg-[#FAF6F0] font-medium"
                >
                  Editar
                </button>
                <button
                  onClick={() => setConfirmDelete(p.id)}
                  className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 font-medium"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
