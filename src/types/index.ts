export type UserRole = 'admin' | 'vendedor' | 'cliente';

export type VendorStatus = 'pendiente' | 'aprobado' | 'rechazado';

export type VendorLocationType = 'local_fisico' | 'ambulante';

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
  vendorLocationType?: VendorLocationType;
  vendorLocationDescription?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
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
  vendorLocationType?: VendorLocationType;
  vendorLocationDescription?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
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
  stock: number;
  status?: 'activo' | 'inactivo';
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type SimulatedOrderItem = {
  databaseId?: string;
  productId: string;
  productName: string;
  producerId: string;
  quantity: number;
  unitPrice: number;
  shipmentStatus: 'pendiente' | 'enviado';
};

export type SimulatedOrder = {
  id: string;
  buyerId: string;
  buyerName: string;
  items: SimulatedOrderItem[];
  totalPrice: number;
  notes: string;
  paymentStatus: 'pagado_simulado' | 'sin_pago';
  createdAt: string;
};
