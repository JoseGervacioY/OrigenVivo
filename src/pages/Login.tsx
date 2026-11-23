import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { AlertCircleIcon, LeafIcon, LogInIcon } from '../components/Icons';
import PasswordField from '../components/PasswordField';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState('');
  const [recoveryError, setRecoveryError] = useState('');

  // Mensaje si venía de un redireccionamiento
  const stateMessage = (location.state as { message?: string })?.message;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }

    setLoading(true);
    setError('');

    const res = await login(email, password);
    setLoading(false);

    if (!res.success) {
      setError(res.message || 'Error al iniciar sesión.');
      return;
    }

    // Redirigir según el rol
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'admin@origenvivo.mx') {
      navigate('/admin');
    } else {
      navigate('/catalogo');
    }
  }

  async function handleRecovery(e: React.FormEvent) {
    e.preventDefault();
    setRecoveryError('');
    setRecoveryMessage('');

    if (!recoveryEmail.trim()) {
      setRecoveryError('Ingresa tu correo electrónico.');
      return;
    }

    if (!isSupabaseConfigured) {
      setRecoveryError('La recuperación de contraseña no está disponible porque Supabase no está configurado.');
      return;
    }

    setRecoveryLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        recoveryEmail.trim().toLowerCase(),
        { redirectTo: `${window.location.origin}/` }
      );

      if (resetError) {
        setRecoveryError(resetError.message);
        return;
      }

      setRecoveryMessage('Revisa tu correo. Te enviamos un enlace para cambiar tu contraseña.');
    } catch (err: unknown) {
      setRecoveryError(
        err instanceof Error ? err.message : 'No se pudo enviar el correo de recuperación.'
      );
    } finally {
      setRecoveryLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 bg-[#FAF6F0]">
      <div className="w-full max-w-md bg-white border border-[#D8CCBC] rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <LeafIcon className="w-10 h-10 text-[#6B3F1F] mx-auto mb-2" />
          <h1 className="font-display text-2xl font-bold text-[#2D1F12]">Iniciar Sesión</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Accede a tu cuenta de cliente, productor o administración
          </p>
        </div>

        {stateMessage && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm p-3.5 rounded-xl mb-5">
            {stateMessage}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl mb-5 flex items-center gap-2">
            <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-[#4A3020] mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
            />
          </div>

          <PasswordField
            label="Contraseña"
            required
            value={password}
            onChange={setPassword}
          />

          <div className="text-right">
            <button
              type="button"
              onClick={() => {
                setRecoveryEmail(email);
                setRecoveryError('');
                setRecoveryMessage('');
                setShowForgot(value => !value);
              }}
              className="text-sm text-[#C45E1A] font-semibold hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#C45E1A] text-white py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            <LogInIcon className="w-4 h-4" />
            <span>{loading ? 'Iniciando sesión...' : 'Ingresar'}</span>
          </button>
        </form>

        {showForgot && (
          <form onSubmit={handleRecovery} className="mt-5 border-t border-[#E5DCCF] pt-5 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#2D1F12]">
                Recuperar contraseña
              </h2>
              <p className="text-sm text-[#7A6050] mt-1">
                Ingresa tu correo y te enviaremos un enlace seguro.
              </p>
            </div>

            {recoveryError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl">
                {recoveryError}
              </div>
            )}
            {recoveryMessage && (
              <div className="bg-green-50 border border-green-200 text-green-800 text-sm p-3.5 rounded-xl">
                {recoveryMessage}
              </div>
            )}

            <input
              type="email"
              required
              value={recoveryEmail}
              onChange={e => setRecoveryEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
            />
            <button
              type="submit"
              disabled={recoveryLoading}
              className="w-full bg-[#C45E1A] text-white py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors disabled:opacity-50"
            >
              {recoveryLoading ? 'Enviando...' : 'Enviar enlace de recuperación'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#7A6050]">
          ¿Aún no tienes cuenta?{' '}
          <Link to="/registro" className="text-[#C45E1A] font-semibold hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
