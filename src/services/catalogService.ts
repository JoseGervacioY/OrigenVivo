import { categories, producers, products } from '../data/mockData';
import type { Category, Producer, Product } from '../types';

export function getProducer(id: string): Producer | undefined {
  return producers.find(p => p.id === id);
}

export function getProduct(id: string): Product | undefined {
  return products.find(p => p.id === id);
}

export function getCategory(id: string): Category | undefined {
  return categories.find(c => c.id === id);
}

export function getProductsByCategory(categoryId: string): Product[] {
  return products.filter(p => p.categoryId === categoryId);
}

export function getProductsByProducer(producerId: string): Product[] {
  return products.filter(p => p.producerId === producerId);
}
