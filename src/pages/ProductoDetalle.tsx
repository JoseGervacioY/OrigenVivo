import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { AlertCircleIcon, CartIcon, CategoryIcon, CheckCircleIcon, LocationIcon, MinusIcon, PlusIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function ProductoDetalle() {
  const { id } = useParams();
  const { getProduct, getProducer, getCategory } = useStore();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Exclusivo para comprador autenticado
  const isBuyer = Boolean(user && user.role === 'cliente');

  const product = getProduct(id!);

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#E8DDD0] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
          <AlertCircleIcon className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">Producto no encontrado</h2>
        <Link to="/catalogo" className="text-[#C45E1A] font-semibold hover:underline">
          ← Regresar al catálogo
        </Link>
      </div>
    );
  }

  const producer = getProducer(product.producerId);
  const category = getCategory(product.categoryId);

  function handleAddToCart() {
    if (!product) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link to="/catalogo" className="inline-flex items-center gap-1 text-[#7A6050] hover:text-[#C45E1A] transition-colors mb-6 font-medium">
        ← Regresar al catálogo
      </Link>

      <div className="grid md:grid-cols-2 gap-10 items-start">
        {/* Imagen */}
        <div>
          <div className="rounded-2xl overflow-hidden bg-[#E8DDD0] shadow-sm">
            {product.image?.trim() && (
              <img
                src={getImageUrl(product.image, 700, 500)}
                alt={product.name}
                className="w-full h-80 md:h-96 object-cover"
              />
            )}
          </div>
        </div>

        {/* Info y Carrito */}
        <div>
          {category && (
            <span className="inline-flex items-center gap-1.5 bg-[#E8DDD0] text-[#4A3020] text-sm px-3.5 py-1 rounded-full font-medium mb-3">
              <CategoryIcon id={category.id} className="w-4 h-4 text-[#C45E1A]" />
              <span>{category.name}</span>
            </span>
          )}
          <h1 className="font-display text-3xl font-bold text-[#2D1F12] mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold ${
              product.available ? 'bg-green-100 text-green-800' : 'bg-[#E8DDD0] text-[#7A6050]'
            }`}>
              {product.available && <CheckCircleIcon className="w-4 h-4" />}
              <span>{product.available ? 'Disponible' : 'Agotado'}</span>
            </span>
            {product.price && (
              <span className="font-display text-2xl font-bold text-[#6B3F1F]">
                ${product.price} MXN
              </span>
            )}
          </div>

          <p className="text-[#4A3020] leading-relaxed mb-6">{product.description}</p>

          {/* Bloque de Carrito: Únicamente visible cuando el usuario es un comprador autenticado */}
          {isBuyer ? (
            product.available ? (
              <div className="bg-[#FAF6F0] border border-[#D8CCBC] p-4 rounded-xl mb-6">
                <p className="text-xs font-semibold text-[#4A3020] mb-2">Cantidad:</p>
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center border border-[#D8CCBC] rounded-lg bg-white">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2.5 text-[#4A3020] hover:bg-[#FAF6F0] transition-colors"
                      aria-label="Disminuir"
                    >
                      <MinusIcon className="w-4 h-4" />
                    </button>
                    <span className="px-4 font-bold text-base text-[#2D1F12]">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock}
                      className="p-2.5 text-[#4A3020] hover:bg-[#FAF6F0] transition-colors"
                      aria-label="Aumentar"
                    >
                      <PlusIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-xs text-[#7A6050]">
                    {product.stock} unidades disponibles · Subtotal: <strong>${((product.price || 0) * quantity).toLocaleString()} MXN</strong>
                  </span>
                </div>

                <button
                  onClick={handleAddToCart}
                  className={`w-full py-3.5 px-6 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-sm ${
                    added
                      ? 'bg-green-600 text-white'
                      : 'bg-[#C45E1A] text-white hover:bg-[#A34D12] active:scale-[0.99]'
                  }`}
                >
                  {added ? (
                    <>
                      <CheckCircleIcon className="w-5 h-5" />
                      <span>¡Agregado al carrito de compras!</span>
                    </>
                  ) : (
                    <>
                      <CartIcon className="w-5 h-5" />
                      <span>Agregar al carrito</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-gray-100 p-4 rounded-xl text-center text-sm text-gray-600 mb-6 font-medium">
                Este producto se encuentra temporalmente agotado.
              </div>
            )
          ) : !user ? (
            <div className="bg-[#FAF6F0] border border-[#D8CCBC] p-5 rounded-2xl mb-6">
              <p className="text-sm font-semibold text-[#2D1F12] mb-1">
                ¿Deseas agregar este producto a tu carrito?
              </p>
              <p className="text-xs text-[#7A6050] mb-4">
                Inicia sesión como comprador o regístrate para armar tu carrito de compras local.
              </p>
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="bg-[#C45E1A] text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-[#A34D12] transition-colors"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/registro"
                  className="border border-[#D8CCBC] text-[#4A3020] px-4 py-2 rounded-lg font-semibold text-xs hover:bg-white transition-colors"
                >
                  Crear cuenta de comprador
                </Link>
              </div>
            </div>
          ) : null}

          {/* Información del Productor */}
          <div className="bg-[#F0E9DF] rounded-xl p-5 mb-6">
            <p className="font-semibold text-[#2D1F12] mb-3 flex items-center gap-2">
              <LocationIcon className="w-4 h-4 text-[#C45E1A]" />
              <span>Información del productor</span>
            </p>
            {producer ? (
              <div className="flex items-center gap-3.5">
                {producer.image && (
                  <img
                    src={getImageUrl(producer.image, 80, 80)}
                    alt={producer.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white"
                  />
                )}
                <div>
                  <p className="font-semibold text-[#2D1F12]">{producer.name}</p>
                  <p className="text-sm text-[#C45E1A] font-medium">{producer.type}</p>
                  <p className="text-xs text-[#7A6050] flex items-center gap-1 mt-0.5">
                    <LocationIcon className="w-3 h-3 text-[#C45E1A]" />
                    <span>{producer.community}</span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#7A6050]">Ubicación: {product.location}</p>
            )}
          </div>

          <div className="flex gap-3">
            {producer && (
              <Link
                to={`/productor/${producer.id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-[#D8CCBC] text-[#4A3020] py-3.5 rounded-xl font-bold text-center hover:bg-[#E8DDD0] transition-colors text-sm"
              >
                <span>Conocer al productor</span>
              </Link>
            )}
            <Link
              to="/catalogo"
              className="flex-1 bg-[#2D1F12] text-white py-3.5 rounded-xl font-bold text-center hover:bg-[#4A3020] transition-colors text-sm"
            >
              Ver más productos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
