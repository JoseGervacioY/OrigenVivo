import { useState } from 'react';
import { useNavigate } from 'react-router';
import { AlertCircleIcon, LeafIcon } from '../../components/Icons';
import PasswordField from '../../components/PasswordField';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [step, setStep] = useState<'login' | '2fa'>('login');
  const [code2fa, setCode2fa] = useState('');
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Por favor completa todos los campos.');
      return;
    }
    if (form.email === 'admin@origenvivo.mx' && form.password === 'admin123') {
      setError('');
      setStep('2fa');
    } else {
      setError('Correo o contraseña incorrectos. Intenta de nuevo.');
    }
  }

  function handle2FA(e: React.FormEvent) {
    e.preventDefault();
    if (code2fa === '123456') {
      navigate('/admin');
    } else {
      setError('Código incorrecto. Intenta de nuevo.');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <LeafIcon className="w-12 h-12 text-[#6B3F1F] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#2D1F12] mt-2">Origen Vivo</h1>
          <p className="text-[#7A6050] text-sm">Panel administrativo</p>
        </div>

        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 shadow-sm">
          {step === 'login' && !showForgot && (
            <>
              <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-6 text-center">Iniciar sesión</h2>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm flex items-center gap-2">
                  <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="Correo administrativo"
                    className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  />
                </div>
                <PasswordField
                  label="Contraseña"
                  required
                  value={form.password}
                  onChange={password => setForm({ ...form, password })}
                />
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setShowForgot(true)}
                    className="text-xs text-[#C45E1A] hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#C45E1A] text-white py-3 rounded-lg font-semibold hover:bg-[#A34D12] transition-colors"
                >
                  Iniciar sesión
                </button>
              </form>
            </>
          )}

          {step === '2fa' && (
            <>
              <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-2 text-center">
                Verificación en dos pasos
              </h2>
              <p className="text-xs text-[#7A6050] text-center mb-6">
                Ingresa el código enviado a tu correo o app de autenticación.
              </p>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm flex items-center gap-2">
                  <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <form onSubmit={handle2FA} className="space-y-4">
                <div>
                  <input
                    type="text"
                    maxLength={6}
                    value={code2fa}
                    onChange={e => setCode2fa(e.target.value)}
                    placeholder="123456"
                    className="w-full border border-[#D8CCBC] rounded-lg px-3 py-3 text-center text-2xl tracking-widest text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#C45E1A] text-white py-3 rounded-lg font-semibold hover:bg-[#A34D12] transition-colors"
                >
                  Verificar y entrar
                </button>
                <button
                  type="button"
                  onClick={() => setStep('login')}
                  className="w-full text-xs text-[#7A6050] hover:underline text-center block"
                >
                  ← Volver al login
                </button>
              </form>
            </>
          )}

          {showForgot && (
            <>
              <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-2 text-center">
                Recuperar contraseña
              </h2>
              <p className="text-xs text-[#7A6050] text-center mb-6">
                Ingresa tu correo y te enviaremos instrucciones.
              </p>
              <form onSubmit={e => { e.preventDefault(); setShowForgot(false); }} className="space-y-4">
                <div>
                  <input
                    type="email"
                    placeholder="tu@correo.mx"
                    className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#C45E1A] text-white py-3 rounded-lg font-semibold hover:bg-[#A34D12] transition-colors"
                >
                  Enviar instrucciones
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="w-full text-xs text-[#7A6050] hover:underline text-center block"
                >
                  ← Volver
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
