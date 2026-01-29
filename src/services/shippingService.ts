import { Shipment, Carrier, ShipmentStatus, CODSession } from "../types";
import { storage } from "./storage";
import { orderService } from "./orderService";

const SHIPMENT_KEY = "shipments";
const CARRIER_KEY = "carriers";
const COD_KEY = "cod_sessions";

// Initial Mock Carriers (Fake Connected as per request)
const DEFAULT_CARRIERS: Carrier[] = [
  {
    id: "ghtk",
    name: "Giao Hàng Tiết Kiệm",
    shortName: "GHTK",
    logo: "https://example.com/ghtk.png",
    status: "connected",
    config: {
        token: "fake_token_ghtk_123456",
    }
  },
  {
    id: "ghn",
    name: "Giao Hàng Nhanh",
    shortName: "GHN",
    logo: "https://example.com/ghn.png",
    status: "connected",
    config: {
        token: "fake_token_ghn_abcdef",
        shopId: "12345"
    }
  },
  {
    id: "viettel",
    name: "Viettel Post",
    shortName: "VTP",
    logo: "https://example.com/viettel.png",
    status: "disconnected",
  },
];

// Deprecated static MOCK_SHIPMENTS removed; shipments now sync with orders

// Deprecated static MOCK_COD_SESSIONS removed; sessions now derive from shipments dynamically

const generateTrackingCode = (carrierShortName: string) => {
  return `${carrierShortName}${Math.floor(100000 + Math.random() * 900000)}`;
};

const randomFrom = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const generateShipmentsFromOrders = (orders: ReturnType<typeof orderService.getAll>, carriers: Carrier[]): Shipment[] => {
  const connectedCarriers = carriers.length > 0 ? carriers : DEFAULT_CARRIERS.filter(c => c.status === 'connected');
  return orders
    .filter(o => o.status !== 'cancelled')
    .map((o, idx) => {
      const carrier = connectedCarriers[idx % connectedCarriers.length];
      const trackingCode = generateTrackingCode(carrier.shortName);
      // Randomize shipment status based on logical mapping from order status
      const statusCandidates: ShipmentStatus[] =
        o.status === 'new'
          ? ['pending', 'ready_to_pick']
          : o.status === 'processing'
          ? ['ready_to_pick', 'picking']
          : o.status === 'shipped'
          ? ['delivering', 'delivered']
          : ['delivered', 'returned'];
      const status = randomFrom(statusCandidates);
      const shippingFee = 20000 + (idx % 3) * 10000; // 20k-40k
      const codAmount = o.paymentStatus === 'pending' ? Math.round(o.totalAmount) : 0;

      const history = [
        {
          status,
          description:
            status === 'ready_to_pick'
              ? 'Đơn hàng chờ lấy hàng'
              : status === 'picking'
              ? 'Đang lấy hàng tại kho'
              : status === 'delivering'
              ? 'Đơn hàng đang giao'
              : status === 'delivered'
              ? 'Đơn hàng đã giao thành công'
              : 'Đơn hàng đã hoàn',
          timestamp: o.updatedAt
        }
      ];

      return {
        id: `SHP-${o.id.replace('ORD-', '')}`,
        orderId: o.id,
        carrierId: carrier.id,
        carrierName: carrier.name,
        trackingCode,
        codAmount,
        shippingFee,
        status,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        customerAddress: o.shippingAddress || 'Chưa có địa chỉ',
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
        history,
        fulfillmentStaffId: o.fulfillmentStaffId,
        warehouseId: o.warehouseId,
        packageDimensions: o.packageDimensions
      } as Shipment;
    });
};

