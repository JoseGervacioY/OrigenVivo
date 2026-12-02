import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CartItem, Category, Producer, Product, SimulatedOrder, User } from '../types';
import { categories as defaultCategories } from '../data/mockData';
import { useAuth } from './AuthContext';
import { SupabaseService } from '../services/supabaseService';
import { isSupabaseConfigured } from '../lib/supabase';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  vendors: User[];
  pendingVendors: User[];
  approvedVendors: User[];
  publicProducts: Product[];
  simulatedOrders: SimulatedOrder[];
  addProduct: (product: Omit<Product, 'id'>, imageFile: File) => Promise<Product>;
  updateProduct: (id: string, updates: Partial<Product>, imageFile?: File) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  uploadProductImage: (file: File) => Promise<string>;
  approveVendor: (vendorId: string) => Promise<void>;
  rejectVendor: (vendorId: string) => Promise<void>;
  deleteVendor: (vendorId: string) => Promise<void>;
  getProducer: (id: string) => Producer | undefined;
  getProduct: (id: string) => Product | undefined;
  getCategory: (id: string) => Category | undefined;
  getProductsByCategory: (categoryId: string) => Product[];
  getProductsByProducer: (producerId: string) => Product[];
  refreshCatalog: () => Promise<void>;
  placeSimulatedOrder: (buyer: User, items: CartItem[], notes: string) => SimulatedOrder;
  markShipmentSent: (orderId: string, productId: string, producerId: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_PRODUCTS = 'origen_vivo_products_v2';
const STORAGE_COMMERCE = 'origen_vivo_simulated_commerce_v1';

type SimulatedCommerceState = {
  inventory: Record<string, number>;
  orders: SimulatedOrder[];
};

function readCommerceState(): SimulatedCommerceState {
  try {
    const stored = localStorage.getItem(STORAGE_COMMERCE);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<SimulatedCommerceState>;
      return {
        inventory: parsed.inventory || {},
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      };
    }
  } catch {
    // ignore invalid local data
  }
  return { inventory: {}, orders: [] };
}

