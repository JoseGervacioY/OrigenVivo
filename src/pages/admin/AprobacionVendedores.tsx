import { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { CheckCircleIcon, ClockIcon, LocationIcon, MailIcon, PhoneIcon, ShieldCheckIcon, TrashIcon, UserIcon, XCircleIcon } from '../../components/Icons';

export default function AprobacionVendedores() {
  const { vendors, pendingVendors, approvedVendors, approveVendor, rejectVendor, deleteVendor, products } = useStore();
  const [filter, setFilter] = useState<'pendiente' | 'aprobado' | 'rechazado'>('pendiente');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [processingVendorId, setProcessingVendorId] = useState<string | null>(null);

  const filteredVendors = vendors.filter(v => (v.vendorStatus || 'pendiente') === filter);

  async function handleApprove(vendorId: string, name: string) {
    setProcessingVendorId(vendorId);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await approveVendor(vendorId);
      setSuccessMessage(`¡Vendedor "${name}" aprobado exitosamente! Sus productos ahora son visibles.`);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo aprobar al vendedor.');
    } finally {
      setProcessingVendorId(null);
    }
  }

  async function handleReject(vendorId: string, name: string) {
    setProcessingVendorId(vendorId);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await rejectVendor(vendorId);
      setSuccessMessage(`Solicitud de "${name}" rechazada.`);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo actualizar el estado del vendedor.');
    } finally {
      setProcessingVendorId(null);
    }
  }

  async function handleDelete(vendorId: string, name: string) {
    if (!window.confirm(`¿Eliminar definitivamente la cuenta de ${name}? Se borrarán su perfil y acceso a Origen Vivo. Esta acción no se puede deshacer.`)) {
      return;
    }

    setProcessingVendorId(vendorId);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await deleteVendor(vendorId);
      setSuccessMessage(`La cuenta de "${name}" fue eliminada.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo eliminar la cuenta.');
    } finally {
      setProcessingVendorId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">
            Aprobación y Control de Vendedores
          </h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Revisa las solicitudes de artesanos y productores locales de Maravatío antes de habilitar su catálogo.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm p-4 rounded-xl mb-6 flex items-center gap-2 shadow-sm">
          <CheckCircleIcon className="w-5 h-5 flex-shrink-0 text-green-600" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-xl mb-6">
          {errorMessage}
        </div>
      )}

      {/* Tabs de Filtro */}
      <div className="flex gap-2 p-1 bg-white border border-[#D8CCBC] rounded-xl mb-6 w-fit shadow-sm">
        <button
          onClick={() => setFilter('pendiente')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            filter === 'pendiente'
              ? 'bg-[#C45E1A] text-white shadow-sm'
              : 'text-[#4A3020] hover:bg-[#FAF6F0]'
          }`}
        >
          <ClockIcon className="w-4 h-4" />
          <span>Pendientes de Aprobación</span>
          {pendingVendors.length > 0 && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              filter === 'pendiente' ? 'bg-white text-[#C45E1A]' : 'bg-amber-100 text-amber-800'
            }`}>
              {pendingVendors.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setFilter('aprobado')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            filter === 'aprobado'
              ? 'bg-[#C45E1A] text-white shadow-sm'
              : 'text-[#4A3020] hover:bg-[#FAF6F0]'
          }`}
        >
          <ShieldCheckIcon className="w-4 h-4" />
          <span>Aprobados / Activos ({approvedVendors.length})</span>
        </button>

        <button
          onClick={() => setFilter('rechazado')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            filter === 'rechazado'
              ? 'bg-[#C45E1A] text-white shadow-sm'
              : 'text-[#4A3020] hover:bg-[#FAF6F0]'
          }`}
        >
          <XCircleIcon className="w-4 h-4" />
          <span>Rechazados ({vendors.filter(v => v.vendorStatus === 'rechazado').length})</span>
        </button>
      </div>

      {/* Listado */}
      {filteredVendors.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center shadow-sm max-w-xl mx-auto my-6">
          <p className="font-display text-lg font-semibold text-[#2D1F12] mb-1">
            No hay vendedores en este estado
          </p>
          <p className="text-sm text-[#7A6050]">
            {filter === 'pendiente'
              ? 'Todas las solicitudes han sido revisadas. No hay productores pendientes por autorizar.'
              : 'No hay registros en esta sección actualmente.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredVendors.map(vendor => {
            const vendorProducts = products.filter(p => p.producerId === vendor.id);
            const status = vendor.vendorStatus || 'pendiente';

            return (
              <div
                key={vendor.id}
                className="bg-white border border-[#D8CCBC] rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display font-bold text-xl text-[#2D1F12]">
                      {vendor.businessName || vendor.name}
                    </h3>

                    {status === 'pendiente' && (
                      <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
                        <ClockIcon className="w-3.5 h-3.5" />
                        Pendiente de Revisión
                      </span>
                    )}

                    {status === 'aprobado' && (
                      <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-800 font-semibold">
                        <ShieldCheckIcon className="w-3.5 h-3.5" />
                        Aprobado y Activo
                      </span>
                    )}

                    {status === 'rechazado' && (
                      <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-100 text-red-800 font-semibold">
                        <XCircleIcon className="w-3.5 h-3.5" />
                        Rechazado
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#C45E1A] font-semibold">
                    {vendor.producerType || 'Artesano / Productor'}
                  </p>

                  <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-[#7A6050] pt-1">
                    <span className="flex items-center gap-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                      Titular: <strong>{vendor.name}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <LocationIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                      Localidad: <strong>{vendor.community || 'Maravatío'}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MailIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                      {vendor.email}
                    </span>
                    {vendor.phone && (
                      <span className="flex items-center gap-1.5">
                        <PhoneIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                        {vendor.phone}
                      </span>
                    )}
                  </div>

                  {vendor.description && (
                    <p className="text-xs text-[#4A3020] bg-[#FAF6F0] p-3 rounded-lg mt-2 leading-relaxed">
                      "{vendor.description}"
                    </p>
                  )}

                  <p className="text-[11px] text-[#A39080] pt-1">
                    Productos registrados: <strong>{vendorProducts.length}</strong> · Solicitado:{' '}
                    {new Date(vendor.createdAt).toLocaleDateString('es-MX')}
                  </p>
                </div>

                {/* Acciones de Aprobación */}
                <div className="flex flex-wrap items-center gap-3 self-end lg:self-center border-t lg:border-0 pt-3 lg:pt-0 w-full lg:w-auto justify-end">
                  {status === 'pendiente' && (
                    <>
                      <button
                        disabled={processingVendorId === vendor.id}
                        onClick={() => handleApprove(vendor.id, vendor.name)}
                        className="bg-green-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-green-700 transition-colors shadow-sm inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                        <span>{processingVendorId === vendor.id ? 'Actualizando...' : 'Aprobar Vendedor'}</span>
                      </button>

                      <button
                        disabled={processingVendorId === vendor.id}
                        onClick={() => handleReject(vendor.id, vendor.name)}
                        className="border border-red-300 text-red-600 hover:bg-red-50 px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <XCircleIcon className="w-4 h-4" />
                        <span>Rechazar</span>
                      </button>
                    </>
                  )}

                  {status === 'aprobado' && (
                    <button
                      disabled={processingVendorId === vendor.id}
                      onClick={() => handleReject(vendor.id, vendor.name)}
                      className="border border-amber-300 text-amber-700 hover:bg-amber-50 px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      Pausar / Suspender
                    </button>
                  )}

                  {status === 'rechazado' && (
                    <button
                      disabled={processingVendorId === vendor.id}
                      onClick={() => handleApprove(vendor.id, vendor.name)}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      Reconsiderar y Aprobar
                    </button>
                  )}

                  <button
                    disabled={processingVendorId === vendor.id}
                    onClick={() => handleDelete(vendor.id, vendor.name)}
                    className="text-[#7A6050] hover:text-red-600 p-2 text-xs transition-colors disabled:opacity-50"
                    title="Eliminar usuario"
                    aria-label={`Eliminar cuenta de ${vendor.name}`}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
