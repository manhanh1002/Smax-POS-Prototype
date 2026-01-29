export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'staff' | 'manager'; // System role
  // Functional roles for order processing
  isSales: boolean;      // Can be assigned as "NV bán hàng"
  isFulfillment: boolean; // Can be assigned as "NV xử lý đơn"
  avatar?: string;
}

export interface SalesChannel {
  id: string;
  platform: 'facebook' | 'instagram' | 'zalo' | 'website' | 'shopee' | 'lazada' | 'tiktok';
  name: string; // e.g. "Fanpage Áo Thun", "Insta Shop"
  connectedAt: string;
  status: 'active' | 'disconnected' | 'error';
  avatar?: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
  warehouseId: string; // Linked warehouse
  isDefault: boolean;
}
