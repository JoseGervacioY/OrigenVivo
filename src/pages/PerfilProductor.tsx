import { useParams, Link } from 'react-router';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { AlertCircleIcon, LocationIcon, MailIcon, PhoneIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function PerfilProductor() {
  const { id } = useParams();
  const { getProducer, getProductsByProducer } = useStore();

  const producer = getProducer(id!);

  if (!producer) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#E8DDD0] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
          <AlertCircleIcon className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">Productor no encontrado</h2>
        <Link to="/productores" className="text-[#C45E1A] font-semibold hover:underline">
          ← Regresar a productores
        </Link>
      </div>
    );
  }

  const products = getProductsByProducer(producer.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link to="/productores" className="inline-flex items-center gap-1 text-[#7A6050] hover:text-[#C45E1A] transition-colors mb-6 font-medium">
        ← Regresar a productores
      </Link>

      {/* Header */}
      <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-start mb-10 shadow-sm">
        {producer.image && (
          <img
            src={getImageUrl(producer.image, 200, 200)}
            alt={producer.name}
            className="w-36 h-36 rounded-full object-cover border-4 border-[#E8DDD0] flex-shrink-0 mx-auto md:mx-0"
          />
        )}
        <div className="flex-1">
          <span className="inline-block bg-[#E8DDD0] text-[#4A3020] text-sm px-3.5 py-1 rounded-full font-medium mb-2">
            {producer.type}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12] mb-2">{producer.name}</h1>
          <p className="text-[#7A6050] mb-2 flex items-center gap-1.5">
            <LocationIcon className="w-4 h-4 text-[#C45E1A]" />
            <span>{producer.community}</span>
          </p>
          {producer.vendorLocationType === 'ambulante' && producer.vendorLocationDescription && (
            <p className="text-sm text-[#7A6050] mb-3">
              Ubicación habitual o próxima: {producer.vendorLocationDescription}
            </p>
          )}
          <p className="text-[#4A3020] leading-relaxed mb-5">{producer.description}</p>
          <div className="flex flex-wrap gap-3">
            {producer.phone && (
              <a
                href={`tel:${producer.phone}`}
                className="inline-flex items-center gap-2 bg-[#C45E1A] text-white px-5 py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors"
              >
                <PhoneIcon className="w-4 h-4" />
                <span>{producer.phone}</span>
              </a>
            )}
            <a
              href={`mailto:${producer.email}`}
              className="inline-flex items-center gap-2 border-2 border-[#D8CCBC] text-[#4A3020] px-5 py-3 rounded-xl font-bold hover:bg-[#E8DDD0] transition-colors"
            >
              <MailIcon className="w-4 h-4" />
              <span>Enviar correo</span>
            </a>
          </div>
        </div>
      </div>

      {/* Products */}
      <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-5">
        Productos de {producer.name.split(' ')[0]}
      </h2>
      {products.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="bg-[#F0E9DF] rounded-xl p-8 text-center">
          <p className="text-[#7A6050]">Este productor aún no ha publicado productos en el catálogo.</p>
        </div>
      )}
    </div>
  );
}
