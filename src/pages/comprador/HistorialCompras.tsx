import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { CartIcon, CheckCircleIcon } from '../../components/Icons';

export default function HistorialCompras() {
  const { user } = useAuth();
  const { simulatedOrders, ordersError, refreshOrders, getProducer } = useStore();

  if (!user || user.role !== 'cliente') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
          <CartIcon className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#2D1F12] mb-2">
          Historial de compras
        </h1>
        <p className="text-sm text-[#7A6050] mb-6">
          Inicia sesión con una cuenta de comprador para consultar tus compras.
        </p>
        <Link
          to="/login"
          className="inline-block bg-[#C45E1A] text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-[#A34D12]"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const purchases = simulatedOrders.filter(order => order.buyerId === user.id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Historial de compras</h1>
        <p className="text-sm text-[#7A6050] mt-1">
          Consulta tus pedidos, los importes y el estado del envío simulado.
        </p>
      </div>

      <p className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 mb-6">
        Los pedidos se guardan en la base de datos. El pago es una simulación y no representa un cobro real.
      </p>

      {ordersError && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 mb-4">
          <p>{ordersError}</p>
          <button onClick={() => void refreshOrders()} className="font-semibold underline mt-1">
            Reintentar
          </button>
        </div>
      )}

      {purchases.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-[#FAF6F0] border border-[#D8CCBC] flex items-center justify-center mx-auto mb-4 text-[#7A6050]">
            <CartIcon className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#2D1F12] mb-2">
            Aún no tienes compras
          </h2>
          <p className="text-sm text-[#7A6050] mb-6">
            Cuando confirmes una compra, aparecerá aquí con el detalle de tus productos.
          </p>
          <Link
            to="/catalogo"
            className="inline-block bg-[#C45E1A] text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-[#A34D12]"
          >
            Explorar productos
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {purchases.map(order => (
            <article key={order.id} className="bg-white border border-[#D8CCBC] rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4 mb-4">
                <div>
                  <h2 className="font-semibold text-[#2D1F12]">
                    Pedido {order.id.slice(-8)}
                  </h2>
                  <p className="text-xs text-[#7A6050] mt-1">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1 w-fit rounded-full text-xs font-semibold px-3 py-1 ${
                  order.paymentStatus === 'pagado_simulado'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {order.paymentStatus === 'pagado_simulado' && <CheckCircleIcon className="w-3.5 h-3.5" />}
                  {order.paymentStatus === 'pagado_simulado' ? 'Pago simulado' : 'Pago no registrado'}
                </span>
              </div>

              <div className="divide-y divide-[#F0E9DF]">
                {order.items.map((item, index) => {
                  const producer = getProducer(item.producerId);
                  return (
                    <div
                      key={`${item.productId}-${index}`}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[#2D1F12]">{item.productName}</p>
                        <p className="text-xs text-[#7A6050] mt-0.5">
                          Productor: {producer?.name || 'Productor local'} · {item.quantity} × ${item.unitPrice.toLocaleString()} MXN
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-semibold text-sm text-[#6B3F1F]">
                          ${(item.quantity * item.unitPrice).toLocaleString()} MXN
                        </p>
                        <p className={`text-xs mt-1 font-medium ${
                          item.shipmentStatus === 'enviado' ? 'text-blue-700' : 'text-amber-700'
                        }`}>
                          {item.shipmentStatus === 'enviado'
                            ? 'Envío simulado realizado'
                            : 'Pendiente de envío simulado'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {order.notes && (
                <p className="mt-4 pt-3 border-t border-[#F0E9DF] text-xs text-[#7A6050]">
                  Nota para la entrega: {order.notes}
                </p>
              )}

              <div className="mt-4 pt-3 border-t border-[#F0E9DF] flex justify-between font-display font-bold text-[#2D1F12]">
                <span>Total simulado</span>
                <span className="text-[#C45E1A]">${order.totalPrice.toLocaleString()} MXN</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
