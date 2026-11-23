import { useEffect, useState } from 'react';
import { LeafIcon } from '../components/Icons';
import PasswordField from '../components/PasswordField';
import { supabase } from '../lib/supabase';

type RecoveryStatus = 'checking' | 'ready' | 'invalid' | 'success';

export default function RestablecerPassword({ accessToken }: { accessToken: string | null }) {
  const [status, setStatus] = useState<RecoveryStatus>('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;

      const sessionMatchesLink =
        accessToken
          ? data.session?.access_token === accessToken
          : Boolean(data.session);
      setStatus(!sessionError && sessionMatchesLink ? 'ready' : 'invalid');
    }).catch(() => {
      if (active) setStatus('invalid');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && session) {
        setStatus('ready');
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [accessToken]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }

      await supabase.auth.signOut();
      window.history.replaceState(null, '', window.location.pathname);
      setStatus('success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar la contraseña.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[#FAF6F0]">
      <div className="w-full max-w-md bg-white border border-[#D8CCBC] rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <LeafIcon className="w-10 h-10 text-[#6B3F1F] mx-auto mb-2" />
          <h1 className="font-display text-2xl font-bold text-[#2D1F12]">
            Restablecer contraseña
          </h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Elige una contraseña nueva para tu cuenta.
          </p>
        </div>

        {status === 'checking' && (
          <p className="text-center text-sm text-[#7A6050]">Verificando el enlace...</p>
        )}

        {status === 'invalid' && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl">
            Este enlace no es válido o ya venció. Solicita un nuevo correo de recuperación.
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 text-center">
            <p className="bg-green-50 border border-green-200 text-green-800 text-sm p-3.5 rounded-xl">
              Tu contraseña se actualizó correctamente.
            </p>
            <a
              href="/login"
              className="block w-full bg-[#C45E1A] text-white py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors"
            >
              Volver a iniciar sesión
            </a>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl">
                {error}
              </div>
            )}
            <PasswordField
              label="Nueva contraseña"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
            />
            <PasswordField
              label="Confirmar contraseña"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={setConfirmPassword}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#C45E1A] text-white py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors disabled:opacity-50"
            >
              {loading ? 'Actualizando...' : 'Guardar contraseña'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
