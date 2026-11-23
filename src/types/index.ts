export type UserRole = 'admin' | 'vendedor' | 'cliente';

export type VendorStatus = 'pendiente' | 'aprobado' | 'rechazado';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  // Campos específicos de vendedor
  businessName?: string;
  producerType?: string;
  community?: string;
  description?: string;
  image?: string;
  vendorStatus?: VendorStatus;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  description: string;
  image: string;
};

export type Producer = {
  id: string;
  name: string;
  type: string;
  community: string;
  description: string;
  image?: string;
  phone: string;
  email: string;
  vendorStatus?: VendorStatus;
};

export type Product = {
  id: string;
  name: string;
  producerId: string;
  categoryId: string;
  price: number | null;
  description: string;
  image: string;
  location: string;
  available: boolean;
  status?: 'activo' | 'inactivo';
};

export type CartItem = {
  product: Product;
  quantity: number;
};
