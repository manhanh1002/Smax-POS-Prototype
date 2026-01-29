export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface OrderItem {
  productId: number;
  variantId?: string; // Added variant support
  isBundle?: boolean; // Is this a bundle?
  productName: string;
  quantity: number;
  price: number;
  originalPrice?: number; // For bundle discount calculation
  bundleComponents?: {
    productId: number;
    productName: string;
    quantity: number;
    variantId?: string;
  }[];
}

export interface Order {
  id: string; // e.g., "ORD-20250127-001"
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string; // ISO Date
  updatedAt: string;
  shippingAddress?: string;
  
  // Extended fields
  warehouseId?: number;
  carrierId?: string;
  shippingFee?: number;
  discountAmount?: number;
  promoCode?: string; // Code used for discount
  paymentMethod?: string;
  note?: string;

  // PRD New Fields
  saleStaffId?: string; // NV bán hàng
  fulfillmentStaffId?: string; // NV xử lý đơn
  tags?: string[]; // Mảng các tag
  channelType?: 'online' | 'in_store';
  channelSourceId?: string; // ID của Fanpage/Account hoặc Store
  channelPlatform?: string; // facebook, instagram, etc.
  packageDimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  options: string[]; // ["Red", "S"]
  price: number;
  costPrice?: number;
  stock: number;
}

export interface ProductAttribute {
  id: string;
  name: string; // "Color", "Size"
  values: string[]; // ["Red", "Blue"], ["S", "M"]
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  costPrice?: number;
  stock: number;
  category: string;
  image?: string;
  images?: string[]; // Additional images
  video?: string; // Video URL
  status: 'active' | 'inactive';
  description?: string;
  
  // Variant fields
  hasVariants?: boolean;
  variantType?: 'regular' | 'food'; // regular or topping/food
  attributes?: ProductAttribute[];
  variants?: ProductVariant[];
  
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BundleItem {
  productId: number;
  productName: string;
  quantity: number;
  price?: number; // Snapshot of price at bundle creation
}

export interface Bundle {
  id: number;
  name: string;
  sku: string;
  price: number;
  items: BundleItem[];
  status: 'active' | 'inactive';
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export type SalesChannel = 'POS' | 'Facebook' | 'Shopee' | 'Lazada' | 'Tiktok' | 'Website';

export interface Warehouse {
  id: number;
  name: string;
  code: string;
  address?: string;
  manager?: string;
  isDefault: boolean;
  linkedChannels: SalesChannel[];
  createdAt: string;
  updatedAt: string;
}

export interface WarehouseStock {
  id: string; // "wh_{id}_prod_{id}" or "wh_{id}_prod_{id}_var_{varId}"
  warehouseId: number;
  productId: number;
  variantId?: string;
  quantity: number;
}

export type TransferStatus = 'pending' | 'completed' | 'cancelled';

export interface TransferItem {
  productId: number;
  variantId?: string;
  productName: string;
  sku: string;
  quantity: number;
}

export interface StockTransfer {
  id: string; // "TRF-2025..."
  sourceWarehouseId: number;
  destWarehouseId: number;
  sourceWarehouseName: string;
  destWarehouseName: string;
  items: TransferItem[];
  status: TransferStatus;
  note?: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethod {
  id: string;
  name: string; // "Tiền mặt", "Momo", "VietQR", "COD"
  type: 'cash' | 'bank_transfer' | 'wallet' | 'cod';
  status: 'active' | 'inactive';
  config?: {
    bankName?: string;
    accountNumber?: string;
    accountName?: string;
    qrTemplate?: string;
    apiKey?: string;
    fee?: number; // for COD
  };
  icon?: string;
}

export interface InvoiceTemplate {
  id: string;
  companyName: string;
  taxId: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  headerNote?: string; // "Hóa đơn GTGT"
  footerNote?: string; // "Cảm ơn quý khách"
  templateColor: string; // Hex code
}

export interface Invoice {
  id: string; // "INV-2025..."
  transactionId: string;
  orderId: string;
  customerName: string;
  amount: number;
  issuedDate: string;
  status: 'issued' | 'draft' | 'cancelled';
  url?: string; // Link to PDF
}

export type TransactionType = 'import' | 'sale' | 'adjustment' | 'return' | 'transfer_in' | 'transfer_out';

export interface InventoryTransaction {
  id: string;
  productId: number;
  variantId?: string;
  productName: string;
  sku: string;
  type: TransactionType;
  quantityChange: number;
  newStock: number;
  warehouseId: number;
  warehouseName: string;
  costPrice?: number;
  reason?: string;
  createdAt: string;
  referenceId?: string;
}

// --- Shipping Types ---

export type ShipmentStatus = 'pending' | 'ready_to_pick' | 'picking' | 'delivering' | 'delivered' | 'returned' | 'cancelled';

export interface ShipmentHistory {
  status: ShipmentStatus;
  description: string;
  timestamp: string;
}

export interface Shipment {
  id: string; // SHP-001
  orderId: string; // ORD-001
  carrierId: string; // 'ghtk' | 'ghn' | 'viettel'
  carrierName: string; // Giao Hàng Tiết Kiệm
  trackingCode: string; // Mã vận đơn
  codAmount: number; // Tiền thu hộ
  shippingFee: number; // Phí ship
  status: ShipmentStatus;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  createdAt: string;
  updatedAt: string;
  history: ShipmentHistory[];
  
  // New fields synced from Order
  fulfillmentStaffId?: string;
  warehouseId?: number;
  packageDimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export interface Carrier {
  id: string; // 'ghtk'
  name: string;
  shortName: string;
  logo: string;
  status: 'connected' | 'disconnected';
  config?: {
    token: string;
    shopId?: string;
  };
}

export type CODStatus = 'pending' | 'confirmed' | 'paid';

export interface CODSession {
  id: string; // COD-20250127-01
  carrierId: string;
  carrierName: string;
  startDate: string;
  endDate: string;
  totalCod: number; // Tổng tiền COD ĐVVC thu
  totalFee: number; // Tổng phí vận chuyển
  netAmount: number; // Thực nhận (COD - Fee)
  status: CODStatus;
  shipmentCount: number;
  shipmentIds: string[]; // List of shipment IDs included in this session
  createdAt: string;
}

// --- Promotion Types ---

export type DiscountType = 'percentage' | 'fixed_amount' | 'free_shipping';
export type DiscountScope = 'order' | 'products' | 'categories';

export interface Promotion {
  id: string;
  code: string; // Unique, Uppercase
  title: string; // Description name
  type: DiscountType;
  value: number; // 10 for 10%, 50000 for 50k. 0 for free_shipping.
  
  scope: DiscountScope;
  targetIds?: number[]; // IDs of products or categories if scope is specific
  targetNames?: string[]; // Snapshot of names for display
  
  minOrderValue?: number;
  minQuantity?: number;
  
  usageLimit?: number; // Total max usages
  usageCount: number; // Current usages
  limitPerCustomer?: boolean;
  
  startDate: string; // ISO Date
  endDate?: string; // ISO Date, optional
  
  status: 'active' | 'scheduled' | 'expired' | 'disabled';
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address?: string; // Full address string
  email?: string;
  
  // New fields per PRD
  province?: string;
  district?: string;
  ward?: string; // Optional but good to have
  specificAddress?: string; // Street/Number
  company?: string;
  customFields?: Record<string, string>;

  createdAt: string;
  updatedAt: string;
}
