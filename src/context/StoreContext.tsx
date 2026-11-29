import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Category, Producer, Product, User } from '../types';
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
  addProduct: (product: Omit<Product, 'id'>, imageFile: File) => Promise<Product>;
  updateProduct: (id: string, updates: Partial<Product>, imageFile?: File) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  uploadProductImage: (file: File) => Promise<string | null>;
  approveVendor: (vendorId: string) => Promise<void>;
  rejectVendor: (vendorId: string) => Promise<void>;
  deleteVendor: (vendorId: string) => Promise<void>;
  getProducer: (id: string) => Producer | undefined;
  getProduct: (id: string) => Product | undefined;
  getCategory: (id: string) => Category | undefined;
  getProductsByCategory: (categoryId: string) => Product[];
  getProductsByProducer: (producerId: string) => Product[];
  refreshCatalog: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_PRODUCTS = 'origen_vivo_products_v2';

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, users, updateUserStatus, deleteUser } = useAuth();

  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_PRODUCTS);
      if (stored) return JSON.parse(stored);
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
        setProducts(dbProducts);
      }
    } catch (err) {
      console.warn('Error al cargar datos de catálogo desde Supabase:', err);
    }
  }, []);

  // Carga inicial desde Supabase
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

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

  const uploadProductImage = async (file: File): Promise<string | null> => {
    if (!user) return null;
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
    if (!uploadedUrl) {
      throw new Error('No se pudo subir la fotografía. Verifica tu conexión e inténtalo de nuevo.');
    }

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

    setProducts(prev => [newProduct, ...prev.filter(p => p.id !== newProduct.id)]);
    return newProduct;
  };

  const updateProduct = async (id: string, updates: Partial<Product>, imageFile?: File): Promise<void> => {
    let finalUpdates = { ...updates };

    if (imageFile && user) {
      const uploadedUrl = await SupabaseService.uploadProductImage(imageFile, user.id);
      if (uploadedUrl) {
        finalUpdates.image = uploadedUrl;
      }
    }

    if (isSupabaseConfigured) {
      await SupabaseService.updateProduct(id, finalUpdates);
    }

    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...finalUpdates } : p)));
  };

  const deleteProduct = async (id: string): Promise<void> => {
    if (isSupabaseConfigured) {
      await SupabaseService.deleteProduct(id);
    }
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

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        vendors,
        pendingVendors,
        approvedVendors,
        publicProducts,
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
