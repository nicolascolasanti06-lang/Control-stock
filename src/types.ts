export type Category =
  | 'Herramientas Manuales'
  | 'Herramientas Eléctricas'
  | 'Bulonería y Tornillos'
  | 'Plomería y Agua'
  | 'Electricidad e Iluminación'
  | 'Pinturas y Adhesivos'
  | 'Cerrajería y Herrajes'
  | 'Construcción y Materiales'
  | 'Jardinería y Camping'
  | 'Protección Personal'
  | 'Otros';

export type UnitOfMeasure =
  | 'Unidad (Un)'
  | 'Caja'
  | 'Metros (m)'
  | 'Kilos (kg)'
  | 'Litros (L)'
  | 'Paquete'
  | 'Juego / Set'
  | 'Rollos';

export interface Product {
  id: string;
  code: string; // SKU or Barcode
  name: string;
  category: Category;
  unit: UnitOfMeasure;
  stock: number;
  minStock: number;
  costPrice: number; // Precio de costo
  profitMargin: number; // Porcentaje de ganancia (e.g., 40%)
  sellingPrice: number; // Precio de venta sugerido
  supplierId?: string;
  supplierName?: string;
  location?: string; // Estantería / Casillero (e.g., "Estante B-3")
  description?: string;
  updatedAt: string;
}

export type MovementType = 'ENTRADA' | 'SALIDA_VENTA' | 'AJUSTE' | 'DEVOLUCION';

export interface StockMovement {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  type: MovementType;
  quantity: number; // positive or negative adjustment count
  previousStock: number;
  newStock: number;
  reason: string;
  date: string;
  operator?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discountPercent?: number;
  unitPrice: number;
}

export type PaymentMethod = 'Efectivo' | 'Transferencia / Débito' | 'Tarjeta de Crédito' | 'Cuenta Corriente';

export interface SaleRecord {
  id: string;
  items: {
    productId: string;
    productName: string;
    productCode: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  date: string;
  ticketNumber: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  categorySpecialty?: string;
  notes?: string;
}

export type ActiveTab = 'inventory' | 'pos' | 'low-stock' | 'movements' | 'suppliers' | 'reports';
