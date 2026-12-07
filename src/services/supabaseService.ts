import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type {
  Category,
  Product,
  SimulatedOrder,
  User,
  VendorLocationType,
  VendorStatus,
} from '../types';

export interface DatabaseProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'vendedor' | 'cliente';
  phone?: string | null;
  business_name?: string | null;
  producer_type?: string | null;
  community?: string | null;
  vendor_location_type?: VendorLocationType | null;
  vendor_location_description?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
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
  id: string;
  product_id: string | null;
  product_name: string;
  producer_id: string | null;
  quantity: number;
  unit_price: number;
  shipment_status: 'pendiente' | 'enviado';
}

export interface DatabaseOrder {
  id: string;
  buyer_id: string;
  buyer_name: string;
  total_price: number;
  notes?: string | null;
  status: 'pendiente' | 'coordinando' | 'completado' | 'cancelado';
  payment_status: 'pagado_simulado' | 'sin_pago';
  created_at: string;
  order_items: DatabaseOrderItem[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

interface DatabaseContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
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
    vendorLocationType: p.vendor_location_type || undefined,
    vendorLocationDescription: p.vendor_location_description || undefined,
    address: p.address || undefined,
    latitude: p.latitude ?? undefined,
    longitude: p.longitude ?? undefined,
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

function mapDatabaseOrder(order: DatabaseOrder): SimulatedOrder {
  return {
    id: order.id,
    buyerId: order.buyer_id,
    buyerName: order.buyer_name,
    totalPrice: Number(order.total_price),
    notes: order.notes || '',
    paymentStatus: order.payment_status,
    createdAt: order.created_at,
    items: (order.order_items || []).map(item => ({
      databaseId: item.id,
      productId: item.product_id || '',
      productName: item.product_name || 'Producto eliminado',
      producerId: item.producer_id || '',
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
      shipmentStatus: item.shipment_status,
    })),
  };
}

export const SupabaseService = {
  async submitContactMessage(input: {
    name: string;
    email: string;
    message: string;
  }): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('El formulario no está conectado a Supabase y no puede guardar el mensaje.');
    }

    const { error } = await supabase.from('contact_messages').insert({
      name: input.name.trim(),
      email: input.email.trim(),
      message: input.message.trim(),
    });

    if (error) {
      throw new Error(`No se pudo guardar el mensaje: ${error.message}`);
    }
  },

  async getContactMessages(): Promise<ContactMessage[]> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para consultar los mensajes.');
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .select('id, name, email, message, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`No se pudieron cargar los mensajes: ${error.message}`);
    }

    return ((data || []) as DatabaseContactMessage[]).map(message => ({
      id: message.id,
      name: message.name,
      email: message.email,
      message: message.message,
      createdAt: message.created_at,
    }));
  },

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

    if (error) {
      throw new Error(`No se pudieron cargar los perfiles de Supabase: ${error.message}`);
    }
    if (!data) {
      throw new Error('Supabase no devolvió los perfiles registrados.');
    }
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

  async updateVendorLocationDescription(userId: string, description: string): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para actualizar la ubicación.');
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ vendor_location_description: description })
      .eq('id', userId)
      .select('id')
      .maybeSingle();

    if (error) {
      throw new Error(`No se pudo actualizar la ubicación del puesto: ${error.message}`);
    }
    if (!data) {
      throw new Error('No se actualizó la ubicación. Verifica tu sesión y vuelve a intentarlo.');
    }
  },

  async deleteUserAccount(userId: string): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para eliminar cuentas.');
    }

    const { error } = await supabase.rpc('delete_user_by_admin', {
      p_user_id: userId,
    });
    if (error) {
      if (error.code === 'PGRST202') {
        throw new Error(
          'Supabase aún no reconoce la función para eliminar cuentas. Ejecuta docs/admin_delete_user_migration.sql en el SQL Editor de Supabase y vuelve a intentarlo.'
        );
      }
      throw new Error(`No se pudo eliminar la cuenta: ${error.message}`);
    }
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
        stock: product.stock,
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
    if (updates.stock !== undefined) dbUpdates.stock = updates.stock;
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
  async getOrders(): Promise<SimulatedOrder[]> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para consultar el historial de compras.');
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      throw new Error(`No se pudo verificar la sesión para consultar pedidos: ${sessionError.message}`);
    }
    if (!sessionData.session) {
      throw new Error('Inicia sesión con una cuenta de Supabase para consultar los pedidos guardados en la base de datos.');
    }

    const { data, error } = await supabase
      .from('orders')
      .select('id, buyer_id, buyer_name, total_price, notes, status, payment_status, created_at, order_items(id, product_id, product_name, producer_id, quantity, unit_price, shipment_status)')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`No se pudo cargar el historial de pedidos: ${error.message}`);
    }
    if (!data) {
      throw new Error('Supabase no devolvió los pedidos guardados.');
    }
    return (data as DatabaseOrder[]).map(mapDatabaseOrder);
  },

  async createSimulatedOrder(
    items: Array<{
      productId: string;
      productName: string;
      producerId: string;
      quantity: number;
      unitPrice: number;
    }>,
    notes: string
  ): Promise<SimulatedOrder> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado; no se puede guardar el pedido en la base de datos.');
    }

    const { data, error } = await supabase.rpc('create_simulated_order', {
      p_items: items.map(item => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
      p_notes: notes.trim() || null,
    });

    if (error || !data) {
      throw new Error(`No se pudo guardar la compra simulada: ${error?.message || 'Supabase no devolvió el pedido.'}`);
    }
    return mapDatabaseOrder(data as DatabaseOrder);
  },

  async markSimulatedShipmentSent(orderItemId: string): Promise<void> {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado para actualizar los envíos.');
    }

    const { error } = await supabase.rpc('mark_simulated_shipment_sent', {
      p_order_item_id: orderItemId,
    });
    if (error) {
      throw new Error(`No se pudo actualizar el envío simulado: ${error.message}`);
    }
  },
};