export const shippingService = {
  // --- Carriers ---
  getCarriers: (): Carrier[] => {
    const carriers = storage.get<Carrier[]>(CARRIER_KEY, []);
    if (carriers.length === 0) {
      storage.set(CARRIER_KEY, DEFAULT_CARRIERS);
      return DEFAULT_CARRIERS;
    }
    // Ensure mock carriers are connected if they were somehow reset or not present
    const ghtk = carriers.find(c => c.id === 'ghtk');
    if (ghtk && ghtk.status !== 'connected') {
        // Force update for demo purpose if needed, but let's respect storage usually.
        // However, user asked to "fake 2 connected", so let's check if we should re-init
    }
    return carriers;
  },

  updateCarrierConfig: (id: string, config: { token: string; shopId?: string }) => {
    const carriers = shippingService.getCarriers();
    const index = carriers.findIndex((c) => c.id === id);
    if (index > -1) {
      carriers[index].status = "connected";
      carriers[index].config = config;
      storage.set(CARRIER_KEY, carriers);
    }
  },

  disconnectCarrier: (id: string) => {
    const carriers = shippingService.getCarriers();
    const index = carriers.findIndex((c) => c.id === id);
    if (index > -1) {
      carriers[index].status = "disconnected";
      delete carriers[index].config;
      storage.set(CARRIER_KEY, carriers);
    }
  },

  // --- Shipments ---
  getAllShipments: (): Shipment[] => {
    const shipmentsInStore = storage.get<Shipment[]>(SHIPMENT_KEY, []);
    const orders = orderService.getAll();
    const expectedOrders = orders.filter(o => o.status !== 'cancelled');
    const carriers = shippingService.getCarriers().filter(c => c.status === 'connected');

    let finalShipments = [...shipmentsInStore];
    let hasChanges = false;

    // 1. If store is completely empty, generate mocks for all existing orders
    if (shipmentsInStore.length === 0 && expectedOrders.length > 0) {
        finalShipments = generateShipmentsFromOrders(orders, carriers);
        hasChanges = true;
    } else {
        // 2. Check for missing shipments (new orders that don't have shipment yet)
        // Note: orderService.create() calls createShipment(), so usually this is covered.
        // But for mock data initialization or if sync failed, we check here.
        
        // Find orders that are NOT in shipments
        const missingOrders = expectedOrders.filter(o => !shipmentsInStore.find(s => s.orderId === o.id));
        
        if (missingOrders.length > 0) {
            // Generate shipments ONLY for missing orders
            // We need to pass ONLY missing orders to generator, but generator takes all orders list...
            // Let's manually generate for missing ones using the helper logic
            const newShipments = missingOrders.map((o, idx) => {
                 // Re-use logic from generateShipmentsFromOrders but for single item
                 // We need to access helper functions or just duplicate logic briefly for safety
                 const carrier = carriers.length > 0 ? carriers[idx % carriers.length] : DEFAULT_CARRIERS[0];
                 const trackingCode = `${carrier.shortName}${Math.floor(100000 + Math.random() * 900000)}`;
                 
                 return {
                    id: `SHP-${o.id.replace('ORD-', '')}`,
                    orderId: o.id,
                    carrierId: carrier.id,
                    carrierName: carrier.name,
                    trackingCode,
                    codAmount: o.paymentStatus === 'pending' ? Math.round(o.totalAmount) : 0,
                    shippingFee: o.shippingFee || 20000,
                    status: 'ready_to_pick', // New syncs start as ready
                    customerName: o.customerName,
                    customerPhone: o.customerPhone,
                    customerAddress: o.shippingAddress || 'Chưa có địa chỉ',
                    createdAt: o.createdAt,
                    updatedAt: o.updatedAt,
                    history: [{
                        status: 'ready_to_pick',
                        description: 'Đơn hàng được đồng bộ tự động',
                        timestamp: o.createdAt
                    }],
                    fulfillmentStaffId: o.fulfillmentStaffId,
                    warehouseId: o.warehouseId,
                    packageDimensions: o.packageDimensions
                 } as Shipment;
            });
            
            finalShipments = [...finalShipments, ...newShipments];
            hasChanges = true;
        }
    }

    if (hasChanges) {
      storage.set(SHIPMENT_KEY, finalShipments);
    }

    return finalShipments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createShipment: (data: Omit<Shipment, "id" | "trackingCode" | "status" | "createdAt" | "updatedAt" | "history">): Shipment => {
    const shipments = shippingService.getAllShipments();
    const carrier = shippingService.getCarriers().find(c => c.id === data.carrierId);
    
    // Mock API Call to Carrier to get Tracking Code
    const trackingCode = generateTrackingCode(carrier?.shortName || "SHIP");
    
    const newShipment: Shipment = {
      ...data,
      id: `SHP-${Date.now()}`,
      trackingCode,
      status: "ready_to_pick",
      carrierName: carrier?.name || "Unknown Carrier",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: [
        {
          status: "ready_to_pick",
          description: "Đơn hàng đã được tạo và chờ lấy hàng",
          timestamp: new Date().toISOString(),
        }
      ]
    };

    storage.set(SHIPMENT_KEY, [newShipment, ...shipments]);
    return newShipment;
  },

  updateStatus: (id: string, status: ShipmentStatus, description?: string) => {
    const shipments = shippingService.getAllShipments();
    const index = shipments.findIndex(s => s.id === id);
    
    if (index > -1) {
      const shipment = shipments[index];
      shipment.status = status;
      shipment.updatedAt = new Date().toISOString();
      shipment.history.push({
        status,
        description: description || `Cập nhật trạng thái: ${status}`,
        timestamp: new Date().toISOString(),
      });
      
      shipments[index] = shipment;
      storage.set(SHIPMENT_KEY, shipments);
    }
  },

  // Mock function to simulate status updates over time (for demo purpose)
  mockSimulateMovement: (id: string) => {
    const sequence: ShipmentStatus[] = ['ready_to_pick', 'picking', 'delivering', 'delivered'];
    const shipments = shippingService.getAllShipments();
    const shipment = shipments.find(s => s.id === id);
    
    if (shipment) {
      const currentIndex = sequence.indexOf(shipment.status);
      if (currentIndex > -1 && currentIndex < sequence.length - 1) {
        const nextStatus = sequence[currentIndex + 1];
        shippingService.updateStatus(id, nextStatus, `Hàng đang di chuyển: ${nextStatus}`);
      }
    }
  },

  // --- COD Reconciliation ---
  getCODSessions: (): CODSession[] => {
      const sessionsInStore = storage.get<CODSession[]>(COD_KEY, []);
      const shipments = shippingService.getAllShipments();
      const carriers = shippingService.getCarriers();
      const byCarrierDate: Record<string, Record<string, Shipment[]>> = {};
      shipments
        .filter(s => ['delivering', 'delivered'].includes(s.status))
        .forEach(s => {
          const dateKey = s.updatedAt.slice(0, 10);
          byCarrierDate[s.carrierId] = byCarrierDate[s.carrierId] || {};
          byCarrierDate[s.carrierId][dateKey] = byCarrierDate[s.carrierId][dateKey] || [];
          byCarrierDate[s.carrierId][dateKey].push(s);
        });

      const generated: CODSession[] = [];
      Object.entries(byCarrierDate).forEach(([carrierId, byDate]) => {
        const carrier = carriers.find(c => c.id === carrierId) || DEFAULT_CARRIERS.find(c => c.id === carrierId)!;
        Object.entries(byDate).forEach(([dateKey, list], jdx) => {
          const totalCod = list.reduce((sum, s) => sum + s.codAmount, 0);
          const totalFee = list.reduce((sum, s) => sum + s.shippingFee, 0);
          const netAmount = totalCod - totalFee;
          const startDate = new Date(dateKey + "T00:00:00Z").toISOString();
          const endDate = new Date(dateKey + "T23:59:59Z").toISOString();
          const status: CODSession["status"] = netAmount > 0 ? 'pending' : 'confirmed';
          generated.push({
            id: `COD-${dateKey}-${String(jdx + 1).padStart(2, '0')}`,
            carrierId,
            carrierName: carrier.name,
            startDate,
            endDate,
            totalCod,
            totalFee,
            netAmount,
            status,
            shipmentCount: list.length,
            shipmentIds: list.map(s => s.id),
            createdAt: new Date().toISOString()
          });
        });
      });

      const sessions = generated.length > 0 ? generated : sessionsInStore;
      if (generated.length > 0) {
        storage.set(COD_KEY, sessions);
      }
      return sessions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  confirmCODSession: (id: string) => {
      const sessions = shippingService.getCODSessions();
      const index = sessions.findIndex(s => s.id === id);
      if (index > -1) {
          sessions[index].status = 'confirmed';
          storage.set(COD_KEY, sessions);
      }
  }
};
