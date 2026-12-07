import { useEffect, useState } from 'react';
import { MailIcon } from '../../components/Icons';
import { SupabaseService, type ContactMessage } from '../../services/supabaseService';

export default function MensajesContacto() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    SupabaseService.getContactMessages()
      .then(data => {
        if (active) setMessages(data);
      })
      .catch(loadError => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los mensajes de contacto.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Mensajes de contacto</h1>
        <p className="text-sm text-[#7A6050] mt-1">
          Mensajes recibidos desde el formulario público de Origen Vivo.
        </p>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 text-center text-[#7A6050]">
          Cargando mensajes...
        </div>
      ) : error ? null : messages.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center">
          <MailIcon className="w-9 h-9 text-[#C45E1A] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#2D1F12]">Aún no hay mensajes</h2>
          <p className="text-sm text-[#7A6050] mt-2">
            Los mensajes enviados desde el formulario aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map(message => (
            <article
              key={message.id}
              className="bg-white border border-[#D8CCBC] rounded-xl p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-[#2D1F12]">{message.name}</h2>
                  <a
                    href={`mailto:${message.email}`}
                    className="text-sm text-[#A34D12] hover:underline"
                  >
                    {message.email}
                  </a>
                </div>
                <time
                  dateTime={message.createdAt}
                  className="text-xs text-[#7A6050]"
                >
                  {new Date(message.createdAt).toLocaleString('es-MX', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
              </div>
              <p className="mt-4 text-sm text-[#4A3020] whitespace-pre-wrap break-words">
                {message.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
