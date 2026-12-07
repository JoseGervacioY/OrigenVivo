import { useState } from 'react';
import { AlertCircleIcon, CheckCircleIcon, LocationIcon, MailIcon, PhoneIcon } from '../components/Icons';
import { SupabaseService } from '../services/supabaseService';

export default function Contacto() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Por favor completa todos los campos.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    setError('');
    setSending(true);
    try {
      await SupabaseService.submitContactMessage(form);
      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'No se pudo guardar el mensaje. Inténtalo nuevamente.'
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl font-bold text-[#2D1F12] mb-2">Contacto</h1>
      <p className="text-[#7A6050] mb-10">¿Tienes preguntas o quieres unirte a Origen Vivo? Escríbenos.</p>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Form */}
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8">
          {sent ? (
            <div className="text-center py-10">
              <CheckCircleIcon className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">¡Mensaje guardado!</h2>
              <p className="text-[#7A6050]">
                El equipo de Origen Vivo podrá consultarlo desde el panel administrativo.
              </p>
              <button
                onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }}
                className="mt-6 border border-[#D8CCBC] text-[#4A3020] px-6 py-2 rounded-lg hover:bg-[#E8DDD0] transition-colors font-medium"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-6">Envíanos un mensaje</h2>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm flex items-center gap-2">
                  <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="mb-5">
                <label className="block font-semibold text-[#2D1F12] mb-1.5">Tu nombre</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Nombre completo"
                  maxLength={120}
                  disabled={sending}
                  className="w-full border border-[#D8CCBC] rounded-lg px-4 py-3 text-[#2D1F12] focus:outline-none focus:ring-2 focus:ring-[#C45E1A] text-base"
                />
              </div>
              <div className="mb-5">
                <label className="block font-semibold text-[#2D1F12] mb-1.5">Correo electrónico</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="tu@correo.com"
                  maxLength={320}
                  disabled={sending}
                  className="w-full border border-[#D8CCBC] rounded-lg px-4 py-3 text-[#2D1F12] focus:outline-none focus:ring-2 focus:ring-[#C45E1A] text-base"
                />
              </div>
              <div className="mb-6">
                <label className="block font-semibold text-[#2D1F12] mb-1.5">Mensaje</label>
                <textarea
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  placeholder="Escribe tu mensaje aquí..."
                  rows={5}
                  maxLength={5000}
                  disabled={sending}
                  className="w-full border border-[#D8CCBC] rounded-lg px-4 py-3 text-[#2D1F12] focus:outline-none focus:ring-2 focus:ring-[#C45E1A] resize-none text-base"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full bg-[#C45E1A] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#A34D12] transition-colors disabled:opacity-60 disabled:cursor-wait"
              >
                {sending ? 'Guardando mensaje...' : 'Enviar mensaje'}
              </button>
            </form>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div className="bg-[#F0E9DF] rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold text-[#2D1F12] mb-4">Información de contacto</h3>
            <ul className="space-y-4">
              {[
                { icon: LocationIcon, label: 'Ubicación', value: 'Maravatío, Michoacán, México' },
                { icon: MailIcon, label: 'Correo', value: 'hola@origenvivo.mx' },
                { icon: PhoneIcon, label: 'Teléfono', value: '+52 443 000 0000' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-white border border-[#D8CCBC] flex items-center justify-center text-[#C45E1A] flex-shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#2D1F12] text-sm">{item.label}</p>
                      <p className="text-[#4A3020] text-sm mt-0.5">{item.value}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bg-[#6B3F1F] text-white rounded-2xl p-6">
            <h3 className="font-display text-xl font-bold mb-2">¿Eres productor?</h3>
            <p className="text-[#D8CCBC] text-sm leading-relaxed">
              Si quieres registrar tus productos en Origen Vivo, escríbenos indicando tu nombre, tipo de productor y comunidad. Te contactaremos a la brevedad.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
