import { useState } from 'react';
import { Link } from 'react-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CartIcon, CheckCircleIcon, LocationIcon, MinusIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { getImageUrl } from '../utils/imageUrl';
import { useStore } from '../context/StoreContext';

export default function Carrito() {
  const { items, removeFromCart, updateQuantity, clearCart, totalCount } = useCart();
  const { user } = useAuth();
  const { getProduct, placeSimulatedOrder } = useStore();
  const totalPrice = items.reduce((total, { product, quantity }) => {
    const currentProduct = getProduct(product.id) || product;
    return total + (currentProduct.price || 0) * quantity;
  }, 0);
  const [orderSent, setOrderSent] = useState(false);
  const [checkoutNote, setCheckoutNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Protección: Solo usuarios con sesión activa y rol 'cliente' (comprador)
  if (!user || user.role !== 'cliente') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
          <CartIcon className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">
          Carrito de Compras Exclusivo
        </h2>
        <p className="text-[#7A6050] text-sm mb-6 leading-relaxed">
          El carrito de compras está disponible únicamente para usuarios que hayan iniciado sesión con una cuenta de comprador.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="bg-[#C45E1A] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#A34D12]"
          >
            Iniciar sesión
          </Link>
          <Link
            to="/registro"
            className="border border-[#D8CCBC] text-[#4A3020] px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#FAF6F0]"
          >
            Crear cuenta de comprador
          </Link>
        </div>
      </div>
    );
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!user || isSubmitting || items.length === 0) return;

    setIsSubmitting(true);
    setCheckoutError('');

    try {
      await placeSimulatedOrder(user, items, checkoutNote);
      setOrderSent(true);
      clearCart();
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al registrar el pedido.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (orderSent) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto mb-5 text-green-600">
          <CheckCircleIcon className="w-10 h-10" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#2D1F12] mb-3">
          ¡Compra simulada registrada!
        </h1>
        <p className="text-[#7A6050] text-base leading-relaxed mb-8">
          El pago se simuló correctamente y el importe quedó acreditado en la cuenta simulada de cada productor. Ya recibieron el aviso para preparar y simular el envío.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/catalogo"
            className="bg-[#C45E1A] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#A34D12] transition-colors"
          >
            Seguir explorando
          </Link>
          <Link
            to="/"
            className="border border-[#D8CCBC] text-[#4A3020] px-6 py-3 rounded-xl font-semibold hover:bg-[#FAF6F0] transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#D8CCBC]">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Mi Carrito de Compras</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            {totalCount} {totalCount === 1 ? 'producto seleccionado' : 'productos seleccionados'} · Comprador:{' '}
            <strong>{user.name}</strong>
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 font-medium"
          >
            <TrashIcon className="w-3.5 h-3.5" />
            <span>Vaciar carrito</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-16 text-center shadow-sm max-w-2xl mx-auto my-8">
          <div className="w-20 h-20 rounded-full bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
            <CartIcon className="w-10 h-10" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">Tu carrito está vacío</h2>
          <p className="text-[#7A6050] text-sm max-w-md mx-auto mb-8">
            Aún no has agregado productos. Explora el catálogo para descubrir artículos hechos a mano y cosechas locales.
          </p>
          <Link
            to="/catalogo"
            className="inline-block bg-[#C45E1A] text-white px-8 py-3.5 rounded-xl font-bold text-base hover:bg-[#A34D12] transition-colors"
          >
            Explorar catálogo de productos
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, quantity }) => {
              const currentProduct = getProduct(product.id) || product;
              const itemTotal = (currentProduct.price || 0) * quantity;
              return (
                <div
                  key={product.id}
                  className="bg-white border border-[#D8CCBC] rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4 justify-between shadow-sm"
                >
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    {currentProduct.image?.trim() && (
                      <img
                        src={getImageUrl(currentProduct.image, 120, 120)}
                        alt={product.name}
                        className="w-20 h-20 rounded-lg object-cover bg-[#E8DDD0] flex-shrink-0"
                      />
                    )}
                    <div>
                      <Link
                        to={`/producto/${product.id}`}
                        className="font-display font-semibold text-[#2D1F12] text-base hover:text-[#C45E1A] transition-colors"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#7A6050] mt-0.5 flex items-center gap-1">
                        <LocationIcon className="w-3 h-3 text-[#C45E1A]" />
                        <span>{product.location}</span>
                      </p>
                      <p className="font-semibold text-[#6B3F1F] text-sm mt-1">
                        {currentProduct.price ? `$${currentProduct.price} MXN` : 'Precio a acordar'}
                      </p>
                      <p className="text-xs text-[#7A6050] mt-1">
                        Existencias: {currentProduct.stock}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#F0E9DF]">
                    {/* Control de cantidad */}
                    <div className="flex items-center border border-[#D8CCBC] rounded-lg overflow-hidden bg-[#FAF6F0]">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="p-2 hover:bg-[#E8DDD0] text-[#4A3020] transition-colors"
                        aria-label="Disminuir cantidad"
                      >
                        <MinusIcon className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-semibold text-sm text-[#2D1F12]">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        disabled={quantity >= currentProduct.stock}
                        className="p-2 hover:bg-[#E8DDD0] text-[#4A3020] transition-colors"
                        aria-label="Aumentar cantidad"
                      >
                        <PlusIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-24">
                      <p className="text-xs text-[#7A6050]">Subtotal</p>
                      <p className="font-display font-bold text-[#2D1F12] text-base">
                        ${itemTotal.toLocaleString()} MXN
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="text-[#7A6050] hover:text-red-600 p-2 transition-colors"
                      title="Eliminar producto"
                      aria-label="Eliminar producto"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Resumen del pedido */}
          <div className="bg-white border border-[#D8CCBC] rounded-2xl p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-4 pb-3 border-b border-[#F0E9DF]">
              Resumen de compra simulada
            </h2>

            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-[#7A6050]">
                <span>Artículos ({totalCount})</span>
                <span>${totalPrice.toLocaleString()} MXN</span>
              </div>
              <div className="flex justify-between text-[#7A6050]">
                <span>Entrega local</span>
                <span className="text-[#2D5A27] font-medium">Coordinación directa</span>
              </div>
              <div className="border-t border-[#F0E9DF] pt-3 flex justify-between font-display text-lg font-bold text-[#2D1F12]">
                <span>Total simulado</span>
                <span className="text-[#C45E1A]">${totalPrice.toLocaleString()} MXN</span>
              </div>
            </div>

            <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900 mb-4">
              Modo demostración: no se realizará ningún cobro real ni se llamará a una pasarela o API de pago. El pago y el abono al productor son simulados.
            </p>

            <form onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#4A3020] mb-1">
                  Notas para la entrega (opcional)
                </label>
                <textarea
                  rows={2}
                  value={checkoutNote}
                  onChange={e => setCheckoutNote(e.target.value)}
                  placeholder="ej. Preferencia de horario o punto de encuentro en Maravatío..."
                  className="w-full border border-[#D8CCBC] rounded-lg px-3 py-2 text-xs text-[#2D1F12] outline-none focus:ring-2 focus:ring-[#C45E1A]"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#C45E1A] text-white py-3.5 rounded-xl font-bold text-base hover:bg-[#A34D12] transition-colors shadow-sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Procesando simulación...' : 'Simular pago y confirmar compra'}
              </button>

              {checkoutError && (
                <p className="text-red-600 text-xs text-center">
                  {checkoutError}
                </p>
              )}
            </form>

            <p className="text-xs text-[#7A6050] text-center mt-4">
              Al confirmar, se descuenta el inventario y se notifica a cada productor.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
