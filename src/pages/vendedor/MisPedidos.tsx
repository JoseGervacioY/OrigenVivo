import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export default function MisPedidos() {
  const { user } = useAuth();
  const { simulatedOrders, ordersError, refreshOrders, markShipmentSent } = useStore();
  const [actionError, setActionError] = useState('');

  if (!user || user.role !== 'vendedor') {
    return (
      <div className="bg-white border border-[#D8CCBC] rounded-2xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-[#2D1F12]">Pedidos del productor</h1>
        <p className="text-sm text-[#7A6050] mt-2">Esta sección es exclusiva para cuentas de productor.</p>
      </div>
    );
  }

  const producerId = user.id;
  const producerOrders = simulatedOrders
    .map(order => ({
      ...order,
      items: order.items.filter(item => item.producerId === producerId),
    }))
    .filter(order => order.items.length > 0);

  const simulatedBalance = producerOrders.reduce(
    (total, order) => total + order.items.reduce(
      (subtotal, item) => subtotal + item.unitPrice * item.quantity,
      0
    ),
    0
  );

  async function handleMarkSent(orderId: string, orderItemId: string) {
    setActionError('');
    try {
      await markShipmentSent(orderId, orderItemId, producerId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'No se pudo actualizar el envío simulado.');
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2D1F12]">Pedidos y pagos</h1>
          <p className="text-[#7A6050] text-sm mt-1">
            Aquí aparecen las compras simuladas dirigidas a tus productos.
          </p>
        </div>
        <div className="bg-white border border-[#D8CCBC] rounded-xl px-5 py-3 min-w-52">
          <p className="text-xs text-[#7A6050]">Saldo acreditado (simulado)</p>
          <p className="font-display text-2xl font-bold text-[#2D5A27]">
            ${simulatedBalance.toLocaleString()} MXN
          </p>
        </div>
      </div>

      <p className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 mb-6">
        Entorno de demostración: no se recibió dinero real ni se envió ninguna notificación externa. Los pedidos y estados de envío se guardan en la base de datos.
      </p>

      {ordersError && (
        <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 mb-4">
          <p>{ordersError}</p>
          <button onClick={() => void refreshOrders()} className="font-semibold underline mt-1">
            Reintentar
          </button>
        </div>
      )}

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 mb-4">
          {actionError}
        </p>
      )}

      {producerOrders.length === 0 ? (
        <div className="bg-white border border-[#D8CCBC] rounded-2xl p-12 text-center">
          <h2 className="font-display text-xl font-bold text-[#2D1F12]">Aún no tienes compras</h2>
          <p className="text-sm text-[#7A6050] mt-2">
            Cuando alguien confirme una compra simulada de tus productos, la verás aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {producerOrders.map(order => (
            <section key={order.id} className="bg-white border border-[#D8CCBC] rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#F0E9DF] pb-4 mb-4">
                <div>
                  <p className="font-semibold text-[#2D1F12]">Compra de {order.buyerName}</p>
                  <p className="text-xs text-[#7A6050] mt-1">
                    {new Date(order.createdAt).toLocaleString()} · Pedido {order.id.slice(-8)}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-green-100 text-green-800 text-xs font-semibold px-3 py-1">
                  {order.paymentStatus === 'pagado_simulado' ? 'Pago simulado acreditado' : 'Pago no registrado'}
                </span>
              </div>

              <div className="space-y-3">
                {order.items.map(item => (
                  <div key={item.databaseId || item.productId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-[#2D1F12]">{item.productName}</p>
                      <p className="text-xs text-[#7A6050]">
                        {item.quantity} × ${item.unitPrice.toLocaleString()} MXN
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm text-[#2D5A27]">
                        ${(item.quantity * item.unitPrice).toLocaleString()} MXN
                      </span>
                      {item.shipmentStatus === 'pendiente' ? (
                        <button
                          onClick={() => handleMarkSent(order.id, item.databaseId || item.productId)}
                          className="bg-[#C45E1A] text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-[#A34D12]"
                        >
                          Marcar envío simulado
                        </button>
                      ) : (
                        <span className="rounded-full bg-blue-50 text-blue-800 text-xs font-semibold px-3 py-1">
                          Envío simulado realizado
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {order.notes && (
                <p className="mt-4 pt-3 border-t border-[#F0E9DF] text-xs text-[#7A6050]">
                  Nota de entrega: {order.notes}
                </p>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
