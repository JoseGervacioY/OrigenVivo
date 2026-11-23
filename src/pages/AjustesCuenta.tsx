import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { AlertTriangleIcon, LeafIcon, MailIcon, TrashIcon, UserIcon } from '../components/Icons';

export default function AjustesCuenta() {
  const { user, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-[#2D1F12] mb-3">
            Inicia sesión para ver los ajustes
          </h1>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="bg-[#C45E1A] text-white px-5 py-2.5 rounded-xl font-bold"
          >
            Ir a iniciar sesión
          </button>
        </div>
      </div>
    );
  }

  if (user.role === 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-[#2D1F12]">
            Ajustes de cuenta
          </h1>
          <p className="text-[#7A6050] mt-2">
            La cuenta administrativa principal no puede eliminarse desde esta pantalla.
          </p>
        </div>
      </div>
    );
  }

  async function handleDelete() {
    if (confirmText !== 'ELIMINAR') return;

    setLoading(true);
    setError('');
    const result = await deleteAccount();
    setLoading(false);

    if (!result.success) {
      setError(result.message || 'No se pudo eliminar la cuenta.');
      return;
    }

    navigate('/', { replace: true });
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <LeafIcon className="w-7 h-7 text-[#C45E1A]" />
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">
            Ajustes de cuenta
          </h1>
        </div>
        <p className="text-[#7A6050]">Administra tu perfil y los datos de acceso.</p>
      </div>

      <section className="bg-white border border-[#D8CCBC] rounded-2xl p-6 mb-6">
        <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-5">
          Información de tu cuenta
        </h2>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FAF6F0] flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-[#C45E1A]" />
            </div>
            <div>
              <p className="text-xs text-[#7A6050]">Nombre</p>
              <p className="font-semibold text-[#2D1F12]">{user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FAF6F0] flex items-center justify-center">
              <MailIcon className="w-5 h-5 text-[#C45E1A]" />
            </div>
            <div>
              <p className="text-xs text-[#7A6050]">Correo electrónico</p>
              <p className="font-semibold text-[#2D1F12]">{user.email}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border border-red-200 rounded-2xl p-6">
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangleIcon className="w-8 h-8 text-red-600 flex-shrink-0" />
          <div>
            <h2 className="font-display text-xl font-bold text-red-800">
              Eliminar cuenta
            </h2>
            <p className="text-sm text-[#7A6050] mt-1">
              Esta acción elimina tu perfil, tus datos asociados y tu sesión. No podrá deshacerse.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl mb-4">
            {error}
          </div>
        )}

        <label className="block text-sm font-semibold text-[#4A3020] mb-2">
          Escribe <span className="font-bold">ELIMINAR</span> para confirmar
        </label>
        <input
          value={confirmText}
          onChange={event => setConfirmText(event.target.value.toUpperCase())}
          className="w-full border border-red-200 rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-red-500 mb-4"
        />
        <button
          type="button"
          disabled={loading || confirmText !== 'ELIMINAR'}
          onClick={handleDelete}
          className="flex items-center justify-center gap-2 w-full sm:w-auto bg-red-700 text-white px-5 py-3 rounded-xl font-bold hover:bg-red-800 transition-colors disabled:opacity-50"
        >
          <TrashIcon className="w-4 h-4" />
          {loading ? 'Eliminando cuenta...' : 'Eliminar mi cuenta'}
        </button>
      </section>
    </div>
  );
}
