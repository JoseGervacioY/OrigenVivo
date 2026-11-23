import type { Category, Producer, Product } from '../types';

export const categories: Category[] = [
  {
    id: 'artesanias',
    name: 'Artesanías',
    icon: 'artesanias',
    description: 'Piezas únicas hechas a mano con técnicas tradicionales.',
    image: 'photo-1558618666-fcd25c85cd64',
  },
  {
    id: 'agricolas',
    name: 'Productos Agrícolas',
    icon: 'agricolas',
    description: 'Frutas, verduras y granos cultivados localmente.',
    image: 'photo-1500937386664-56d1dfef3854',
  },
  {
    id: 'alimentos',
    name: 'Alimentos',
    icon: 'alimentos',
    description: 'Conservas, dulces y alimentos preparados artesanalmente.',
    image: 'photo-1606787503340-da6b44e7d5d0',
  },
  {
    id: 'tradicionales',
    name: 'Productos Tradicionales',
    icon: 'tradicionales',
    description: 'Artículos con historia y tradición de la región.',
    image: 'photo-1541557435984-1c79685a082b',
  },
  {
    id: 'otros',
    name: 'Otros Productos Locales',
    icon: 'otros',
    description: 'Otros productos únicos de Maravatío y sus alrededores.',
    image: 'photo-1464226184884-fa280b87c399',
  },
];

// Listado de productores registrados (inicia vacío sin datos de ejemplo)
export const producers: Producer[] = [];

// Listado de productos registrados en el catálogo (inicia vacío sin datos de ejemplo)
export const products: Product[] = [];
