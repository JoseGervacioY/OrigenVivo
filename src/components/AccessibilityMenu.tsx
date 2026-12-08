import { useEffect, useRef, useState } from 'react';

type AccessibilitySettings = {
  fontScale: number;
  theme: 'light' | 'dark';
  highContrast: boolean;
  reduceMotion: boolean;
};

const STORAGE_KEY = 'origen_vivo_accessibility_v1';
const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontScale: 100,
  theme: 'light',
  highContrast: false,
  reduceMotion: false,
};

function readSettings(): AccessibilitySettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(stored) as Partial<AccessibilitySettings>;
    return {
      fontScale:
        typeof parsed.fontScale === 'number' && parsed.fontScale >= 90 && parsed.fontScale <= 150
          ? parsed.fontScale
          : DEFAULT_SETTINGS.fontScale,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      highContrast: parsed.highContrast === true,
      reduceMotion: parsed.reduceMotion === true,
    };
  } catch (error) {
    console.warn('No se pudieron cargar las preferencias de accesibilidad.', error);
    return DEFAULT_SETTINGS;
  }
}

export default function AccessibilityMenu() {
  const [settings, setSettings] = useState(readSettings);
  const [open, setOpen] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [status, setStatus] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${settings.fontScale}%`;
    root.dataset.accessTheme = settings.theme;
    root.dataset.accessContrast = settings.highContrast ? 'high' : 'normal';
    root.dataset.accessReduceMotion = settings.reduceMotion ? 'true' : 'false';

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('No se pudieron guardar las preferencias de accesibilidad.', error);
    }
  }, [settings]);

  useEffect(() => {
    if (!open) return;

    document.querySelector<HTMLButtonElement>('#accessibility-menu button')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(
    () => () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    },
    []
  );

  const updateFontScale = (change: number) => {
    setSettings(current => ({
      ...current,
      fontScale: Math.min(150, Math.max(90, current.fontScale + change)),
    }));
  };

  const toggleReading = () => {
    if (!('speechSynthesis' in window)) {
      setStatus('La lectura en voz alta no está disponible en este navegador.');
      return;
    }

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      setStatus('Lectura detenida.');
      return;
    }

    const text = document.querySelector('main')?.textContent?.replace(/\s+/g, ' ').trim();
    if (!text) {
      setStatus('No se encontró contenido para leer en esta página.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-MX';
    utterance.onend = () => setIsReading(false);
    utterance.onerror = () => {
      setIsReading(false);
      setStatus('El navegador no pudo reproducir la lectura.');
    };

    setStatus('');
    setIsReading(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[1000]">
      {open && (
        <section
          id="accessibility-menu"
          aria-labelledby="accessibility-title"
          className="absolute bottom-16 right-0 w-[min(22rem,calc(100vw-2rem))] max-h-[75vh] overflow-y-auto bg-white border border-[#D8CCBC] rounded-2xl shadow-xl p-5 text-[#2D1F12]"
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 id="accessibility-title" className="font-display text-lg font-bold">
                Accesibilidad
              </h2>
              <p className="text-xs text-[#7A6050] mt-1">
                Tus preferencias se guardan en este dispositivo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className="rounded-lg px-2 py-1 text-sm font-semibold hover:bg-[#F0E9DF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
              aria-label="Cerrar opciones de accesibilidad"
            >
              Cerrar
            </button>
          </div>

          <div className="border-t border-[#F0E9DF] py-4">
            <h3 className="text-sm font-semibold mb-2">Tamaño del texto</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateFontScale(-10)}
                disabled={settings.fontScale <= 90}
                className="min-w-11 rounded-lg border border-[#D8CCBC] px-3 py-2 font-bold disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
                aria-label="Disminuir tamaño del texto"
              >
                A−
              </button>
              <span className="flex-1 text-center text-sm" aria-live="polite">
                {settings.fontScale}%
              </span>
              <button
                type="button"
                onClick={() => updateFontScale(10)}
                disabled={settings.fontScale >= 150}
                className="min-w-11 rounded-lg border border-[#D8CCBC] px-3 py-2 font-bold disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
                aria-label="Aumentar tamaño del texto"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setSettings(current => ({ ...current, fontScale: 100 }))}
                className="rounded-lg px-2 py-2 text-xs font-semibold text-[#C45E1A] hover:underline"
              >
                Restablecer
              </button>
            </div>
          </div>

          <div className="border-t border-[#F0E9DF] py-4 space-y-3">
            <button
              type="button"
              aria-pressed={settings.theme === 'dark'}
              onClick={() =>
                setSettings(current => ({
                  ...current,
                  theme: current.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
            >
              <span>Tema oscuro</span>
              <span>{settings.theme === 'dark' ? 'Activado' : 'Desactivado'}</span>
            </button>
            <button
              type="button"
              aria-pressed={settings.highContrast}
              onClick={() =>
                setSettings(current => ({ ...current, highContrast: !current.highContrast }))
              }
              className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
            >
              <span>Alto contraste</span>
              <span>{settings.highContrast ? 'Activado' : 'Desactivado'}</span>
            </button>
            <button
              type="button"
              aria-pressed={settings.reduceMotion}
              onClick={() =>
                setSettings(current => ({ ...current, reduceMotion: !current.reduceMotion }))
              }
              className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C45E1A]"
            >
              <span>Reducir animaciones</span>
              <span>{settings.reduceMotion ? 'Activado' : 'Desactivado'}</span>
            </button>
          </div>

          <div className="border-t border-[#F0E9DF] pt-4">
            <button
              type="button"
              onClick={toggleReading}
              className="w-full rounded-lg bg-[#6B3F1F] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#4A3020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C45E1A]"
              aria-pressed={isReading}
            >
              {isReading ? 'Detener lectura en voz alta' : 'Leer contenido en voz alta'}
            </button>
            {status && (
              <p role="status" className="mt-2 text-xs text-[#7A6050]">
                {status}
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-[#7A6050]">
              TalkBack se activa desde la configuración de accesibilidad del dispositivo. Este
              sitio no puede encenderlo, pero ofrece controles compatibles y lectura en voz alta.
            </p>
          </div>
        </section>
      )}

      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="accessibility-menu"
        aria-label={open ? 'Cerrar opciones de accesibilidad' : 'Abrir opciones de accesibilidad'}
        onClick={() => setOpen(current => !current)}
        className="flex items-center gap-2 rounded-full bg-[#2D1F12] px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#4A3020] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C45E1A]"
      >
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="4" r="2" />
          <path d="M4 7h16M12 7v5m0 0-5 8m5-8 5 8M7 12l5-3 5 3" />
        </svg>
        Accesibilidad
      </button>
    </div>
  );
}
