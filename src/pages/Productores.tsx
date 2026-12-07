import { Link } from 'react-router';
import { useStore } from '../context/StoreContext';
import { LocationIcon, UsersIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function Productores() {
  const { approvedVendors, getProductsByProducer } = useStore();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-4xl font-bold text-[#2D1F12] mb-2">Conoce a nuestros productores</h1>
      <p className="text-[#7A6050] mb-10">Personas reales de Maravatío que hacen posible esta comunidad.</p>

      {approvedVendors.length > 0 ? (
        <div className="grid md:grid-cols-2 gap-6">
          {approvedVendors.map(producer => {
            const count = getProductsByProducer(producer.id).length;
            return (
              <div key={producer.id} className="bg-white border border-[#D8CCBC] rounded-xl p-6 flex gap-5 hover:shadow-lg transition-shadow">
                {producer.image && (
                  <img
                    src={getImageUrl(producer.image, 120, 120)}
                    alt={producer.businessName || producer.name}
                    className="w-24 h-24 rounded-full object-cover border-4 border-[#E8DDD0] flex-shrink-0"
                  />
                )}
                <div className="flex-1">
                  <h2 className="font-display text-xl font-bold text-[#2D1F12]">{producer.businessName || producer.name}</h2>
                  <p className="text-[#C45E1A] font-semibold text-sm">{producer.producerType || 'Artesano / Productor'}</p>
                  <p className="text-xs text-[#7A6050] mt-1 flex items-center gap-1">
                    <LocationIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
                    <span>
                      {producer.vendorLocationType === 'local_fisico'
                        ? `Local físico · ${producer.community || 'Maravatío'}`
                        : producer.vendorLocationType === 'ambulante'
                        ? `Puesto ambulante · ${producer.community || 'Maravatío'}`
                        : producer.community || 'Maravatío'}
                    </span>
                  </p>
                  {producer.vendorLocationType === 'ambulante' && producer.vendorLocationDescription && (
                    <p className="text-xs text-[#4A3020] mt-1">
                      Referencia: {producer.vendorLocationDescription}
                    </p>
                  )}
                  <p className="text-sm text-[#4A3020] mt-2 leading-relaxed line-clamp-2">
                    {producer.description || 'Productor local registrado en la plataforma.'}
                  </p>
                  <div className="flex items-center gap-3 mt-4">
                    <Link
                      to={`/productor/${producer.id}`}
                      className="bg-[#C45E1A] text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-[#A34D12] transition-colors"
                    >
                      Ver {count} producto{count !== 1 ? 's' : ''}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FAF6F0] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
            <UsersIcon className="w-8 h-8" />
          </div>
          <p className="font-display text-xl text-[#4A3020] font-semibold">Registro de productores en proceso</p>
          <p className="text-[#7A6050] mt-2 text-sm max-w-md mx-auto mb-6">
            Los artesanos y agricultores de Maravatío registrados se mostrarán aquí una vez que su cuenta sea verificada por la administración.
          </p>
          <Link
            to="/registro"
            className="bg-[#C45E1A] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#A34D12] transition-colors inline-block"
          >
            Registrarme como productor
          </Link>
        </div>
      )}

      <div className="mt-12 bg-[#F0E9DF] rounded-2xl p-8 text-center">
        <h3 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">¿Eres productor o artesano?</h3>
        <p className="text-[#7A6050] mb-5">
          Crea tu cuenta de vendedor para que el administrador la apruebe y puedas mostrar tus productos a toda la región.
        </p>
        <Link
          to="/registro"
          className="inline-block bg-[#6B3F1F] text-white px-8 py-3 rounded-xl font-bold hover:bg-[#4A3020] transition-colors"
        >
          Unirme a Origen Vivo
        </Link>
      </div>
    </div>
  );
}
