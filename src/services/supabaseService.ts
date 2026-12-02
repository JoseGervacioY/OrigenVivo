import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { Category, Product, User, VendorStatus } from '../types';

export interface DatabaseProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'vendedor' | 'cliente';
  phone?: string | null;
  business_name?: string | null;
  producer_type?: string | null;
  community?: string | null;
  description?: string | null;
  image_url?: string | null;
  vendor_status?: VendorStatus | null;
  created_at: string;
  updated_at: string;
}

export interface DatabaseProduct {
  id: string;
  name: string;
  producer_id: string;
  category_id: string;
  price?: number | null;
  description?: string | null;
  image_url?: string | null;
  location: string;
  available: boolean;
  stock?: number | null;
  status: 'activo' | 'inactivo';
  created_at: string;
  updated_at: string;
  profiles?: DatabaseProfile;
}

export interface DatabaseCategory {
  id: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  image_url?: string | null;
  created_at: string;
}

export interface DatabaseOrderItem {
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface DatabaseOrder {
  id: string;
  buyer_id: string;
  total_price: number;
  notes?: string | null;
  status: 'pendiente' | 'coordinando' | 'completado' | 'cancelado';
  created_at: string;
}

// Convertidor de BD a Modelo Frontend User
export function mapProfileToUser(p: DatabaseProfile): User {
  return {
    id: p.id,
    name: p.name,
    email: p.email,
    role: p.role,
    phone: p.phone || undefined,
    businessName: p.business_name || undefined,
    producerType: p.producer_type || 'Artesana / Artesano',
    community: p.community || 'Maravatío, Michoacán',
    description: p.description || undefined,
    image: p.image_url || undefined,
    vendorStatus: p.vendor_status || undefined,
    createdAt: p.created_at,
  };
}

// Convertidor de BD a Modelo Frontend Product
export function mapDbProductToProduct(p: DatabaseProduct): Product {
  return {
    id: p.id,
    name: p.name,
    producerId: p.producer_id,
    categoryId: p.category_id,
    price: p.price ?? null,
    description: p.description || '',
    image: p.image_url || '',
    location: p.location || 'Maravatío, Michoacán',
    available: p.available,
    stock: p.stock ?? (p.available ? 1 : 0),
    status: p.status,
  };
}

export const SupabaseService = {
  // ==========================================
  // AUTENTICACIÓN Y PERFILES
  // ==========================================
  async getProfile(userId: string): Promise<User | null> {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return mapProfileToUser(data as DatabaseProfile);
  },

  async getAllProfiles(): Promise<User[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return (data as DatabaseProfile[]).map(mapProfileToUser);
  },

  async updateVendorStatus(userId: string, status: VendorStatus): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado.');
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ vendor_status: status })
      .eq('id', userId)
      .select('id')
      .maybeSingle();

    if (error) {
      throw new Error(`No se pudo actualizar el estado del vendedor: ${error.message}`);
    }
    if (!data) {
      throw new Error('Supabase no actualizó el estado. Verifica que la sesión tenga permisos de administrador.');
    }
  },

  async deleteProfile(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    return !error;
  },

  // ==========================================
  // PRODUCTOS
  // ==========================================
  async getProducts(): Promise<Product[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('products')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return (data as DatabaseProduct[]).map(mapDbProductToProduct);
  },

  async createProduct(product: Omit<Product, 'id'>, producerId: string): Promise<Product | null> {
    if (!isSupabaseConfigured) return null;
    const { data, error } = await supabase
      .from('products')
      .insert({
        name: product.name,
        producer_id: producerId,
        category_id: product.categoryId,
        price: product.price ?? null,
        description: product.description,
        image_url: product.image,
        location: product.location || 'Maravatío, Michoacán',
        available: product.available !== false,
        status: product.status || 'activo',
      })
      .select()
      .single();

    if (error || !data) {
      console.error('Error al crear producto en Supabase:', error);
      return null;
    }
    return mapDbProductToProduct(data as DatabaseProduct);
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
    if (updates.price !== undefined) dbUpdates.price = updates.price;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.image !== undefined) dbUpdates.image_url = updates.image;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    if (updates.available !== undefined) dbUpdates.available = updates.available;
    if (updates.status !== undefined) dbUpdates.status = updates.status;

    const { error } = await supabase.from('products').update(dbUpdates).eq('id', id);
    return !error;
  },

  async deleteProduct(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    const { error } = await supabase.from('products').delete().eq('id', id);
    return !error;
  },

  // ==========================================
  // STORAGE (SUBIDA DE IMÁGENES)
  // ==========================================
  async uploadProductImage(file: File, userId: string): Promise<string> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para subir fotografías de productos.');
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      throw new Error(`No se pudo verificar la sesión de Supabase: ${sessionError.message}`);
    }
    if (!sessionData.session) {
      throw new Error('No hay una sesión autenticada de Supabase. Inicia sesión con una cuenta de vendedor aprobada para subir fotografías.');
    }
    if (sessionData.session.user.id !== userId) {
      throw new Error('La sesión autenticada de Supabase no corresponde a esta cuenta. Cierra sesión e inicia nuevamente con el vendedor.');
    }

    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('productos')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      console.error('Error al subir imagen a Supabase Storage:', uploadError);
      if (uploadError.message.toLowerCase().includes('row-level security')) {
        throw new Error(
          'Supabase bloqueó la fotografía por sus políticas de seguridad. Verifica que el vendedor esté aprobado y que el bucket "productos" tenga activa la política de carga para su propia carpeta.'
        );
      }
      throw new Error(`Supabase Storage rechazó la fotografía: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('productos').getPublicUrl(filePath);
    return data.publicUrl;
  },

  async uploadProfileImage(file: File, userId: string): Promise<string> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para guardar la foto.');
    }
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      throw new Error('La foto debe ser una imagen de hasta 5 MB.');
    }

    const extensionByType: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = extensionByType[file.type];
    if (!extension) {
      throw new Error('Formato no compatible. Usa una imagen JPG, PNG o WebP.');
    }

    const filePath = `${userId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from('perfiles')
      .upload(filePath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new Error(`No se pudo subir la foto de perfil: ${error.message}`);
    }

    const { data } = supabase.storage.from('perfiles').getPublicUrl(filePath);
    return data.publicUrl;
  },

  async updateProfileImage(userId: string, imageUrl: string): Promise<void> {
    const { data, error } = await supabase
      .from('profiles')
      .update({ image_url: imageUrl })
      .eq('id', userId)
      .select('id')
      .maybeSingle();

    if (error) {
      throw new Error(`La foto se subió, pero no se pudo guardar en el perfil: ${error.message}`);
    }
    if (!data) {
      throw new Error('La foto se subió, pero no se encontró el perfil para actualizar.');
    }
  },

  // ==========================================
  // CATEGORÍAS
  // ==========================================
  async getCategories(): Promise<Category[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error || !data) return [];
    return (data as DatabaseCategory[]).map(c => ({
      id: c.id,
      name: c.name,
      description: c.description || '',
      icon: c.icon || 'otros',
      image: c.image_url || '',
    }));
  },

  // ==========================================
  // PEDIDOS
  // ==========================================
  async createOrder(
    buyerId: string,
    items: Array<{ productId: string; quantity: number; unitPrice: number }>,
    notes: string
  ): Promise<DatabaseOrder | null> {
    if (!isSupabaseConfigured) return null;

    const totalPrice = items.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0
    );

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        buyer_id: buyerId,
        total_price: totalPrice,
        notes: notes.trim() || null,
        status: 'pendiente',
      })
      .select()
      .single();

    if (orderError || !order) {
      console.error('Error al crear el pedido:', orderError);
      return null;
    }

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(items.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      })));

    if (itemsError) {
      console.error('Error al agregar los productos del pedido:', itemsError);
      await supabase.from('orders').delete().eq('id', order.id);
      return null;
    }

    return order as DatabaseOrder;
  },
};
