import { useState } from 'react';
import { Link } from 'react-router';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { CartIcon, CategoryIcon, CheckCircleIcon, LocationIcon, UserIcon } from './Icons';
import { getImageUrl } from '../utils/imageUrl';

export default function ProductCard({ product }: { product: Product }) {
  const { getProducer, getCategory } = useStore();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const producer = getProducer(product.producerId);
  const category = getCategory(product.categoryId);

  // La funcionalidad del carrito es exclusiva para usuarios compradores con sesión activa
  const isBuyer = Boolean(user && user.role === 'cliente');

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="bg-white rounded-xl border border-[#D8CCBC] overflow-hidden hover:shadow-lg transition-shadow group flex flex-col justify-between">
      <div>
        <div className="relative overflow-hidden bg-[#E8DDD0]">
          {product.image?.trim() && (
            <img
              src={getImageUrl(product.image, 400, 280)}
              alt={product.name}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          {!product.available && (
            <span className="absolute top-2 left-2 bg-[#7A6050] text-white text-xs px-2.5 py-1 rounded-full font-medium">
              Agotado
            </span>
          )}
          {category && (
            <span className="absolute top-2 right-2 bg-white/95 text-[#4A3020] text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 shadow-sm">
              <CategoryIcon id={category.id} className="w-3.5 h-3.5 text-[#C45E1A]" />
              {category.name}
            </span>
          )}
        </div>
        <div className="p-4">
          <Link to={`/producto/${product.id}`} className="hover:text-[#C45E1A] transition-colors">
            <h3 className="font-display font-semibold text-[#2D1F12] text-lg leading-snug mb-2 line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-sm text-[#7A6050] mb-1.5 flex items-center gap-1.5">
            <UserIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
            <span className="truncate">{producer?.name || 'Productor Local'}</span>
          </p>
          <p className="text-sm text-[#7A6050] mb-3 flex items-center gap-1.5">
            <LocationIcon className="w-3.5 h-3.5 text-[#C45E1A]" />
            <span className="truncate">{product.location}</span>
          </p>
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 flex flex-col gap-2.5 border-t border-[#F0E9DF]">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-[#6B3F1F] text-lg">
            {product.price ? `$${product.price} MXN` : 'Precio por acordar'}
          </span>
          <Link
            to={`/producto/${product.id}`}
            className={
              isBuyer
                ? 'text-xs text-[#7A6050] hover:text-[#C45E1A] font-semibold underline'
                : 'bg-[#C45E1A] text-white px-4 py-2 rounded-lg font-semibold text-xs hover:bg-[#A34D12] transition-colors'
            }
          >
            {isBuyer ? 'Detalles' : 'Ver producto'}
          </Link>
        </div>

        {/* Botón Agregar al Carrito: Solo visible para comprador autenticado */}
        {isBuyer && (
          <button
            onClick={handleAdd}
            disabled={!product.available}
            className={`w-full py-2.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              added
                ? 'bg-green-600 text-white'
                : product.available
                ? 'bg-[#C45E1A] text-white hover:bg-[#A34D12] active:scale-[0.98]'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {added ? (
              <>
                <CheckCircleIcon className="w-4 h-4" />
                <span>¡Agregado al carrito!</span>
              </>
            ) : product.available ? (
              <>
                <CartIcon className="w-4 h-4" />
                <span>Agregar al carrito</span>
              </>
            ) : (
              <span>Agotado</span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
