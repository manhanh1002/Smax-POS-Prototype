import { Employee, SalesChannel, Store } from "../types/settings";
import { warehouseService } from "./warehouseService";

// Mock Data
const MOCK_EMPLOYEES: Employee[] = [
  { id: 'EMP001', name: 'Nguyễn Văn A', email: 'a.nguyen@example.com', phone: '0901234567', role: 'manager', isSales: true, isFulfillment: true, avatar: 'https://ui-avatars.com/api/?name=Nguyen+Van+A' },
  { id: 'EMP002', name: 'Trần Thị B', email: 'b.tran@example.com', phone: '0902345678', role: 'staff', isSales: true, isFulfillment: false, avatar: 'https://ui-avatars.com/api/?name=Tran+Thi+B' },
  { id: 'EMP003', name: 'Lê Văn C', email: 'c.le@example.com', phone: '0903456789', role: 'staff', isSales: false, isFulfillment: true, avatar: 'https://ui-avatars.com/api/?name=Le+Van+C' },
  { id: 'EMP004', name: 'Phạm Thị D', email: 'd.pham@example.com', phone: '0904567890', role: 'staff', isSales: true, isFulfillment: true, avatar: 'https://ui-avatars.com/api/?name=Pham+Thi+D' },
];

const MOCK_CHANNELS: SalesChannel[] = [
  { id: 'CH001', platform: 'facebook', name: 'Fanpage Thời Trang Nam', connectedAt: '2023-01-15T10:00:00Z', status: 'active' },
  { id: 'CH002', platform: 'facebook', name: 'Fanpage Phụ Kiện', connectedAt: '2023-02-20T14:30:00Z', status: 'active' },
  { id: 'CH003', platform: 'instagram', name: 'Insta Shop Official', connectedAt: '2023-03-10T09:15:00Z', status: 'active' },
  { id: 'CH004', platform: 'zalo', name: 'Zalo OA Cửa Hàng', connectedAt: '2023-04-05T11:00:00Z', status: 'disconnected' },
  { id: 'CH005', platform: 'website', name: 'Website Chính Thức', connectedAt: '2023-01-01T00:00:00Z', status: 'active' },
];

const MOCK_STORES: Store[] = [
  { id: 'STR001', name: 'Cửa hàng Quận 1', address: '123 Nguyễn Huệ, Q1, TP.HCM', phone: '0281234567', warehouseId: '1', isDefault: true },
  { id: 'STR002', name: 'Cửa hàng Quận 7', address: '456 Nguyễn Thị Thập, Q7, TP.HCM', phone: '0287654321', warehouseId: '2', isDefault: false },
];

const STORAGE_KEYS = {
  EMPLOYEES: 'settings_employees',
  CHANNELS: 'settings_channels',
  STORES: 'settings_stores',
};

// Helper to init data
const initData = (key: string, mock: any[]) => {
  if (!localStorage.getItem(key)) {
    localStorage.setItem(key, JSON.stringify(mock));
  }
};

export const settingsService = {
  initialize() {
    initData(STORAGE_KEYS.EMPLOYEES, MOCK_EMPLOYEES);
    initData(STORAGE_KEYS.CHANNELS, MOCK_CHANNELS);
    initData(STORAGE_KEYS.STORES, MOCK_STORES);
  },

  // Employees
  getEmployees(): Employee[] {
    this.initialize();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.EMPLOYEES) || '[]');
  },
  
  updateEmployee(id: string, updates: Partial<Employee>) {
    const items = this.getEmployees();
    const index = items.findIndex(i => i.id === id);
    if (index > -1) {
      items[index] = { ...items[index], ...updates };
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(items));
      return items[index];
    }
    return null;
  },

  // Channels
  getChannels(): SalesChannel[] {
    this.initialize();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CHANNELS) || '[]');
  },

  // Stores
  getStores(): Store[] {
    this.initialize();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.STORES) || '[]');
  },

  createStore(data: Omit<Store, 'id'>): Store {
    const items = this.getStores();
    const newItem: Store = {
      ...data,
      id: `STR${Date.now()}`,
    };
    items.push(newItem);
    localStorage.setItem(STORAGE_KEYS.STORES, JSON.stringify(items));
    return newItem;
  },
  
  deleteStore(id: string) {
      const items = this.getStores();
      const newItems = items.filter(s => s.id !== id);
      localStorage.setItem(STORAGE_KEYS.STORES, JSON.stringify(newItems));
  }
};
