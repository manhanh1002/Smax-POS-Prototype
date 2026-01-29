import { Order, OrderStatus } from '../types';
import { storage } from './storage';
import { warehouseService } from './warehouseService';
import { shippingService } from './shippingService';
import { productService } from './productService';
import { bundleService } from './bundleService';
import { promotionService } from './promotionService';

const STORAGE_KEY = 'smax_pos_orders';

const generateMockOrders = (): Order[] => {
  const statuses: OrderStatus[] = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];
  const names = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Thị D', 'Hoàng Văn E', 'Đỗ Thị F', 'Vũ Văn G', 'Ngô Thị H'];
  
  return Array.from({ length: 25 }).map((_, i) => {
    const id = `ORD-202501${String(27 - i % 20).padStart(2, '0')}-${String(i + 1).padStart(3, '0')}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const itemsCount = Math.floor(Math.random() * 5) + 1;
    const items = Array.from({ length: itemsCount }).map((_, j) => ({
      productId: j + 1,
      productName: `Sản phẩm ${j + 1}`,
      quantity: Math.floor(Math.random() * 3) + 1,
      price: (Math.floor(Math.random() * 5) + 1) * 100000,
    }));
    
    const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    
    return {
      id,
      customerId: `CUS-${i + 1}`,
      customerName: names[i % names.length],
      customerPhone: `090${Math.floor(Math.random() * 10000000)}`,
      items,
      totalAmount,
      status,
      paymentStatus: Math.random() > 0.3 ? 'paid' : 'pending',
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
      shippingAddress: '123 Đường ABC, Quận 1, TP.HCM',
      warehouseId: 1 // Default warehouse
    };
  });
};

export const orderService = {
  getAll: (): Order[] => {
    const orders = storage.get<Order[]>(STORAGE_KEY, []);
    if (orders.length === 0) {
      const mocks = generateMockOrders();
      storage.set(STORAGE_KEY, mocks);
      return mocks;
    }
    return orders;
  },

  getById: (id: string): Order | undefined => {
    const orders = orderService.getAll();
    return orders.find(o => o.id === id);
  },

  create: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Order => {
    const orders = orderService.getAll();
    const newOrder: Order = {
      ...order,
      id: `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(orders.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    storage.set(STORAGE_KEY, [newOrder, ...orders]);

    // --- Side Effects ---

    // 1. Update Inventory
    // If warehouseId is provided (it should be), deduct stock
    if (newOrder.warehouseId) {
        newOrder.items.forEach(item => {
            if (item.isBundle) {
                // Handle Bundle Stock Deduction
                if (item.bundleComponents && item.bundleComponents.length > 0) {
                    // Use user-selected components (with variants)
                    item.bundleComponents.forEach(comp => {
                         const totalDeduct = item.quantity * comp.quantity;
                         const variantId = comp.variantId === "" ? undefined : comp.variantId;

                         // 1. Update Warehouse Stock
                         warehouseService.updateStock(
                             newOrder.warehouseId!,
                             comp.productId,
                             -totalDeduct,
                             variantId
                         );

                         // 2. Update Global Product Stock
                         productService.updateStock(
                             comp.productId,
                             -totalDeduct,
                             variantId
                         );
                    });
                } else {
                    // Fallback to definition if no components tracked (should not happen for new orders)
                    const bundle = bundleService.getById(item.productId);
                    if (bundle) {
                        bundle.items.forEach(bundleItem => {
                            // Calculate total quantity to deduct: bundle quantity * item quantity in bundle
                            const totalDeduct = item.quantity * bundleItem.quantity;
                            
                            // 1. Update Warehouse Stock
                            warehouseService.updateStock(
                                newOrder.warehouseId!,
                                bundleItem.productId,
                                -totalDeduct
                            );
                            
                            // 2. Update Global Product Stock
                            productService.updateStock(
                                bundleItem.productId,
                                -totalDeduct
                            );
                        });
                    }
                }
            } else {
                // Normalize variantId to undefined if it's an empty string
                const variantId = item.variantId === "" ? undefined : item.variantId;
                
                // 1a. Update Warehouse Stock (Local)
                warehouseService.updateStock(
                    newOrder.warehouseId!, 
                    item.productId, 
                    -item.quantity, 
                    variantId
                );

                // 1b. Update Product Stock (Global)
                productService.updateStock(
                    item.productId,
                    -item.quantity,
                    variantId
                );
            }
        });
    }

    // 2. Create Shipment if carrier selected
    if (newOrder.carrierId) {
        // Ensure shipping service is aware
        const carrier = shippingService.getCarriers().find(c => c.id === newOrder.carrierId);
        
        // Log for debugging
        console.log(`Creating shipment for order ${newOrder.id} via ${carrier?.name}`);
        
        shippingService.createShipment({
            orderId: newOrder.id,
            carrierId: newOrder.carrierId,
            carrierName: carrier?.name || '',
            codAmount: newOrder.paymentMethod === 'cod' ? newOrder.totalAmount : 0,
            shippingFee: newOrder.shippingFee || 0,
            customerName: newOrder.customerName,
            customerPhone: newOrder.customerPhone,
            customerAddress: newOrder.shippingAddress || 'Chưa cập nhật',
        });
    }

    // 3. Payment
    // PaymentService currently mocks/derives transactions from orders,
    // so saving the order with paymentMethod (which we added to Order type) is sufficient.

    // 4. Update Promotion Usage
    if (newOrder.promoCode) {
        promotionService.incrementUsage(newOrder.promoCode);
    }

    return newOrder;
  },

  update: (id: string, updates: Partial<Order>): Order | null => {
    const orders = orderService.getAll();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) return null;
    
    const updatedOrder = { ...orders[index], ...updates, updatedAt: new Date().toISOString() };
    orders[index] = updatedOrder;
    storage.set(STORAGE_KEY, orders);
    return updatedOrder;
  },

  delete: (id: string): boolean => {
    const orders = orderService.getAll();
    const newOrders = orders.filter(o => o.id !== id);
    if (newOrders.length === orders.length) return false;
    
    storage.set(STORAGE_KEY, newOrders);
    return true;
  }
};
