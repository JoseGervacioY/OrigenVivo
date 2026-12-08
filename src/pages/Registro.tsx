import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Turnstile } from '@marsidev/react-turnstile';
import type { TurnstileInstance } from '@marsidev/react-turnstile';
import { useAuth } from '../context/AuthContext';
import { AlertCircleIcon, LeafIcon, StoreIcon, UserIcon } from '../components/Icons';
import PasswordField from '../components/PasswordField';
import type { UserRole, VendorLocationType } from '../types';
import MapLocationPicker from '../components/MapLocationPicker';
import { geocodeAddress, type Coordinates } from '../lib/geoapify';
import { isSupabaseConfigured } from '../lib/supabase';
import { isStrongPassword, PASSWORD_REQUIREMENTS } from '../lib/passwordPolicy';

const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';

export default function Registro() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  const [role, setRole] = useState<UserRole>('cliente');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Campos específicos de vendedor
  const [businessName, setBusinessName] = useState('');
  const [producerType, setProducerType] = useState('');
  const [community, setCommunity] = useState('');
  const [vendorLocationType, setVendorLocationType] = useState<VendorLocationType | ''>('');
  const [vendorLocationDescription, setVendorLocationDescription] = useState('');
  const [address, setAddress] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<Coordinates | null>(null);
  const [description, setDescription] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');

  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  useEffect(() => {
    if (!profilePhoto) {
      setProfilePhotoPreview('');
      return;
    }

    const previewUrl = URL.createObjectURL(profilePhoto);
    setProfilePhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [profilePhoto]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isStrongPassword(password)) {
      setError('La contraseña debe cumplir todos los requisitos que aparecen debajo del campo.');
      return;
    }

    if (isSupabaseConfigured && !turnstileSiteKey) {
      setError('Falta configurar la clave pública de Turnstile para habilitar el registro.');
      return;
    }

    if (isSupabaseConfigured && !captchaToken) {
      setError('Completa la verificación CAPTCHA antes de registrarte.');
      return;
    }

    if (
      !name.trim() ||
      !email.trim() ||
      !password.trim() ||
      !phone.trim() ||
      (role === 'vendedor' &&
        (!businessName.trim() ||
          !producerType ||
          !community.trim() ||
        !vendorLocationType ||
        (vendorLocationType === 'ambulante' &&
          (!vendorLocationDescription.trim() || vendorLocationDescription.trim().length > 300)) ||
        (vendorLocationType === 'local_fisico' && !address.trim()) ||
          !description.trim() ||
          !profilePhoto))
    ) {
      setError('Completa todos los campos obligatorios para crear tu cuenta.');
      return;
    }

    setLoading(true);
    setError('');
    setCaptchaError('');

    try {
      const coordinates =
        role === 'vendedor' && vendorLocationType === 'local_fisico'
          ? selectedLocation || await geocodeAddress(`${address.trim()}, ${community.trim()}`)
          : undefined;
      const res = await register({
        name,
        email,
        password,
        role,
        phone,
        businessName: role === 'vendedor' ? businessName : undefined,
        producerType: role === 'vendedor' ? producerType : undefined,
        community: role === 'vendedor' ? community : undefined,
        vendorLocationType: role === 'vendedor' ? vendorLocationType || undefined : undefined,
        vendorLocationDescription:
          role === 'vendedor' && vendorLocationType === 'ambulante'
            ? vendorLocationDescription.trim()
            : undefined,
        address: role === 'vendedor' && vendorLocationType === 'local_fisico' ? address.trim() : undefined,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
        description: role === 'vendedor' ? description : undefined,
        profilePhoto: role === 'vendedor' ? profilePhoto || undefined : undefined,
        captchaToken: isSupabaseConfigured ? captchaToken : undefined,
      });

      if (res.confirmationRequired) {
        setSuccessMessage(res.message || 'Revisa tu correo para confirmar el registro.');
        return;
      }

      if (!res.success) {
        setError(res.message || 'Error al registrar la cuenta.');
        return;
      }

      if (role === 'vendedor') {
        navigate('/vendedor/productos');
      } else {
        navigate('/catalogo');
      }
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'No se pudo verificar la ubicación del local.'
      );
    } finally {
      setLoading(false);
      if (captchaToken) {
        setCaptchaToken('');
        turnstileRef.current?.reset();
      }
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 bg-[#FAF6F0]">
      <div className="w-full max-w-xl bg-white border border-[#D8CCBC] rounded-2xl p-8 shadow-sm">
        <div className="text-center mb-8">
          <LeafIcon className="w-10 h-10 text-[#6B3F1F] mx-auto mb-2" />
          <h1 className="font-display text-2xl font-bold text-[#2D1F12]">Crear Cuenta</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Elige tu tipo de perfil para comenzar en Origen Vivo
          </p>
        </div>

        {/* Selector de Rol */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole('cliente')}
            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
              role === 'cliente'
                ? 'border-[#C45E1A] bg-amber-50/50 ring-2 ring-[#C45E1A]'
                : 'border-[#D8CCBC] hover:border-[#C45E1A]/60'
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#E8DDD0] flex items-center justify-center text-[#6B3F1F] mb-2">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[#2D1F12]">Comprador / Cliente</p>
              <p className="text-xs text-[#7A6050] mt-0.5">Explora y agrega productos a tu carrito</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole('vendedor')}
            className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
              role === 'vendedor'
                ? 'border-[#C45E1A] bg-amber-50/50 ring-2 ring-[#C45E1A]'
                : 'border-[#D8CCBC] hover:border-[#C45E1A]/60'
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#E8DDD0] flex items-center justify-center text-[#6B3F1F] mb-2">
              <StoreIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-[#2D1F12]">Productor / Vendedor</p>
              <p className="text-xs text-[#7A6050] mt-0.5">Publica y administra tus productos</p>
            </div>
          </button>
        </div>

        {role === 'vendedor' && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs p-3.5 rounded-xl mb-6 leading-relaxed">
            <span className="font-semibold">Nota de aprobación:</span> Como productor, tu solicitud será enviada al panel del administrador para su validación. Una vez aprobada tu cuenta, tus productos aparecerán en el catálogo público.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3.5 rounded-xl mb-5 flex items-center gap-2">
            <AlertCircleIcon className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-800 text-sm p-3.5 rounded-xl mb-5">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                Tu nombre completo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="ej. María González"
                className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                Teléfono de contacto *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+52 443..."
                className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                Correo electrónico *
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
            <div>
              <PasswordField
                label="Contraseña *"
                required
                minLength={10}
                autoComplete="new-password"
                value={password}
                onChange={setPassword}
                placeholder="Crea una contraseña segura"
              />
              <ul className="mt-2 space-y-1 text-xs" aria-live="polite">
                {PASSWORD_REQUIREMENTS.map(requirement => {
                  const met = requirement.test(password);
                  return (
                    <li
                      key={requirement.id}
                      className={met ? 'text-green-700' : 'text-[#7A6050]'}
                    >
                      <span aria-hidden="true" className="mr-1">
                        {met ? '✓' : '•'}
                      </span>
                      {requirement.label}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Campos específicos de vendedor */}
          {role === 'vendedor' && (
            <div className="pt-3 border-t border-[#F0E9DF] space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    Nombre del taller o marca *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    placeholder="ej. Taller Textil Maravatío"
                    className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    Oficio o tipo de productor *
                  </label>
                  <select
                    required
                    value={producerType}
                    onChange={e => setProducerType(e.target.value)}
                    className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] bg-white outline-none focus:ring-2 focus:ring-[#C45E1A]"
                  >
                    <option value="">Selecciona tu oficio</option>
                    <option value="Artesana / Artesano">Artesana / Artesano</option>
                    <option value="Agricultor / Campesino">Agricultor / Campesino</option>
                    <option value="Productor de Alimentos">Productor de Alimentos</option>
                    <option value="Alfarero">Alfarero</option>
                    <option value="Otro productor local">Otro productor local</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Comunidad o Localidad en Maravatío *
                </label>
                <input
                  type="text"
                  required
                  value={community}
                  onChange={e => setCommunity(e.target.value)}
                  placeholder="ej. San Jerónimo, El Malpaís, Maravatío Centro"
                  className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  ¿Cómo vendes tus productos? *
                </label>
                <select
                  required
                  value={vendorLocationType}
                  onChange={e => {
                    const value = e.target.value;
                    setVendorLocationType(
                      value === 'local_fisico' || value === 'ambulante' ? value : ''
                    );
                    setSelectedLocation(null);
                    setAddress('');
                    setVendorLocationDescription('');
                  }}
                  className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] bg-white outline-none focus:ring-2 focus:ring-[#C45E1A]"
                >
                  <option value="">Selecciona el tipo de ubicación</option>
                  <option value="local_fisico">Tengo un local físico</option>
                  <option value="ambulante">Soy puesto ambulante</option>
                </select>
              </div>

              {vendorLocationType === 'local_fisico' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                      Dirección exacta de tu local *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={event => {
                        setAddress(event.target.value);
                        setSelectedLocation(null);
                      }}
                      placeholder="Calle, número, colonia y código postal"
                      className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                    />
                    <p className="text-xs text-[#7A6050] mt-1.5">
                      Esta dirección será pública en el mapa. No uses una dirección particular si no deseas hacerla pública.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#4A3020] mb-2">
                      Marca la ubicación de tu local en el minimapa
                    </label>
                    <MapLocationPicker
                      selectedLocation={selectedLocation}
                      onSelectLocation={(coordinates, selectedAddress) => {
                        setSelectedLocation(coordinates);
                        if (selectedAddress !== undefined) {
                          setAddress(selectedAddress);
                        }
                      }}
                    />
                  </div>
                </>
              )}

              {vendorLocationType === 'ambulante' && (
                <div>
                  <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                    ¿Dónde sueles instalarte o dónde estarás? *
                  </label>
                  <textarea
                    required
                    rows={2}
                    maxLength={300}
                    value={vendorLocationDescription}
                    onChange={event => setVendorLocationDescription(event.target.value)}
                    placeholder="Ej. Plaza del Pan, a un lado de la iglesia."
                    className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A] resize-y"
                  />
                  <p className="text-xs text-[#7A6050] mt-1.5">
                    Esta referencia será pública y podrás cambiarla desde Ajustes de cuenta cuando te muevas.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Breve descripción de tus productos o trayectoria *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Cuéntanos un poco sobre cómo elaboras tus productos tradicionales..."
                  className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#4A3020] mb-1">
                  Foto de perfil *
                </label>
                <p className="text-xs text-[#7A6050] mb-2">
                  JPG, PNG o WebP (máximo 5 MB).
                </p>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  onChange={event => {
                    const file = event.target.files?.[0] || null;
                    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                      setError('Formato no compatible. Usa una imagen JPG, PNG o WebP.');
                      event.target.value = '';
                      return;
                    }
                    if (file && file.size > 5 * 1024 * 1024) {
                      setError('La foto debe pesar menos de 5 MB.');
                      event.target.value = '';
                      return;
                    }
                    setError('');
                    setProfilePhoto(file);
                  }}
                  className="w-full border border-[#D8CCBC] rounded-lg px-3.5 py-2.5 text-sm text-[#4A3020] file:mr-3 file:border-0 file:bg-[#E8DDD0] file:px-3 file:py-1.5 file:rounded-md file:font-semibold"
                />
                {profilePhotoPreview && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={profilePhotoPreview}
                      alt="Vista previa de la foto de perfil"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#E8DDD0]"
                    />
                    <button
                      type="button"
                      onClick={() => setProfilePhoto(null)}
                      className="text-sm text-red-700 font-semibold hover:underline"
                    >
                      Quitar foto
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {isSupabaseConfigured && (
            <div className="border-t border-[#F0E9DF] pt-4">
              <p className="text-sm font-semibold text-[#4A3020] mb-2">
                Verificación de seguridad *
              </p>
              {turnstileSiteKey ? (
                <Turnstile
                  ref={turnstileRef}
                  siteKey={turnstileSiteKey}
                  onSuccess={token => {
                    setCaptchaToken(token);
                    setCaptchaError('');
                  }}
                  onExpire={() => {
                    setCaptchaToken('');
                    setCaptchaError('La verificación expiró. Complétala de nuevo.');
                  }}
                  onError={() => {
                    setCaptchaToken('');
                    setCaptchaError('No se pudo cargar Turnstile. Revisa tu conexión e inténtalo de nuevo.');
                  }}
                />
              ) : (
                <p role="alert" className="text-sm text-red-700">
                  CAPTCHA no configurado. Agrega VITE_TURNSTILE_SITE_KEY en las variables de entorno.
                </p>
              )}
              {captchaError && (
                <p role="alert" className="text-sm text-red-700 mt-2">
                  {captchaError}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#C45E1A] text-white py-3.5 rounded-xl font-bold hover:bg-[#A34D12] transition-colors mt-4 disabled:opacity-50"
          >
            {loading
              ? role === 'vendedor' && vendorLocationType === 'local_fisico'
                ? 'Verificando dirección...'
                : 'Creando cuenta...'
              : role === 'vendedor'
              ? 'Enviar solicitud de productor'
              : 'Registrarme como cliente'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#7A6050]">
          ¿Ya tienes una cuenta registrada?{' '}
          <Link to="/login" className="text-[#C45E1A] font-semibold hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
