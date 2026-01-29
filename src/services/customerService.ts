import { storage } from './storage';
import { Customer } from '../types';

const STORAGE_KEY = 'customers';

const MOCK_CUSTOMERS: Customer[] = [
  { 
    id: 'CUS-001', 
    name: 'Nguyễn Văn A', 
    phone: '0901234567', 
    address: '123 Lê Lợi, P. Bến Thành, Q.1, TP.HCM', 
    province: 'TP.HCM',
    district: 'Quận 1',
    specificAddress: '123 Lê Lợi',
    company: 'Công ty ABC',
    createdAt: new Date().toISOString(), 
    updatedAt: new Date().toISOString() 
  },
  { 
    id: 'CUS-002', 
    name: 'Trần Thị B', 
    phone: '0909876543', 
    address: '456 Nguyễn Huệ, P. Bến Nghé, Q.1, TP.HCM', 
    province: 'TP.HCM',
    district: 'Quận 1',
    specificAddress: '456 Nguyễn Huệ',
    createdAt: new Date().toISOString(), 
    updatedAt: new Date().toISOString() 
  },
  { 
    id: 'CUS-003', 
    name: 'Lê Văn C', 
    phone: '0912345678', 
    address: '789 Trần Hưng Đạo, P.1, Q.5, TP.HCM', 
    province: 'TP.HCM',
    district: 'Quận 5',
    specificAddress: '789 Trần Hưng Đạo',
    company: 'Tech Solutions',
    customFields: { 'Loại khách': 'VIP', 'Nguồn': 'Facebook' },
    createdAt: new Date().toISOString(), 
    updatedAt: new Date().toISOString() 
  },
];

export const customerService = {
  getAll: (): Customer[] => {
    const customers = storage.get<Customer[]>(STORAGE_KEY, []);
    if (customers.length === 0) {
      storage.set(STORAGE_KEY, MOCK_CUSTOMERS);
      return MOCK_CUSTOMERS;
    }
    return customers;
  },

  search: (query: string): Customer[] => {
    const customers = customerService.getAll();
    const lowerQuery = query.toLowerCase();
    return customers.filter(c => 
      c.name.toLowerCase().includes(lowerQuery) || 
      c.phone.includes(query) ||
      c.id.toLowerCase().includes(lowerQuery) ||
      (c.company && c.company.toLowerCase().includes(lowerQuery))
    );
  },

  create: (data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer => {
    const customers = customerService.getAll();
    
    // Auto-generate full address if not provided but components are
    let fullAddress = data.address;
    if (!fullAddress && (data.specificAddress || data.district || data.province)) {
        fullAddress = [data.specificAddress, data.ward, data.district, data.province]
            .filter(Boolean)
            .join(', ');
    }

    const newCustomer: Customer = {
      ...data,
      address: fullAddress,
      id: `CUS-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEY, [newCustomer, ...customers]);
    return newCustomer;
  },

  update: (id: string, updates: Partial<Customer>): Customer | null => {
      const customers = customerService.getAll();
      const index = customers.findIndex(c => c.id === id);
      if (index === -1) return null;

      const updatedCustomer = {
          ...customers[index],
          ...updates,
          updatedAt: new Date().toISOString()
      };
      
      // Update address if components changed
      if (
          updates.specificAddress !== undefined || 
          updates.district !== undefined || 
          updates.province !== undefined || 
          updates.ward !== undefined
      ) {
         const base = { ...customers[index], ...updates };
         updatedCustomer.address = [base.specificAddress, base.ward, base.district, base.province]
            .filter(Boolean)
            .join(', ');
      }

      customers[index] = updatedCustomer;
      storage.set(STORAGE_KEY, customers);
      return updatedCustomer;
  },

  delete: (id: string): boolean => {
      const customers = customerService.getAll();
      const newCustomers = customers.filter(c => c.id !== id);
      if (newCustomers.length === customers.length) return false;
      storage.set(STORAGE_KEY, newCustomers);
      return true;
  }
};