function applyInventory(product: Product, inventory: Record<string, number>): Product {
  const stock = inventory[product.id] ?? product.stock ?? (product.available ? 1 : 0);
  return { ...product, stock, available: product.available && stock > 0 };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, users, updateUserStatus, deleteUser } = useAuth();

  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [commerce, setCommerce] = useState<SimulatedCommerceState>(readCommerceState);
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_PRODUCTS);
      if (stored) {
        const savedProducts = JSON.parse(stored) as Product[];
        const inventory = readCommerceState().inventory;
        return savedProducts.map(product => applyInventory(product, inventory));
      }
    } catch {
      // ignore
    }
    return [];
  });

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const [dbCategories, dbProducts] = await Promise.all([
        SupabaseService.getCategories(),
        SupabaseService.getProducts(),
      ]);

      if (dbCategories && dbCategories.length > 0) {
        setCategories(dbCategories);
      }
      if (dbProducts) {
        const currentCommerce = readCommerceState();
        setProducts(dbProducts.map(product => applyInventory(product, currentCommerce.inventory)));
      }
    } catch (err) {
      console.warn('Error al cargar datos de catálogo desde Supabase:', err);
    }
  }, []);

  // Carga inicial desde Supabase
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const syncSimulatedCommerce = (event: StorageEvent) => {
      if (event.key !== STORAGE_COMMERCE) return;
      const updatedCommerce = readCommerceState();
      setCommerce(updatedCommerce);
      setProducts(prev => prev.map(product => applyInventory(product, updatedCommerce.inventory)));
    };

    window.addEventListener('storage', syncSimulatedCommerce);
    return () => window.removeEventListener('storage', syncSimulatedCommerce);
  }, []);

  // Sincronizar respaldo en LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  const vendors = users.filter(u => u.role === 'vendedor');
  const pendingVendors = vendors.filter(u => u.vendorStatus === 'pendiente');
  const approvedVendors = vendors.filter(u => u.vendorStatus === 'aprobado');

  // Solo productos de vendedores aprobados (o productos activos) son públicos
  const publicProducts = products.filter(p => {
    const vendor = users.find(u => u.id === p.producerId);
    if (vendor) {
      return vendor.vendorStatus === 'aprobado' && p.status !== 'inactivo';
    }
    return p.status !== 'inactivo';
  });

  const persistCommerce = (next: SimulatedCommerceState) => {
    localStorage.setItem(STORAGE_COMMERCE, JSON.stringify(next));
    setCommerce(next);
  };

  const uploadProductImage = async (file: File): Promise<string> => {
    if (!user) {
      throw new Error('Debes iniciar sesión para subir una fotografía de producto.');
    }
    return await SupabaseService.uploadProductImage(file, user.id);
  };

  const addProduct = async (data: Omit<Product, 'id'>, imageFile: File): Promise<Product> => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado; no se puede guardar la fotografía del producto.');
    }
    if (!user) {
      throw new Error('Debes iniciar sesión para registrar un producto.');
    }

    const uploadedUrl = await SupabaseService.uploadProductImage(imageFile, user.id);

    const payload = {
      ...data,
      image: uploadedUrl,
    };

    const createdProduct = await SupabaseService.createProduct(payload, user.id);

    const newProduct: Product = createdProduct || {
      ...payload,
      id: `prod_${Date.now()}`,
      status: 'activo',
    };

    const productWithStock = { ...newProduct, stock: data.stock };
    const nextCommerce = {
      ...commerce,
      inventory: { ...commerce.inventory, [productWithStock.id]: productWithStock.stock },
    };
    persistCommerce(nextCommerce);
    setProducts(prev => [productWithStock, ...prev.filter(p => p.id !== productWithStock.id)]);
    return productWithStock;
  };

  const updateProduct = async (id: string, updates: Partial<Product>, imageFile?: File): Promise<void> => {
    let finalUpdates = { ...updates };

    if (imageFile && user) {
      const uploadedUrl = await SupabaseService.uploadProductImage(imageFile, user.id);
      finalUpdates.image = uploadedUrl;
    }

    if (isSupabaseConfigured) {
      await SupabaseService.updateProduct(id, finalUpdates);
    }

    if (finalUpdates.stock !== undefined) {
      const nextCommerce = {
        ...commerce,
        inventory: { ...commerce.inventory, [id]: finalUpdates.stock },
      };
      persistCommerce(nextCommerce);
    }
    setProducts(prev => prev.map(p => {
      if (p.id !== id) return p;
      const updated = { ...p, ...finalUpdates };
      return { ...updated, available: updated.available && updated.stock > 0 };
    }));
  };

  const deleteProduct = async (id: string): Promise<void> => {
    if (isSupabaseConfigured) {
      await SupabaseService.deleteProduct(id);
    }
    const inventory = { ...commerce.inventory };
    delete inventory[id];
    persistCommerce({ ...commerce, inventory });
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const approveVendor = async (vendorId: string) => {
    await updateUserStatus(vendorId, 'aprobado');
  };

  const rejectVendor = async (vendorId: string) => {
    await updateUserStatus(vendorId, 'rechazado');
  };

  const deleteVendor = async (vendorId: string) => {
    await deleteUser(vendorId);
    setProducts(prev => prev.filter(p => p.producerId !== vendorId));
  };

  const getProducer = (id: string): Producer | undefined => {
    const vendor = users.find(u => u.id === id && u.role === 'vendedor');
    if (vendor) {
      return {
        id: vendor.id,
        name: vendor.businessName || vendor.name,
        type: vendor.producerType || 'Productor Local',
        community: vendor.community || 'Maravatío, Michoacán',
        description: vendor.description || 'Productor y artesano verificado de la región.',
        image: vendor.image,
        phone: vendor.phone || '+52 443 000 0000',
        email: vendor.email,
        vendorStatus: vendor.vendorStatus,
      };
    }
    return undefined;
  };

  const getProduct = (id: string): Product | undefined => {
    return products.find(p => p.id === id);
  };

  const getCategory = (id: string): Category | undefined => {
    return categories.find(c => c.id === id);
  };

  const getProductsByCategory = (categoryId: string): Product[] => {
    return publicProducts.filter(p => p.categoryId === categoryId);
  };

  const getProductsByProducer = (producerId: string): Product[] => {
    return products.filter(p => p.producerId === producerId);
  };

  const placeSimulatedOrder = (buyer: User, items: CartItem[], notes: string): SimulatedOrder => {
    if (items.length === 0) {
      throw new Error('El carrito está vacío.');
    }

    const orderItems = items.map(({ product: cartProduct, quantity }) => {
      const product = products.find(current => current.id === cartProduct.id);
      if (!product || !product.available || product.stock < quantity) {
        throw new Error(`No hay inventario suficiente para "${cartProduct.name}". Actualiza la cantidad e inténtalo de nuevo.`);
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error('La cantidad del pedido no es válida.');
      }
      if (product.price === null || !Number.isFinite(product.price) || product.price <= 0) {
        throw new Error(`El producto "${product.name}" no tiene un precio válido para simular el pago.`);
      }

      return {
        product,
        quantity,
        unitPrice: product.price,
      };
    });

    const order: SimulatedOrder = {
      id: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      buyerId: buyer.id,
      buyerName: buyer.name,
      items: orderItems.map(({ product, quantity, unitPrice }) => ({
        productId: product.id,
        productName: product.name,
        producerId: product.producerId,
        quantity,
        unitPrice,
        shipmentStatus: 'pendiente',
      })),
      totalPrice: orderItems.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
      notes: notes.trim(),
      paymentStatus: 'pagado_simulado',
      createdAt: new Date().toISOString(),
    };

    const nextCommerce: SimulatedCommerceState = {
      inventory: {
        ...commerce.inventory,
        ...Object.fromEntries(orderItems.map(({ product, quantity }) => [
          product.id,
          product.stock - quantity,
        ])),
      },
      orders: [order, ...commerce.orders],
    };

    persistCommerce(nextCommerce);
    setProducts(prev => prev.map(product => {
      const purchased = orderItems.find(item => item.product.id === product.id);
      if (!purchased) return product;
      const stock = product.stock - purchased.quantity;
      return { ...product, stock, available: stock > 0 };
    }));

    return order;
  };

  const markShipmentSent = (orderId: string, productId: string, producerId: string) => {
    const order = commerce.orders.find(existing => existing.id === orderId);
    const item = order?.items.find(existing => existing.productId === productId);
    if (!item || item.producerId !== producerId) {
      throw new Error('No se encontró el artículo de este pedido para tu cuenta.');
    }
    if (item.shipmentStatus === 'enviado') return;

    persistCommerce({
      ...commerce,
      orders: commerce.orders.map(existing => existing.id !== orderId ? existing : {
        ...existing,
        items: existing.items.map(orderItem =>
          orderItem.productId === productId && orderItem.producerId === producerId
            ? { ...orderItem, shipmentStatus: 'enviado' }
            : orderItem
        ),
      }),
    });
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        vendors,
        pendingVendors,
        approvedVendors,
        publicProducts,
        simulatedOrders: commerce.orders,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadProductImage,
        approveVendor,
        rejectVendor,
        deleteVendor,
        getProducer,
        getProduct,
        getCategory,
        getProductsByCategory,
        getProductsByProducer,
        refreshCatalog,
        placeSimulatedOrder,
        markShipmentSent,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore debe ser utilizado dentro de un StoreProvider');
  }
  return context;
};
