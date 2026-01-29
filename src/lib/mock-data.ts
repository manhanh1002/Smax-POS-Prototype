export const mockDashboard = {
  revenue: {
    today: 5000000,
    week: 35000000,
    month: 150000000,
    growth: 12, // percentage
  },
  orders: {
    new: 5,
    processing: 3,
    shipped: 8,
    delivered: 12,
  },
  topProducts: [
    { id: 1, name: "Áo Thun Premium", unitsSold: 120, revenue: 18000000 },
    { id: 2, name: "Quần Jean Slim Fit", unitsSold: 85, revenue: 42500000 },
    { id: 3, name: "Giày Sneaker", unitsSold: 45, revenue: 67500000 },
    { id: 4, name: "Mũ Lưỡi Trai", unitsSold: 200, revenue: 10000000 },
    { id: 5, name: "Tất Cổ Ngắn", unitsSold: 500, revenue: 10000000 },
  ],
  lowStock: [
    { sku: "SKU-001", name: "Áo Thun S - Đen", stock: 2, min: 10 },
    { sku: "SKU-005", name: "Quần Jean 32", stock: 4, min: 10 },
    { sku: "SKU-012", name: "Mũ Đỏ", stock: 1, min: 5 },
  ],
};

export const mockOrders = [
  {
    id: "ORD-20250127-001",
    customer: "Nguyễn Văn A",
    items: "2x Áo Thun, 1x Quần Jean",
    date: "2025-01-27",
    total: 750000,
    status: "new",
  },
  {
    id: "ORD-20250127-002",
    customer: "Trần Thị B",
    items: "1x Váy Hoa",
    date: "2025-01-27",
    total: 450000,
    status: "processing",
  },
  {
    id: "ORD-20250126-005",
    customer: "Lê Văn C",
    items: "1x Giày Sneaker",
    date: "2025-01-26",
    total: 1200000,
    status: "shipped",
  },
  {
    id: "ORD-20250125-010",
    customer: "Phạm Thị D",
    items: "3x Tất, 1x Mũ",
    date: "2025-01-25",
    total: 300000,
    status: "delivered",
  },
  {
    id: "ORD-20250124-003",
    customer: "Hoàng Văn E",
    items: "1x Áo Khoác",
    date: "2025-01-24",
    total: 850000,
    status: "cancelled",
  },
];

export const mockTransactions = [
  {
    id: "TRX-001",
    orderId: "ORD-20250127-001",
    customer: "Nguyễn Văn A",
    amount: 750000,
    method: "credit_card", // credit_card, bank_transfer, cash, e_wallet
    status: "completed", // completed, pending, failed
    date: "2025-01-27 10:30",
  },
  {
    id: "TRX-002",
    orderId: "ORD-20250127-002",
    customer: "Trần Thị B",
    amount: 450000,
    method: "e_wallet",
    status: "completed",
    date: "2025-01-27 11:15",
  },
  {
    id: "TRX-003",
    orderId: "ORD-20250126-005",
    customer: "Lê Văn C",
    amount: 1200000,
    method: "bank_transfer",
    status: "pending",
    date: "2025-01-26 14:00",
  },
  {
    id: "TRX-004",
    orderId: "ORD-20250124-003",
    customer: "Hoàng Văn E",
    amount: 850000,
    method: "credit_card",
    status: "failed",
    date: "2025-01-24 09:00",
  },
];

export const mockProducts: any[] = [
  {
    id: 1,
    sku: "AO-001",
    name: "Áo Thun Basic",
    category: "Áo",
    price: 150000,
    costPrice: 80000,
    stock: 50,
    status: "active",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    hasVariants: true,
    variantType: 'regular',
    attributes: [
      { id: 'attr_1', name: 'Màu sắc', values: ['Trắng', 'Đen'] },
      { id: 'attr_2', name: 'Size', values: ['S', 'M'] }
    ],
    variants: [
      { id: 'var_1', sku: 'AO-001-W-S', name: 'Áo Thun Basic - Trắng - S', options: ['Trắng', 'S'], price: 150000, stock: 10 },
      { id: 'var_2', sku: 'AO-001-W-M', name: 'Áo Thun Basic - Trắng - M', options: ['Trắng', 'M'], price: 150000, stock: 15 },
      { id: 'var_3', sku: 'AO-001-B-S', name: 'Áo Thun Basic - Đen - S', options: ['Đen', 'S'], price: 150000, stock: 10 },
      { id: 'var_4', sku: 'AO-001-B-M', name: 'Áo Thun Basic - Đen - M', options: ['Đen', 'M'], price: 150000, stock: 15 },
    ]
  },
  {
    id: 2,
    sku: "QUAN-002",
    name: "Quần Jean Slim",
    category: "Quần",
    price: 450000,
    costPrice: 250000,
    stock: 25,
    status: "active",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    hasVariants: false
  },
  {
    id: 3,
    sku: "GIAY-003",
    name: "Giày Sneaker Trắng",
    category: "Giày dép",
    price: 850000,
    costPrice: 500000,
    stock: 4,
    status: "active",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    hasVariants: false
  },
  {
    id: 4,
    sku: "MU-004",
    name: "Mũ Lưỡi Trai Đen",
    category: "Phụ kiện",
    price: 120000,
    costPrice: 60000,
    stock: 0,
    status: "inactive",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    hasVariants: false
  },
  {
    id: 5,
    sku: "TAT-005",
    name: "Tất Cổ Ngắn",
    category: "Phụ kiện",
    price: 35000,
    costPrice: 10000,
    stock: 200,
    status: "active",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    hasVariants: false
  },
];

export const mockInventory = [
  {
    sku: "AO-001",
    name: "Áo Thun Basic",
    category: "Áo",
    stock: 50,
    min: 10,
    reorder: 20,
    location: "Kệ A-01",
    updated: "2025-01-27T10:30:00",
  },
  {
    sku: "QUAN-002",
    name: "Quần Jean Slim",
    category: "Quần",
    stock: 25,
    min: 10,
    reorder: 20,
    location: "Kệ B-02",
    updated: "2025-01-26T14:00:00",
  },
  {
    sku: "GIAY-003",
    name: "Giày Sneaker Trắng",
    category: "Giày dép",
    stock: 4,
    min: 5,
    reorder: 10,
    location: "Kệ C-05",
    updated: "2025-01-25T09:15:00",
  },
  {
    sku: "MU-004",
    name: "Mũ Lưỡi Trai Đen",
    category: "Phụ kiện",
    stock: 0,
    min: 10,
    reorder: 20,
    location: "Kệ D-01",
    updated: "2025-01-24T16:45:00",
  },
  {
    sku: "TAT-005",
    name: "Tất Cổ Ngắn",
    category: "Phụ kiện",
    stock: 200,
    min: 50,
    reorder: 100,
    location: "Kệ E-03",
    updated: "2025-01-27T08:00:00",
  },
];

export const mockCustomers = [
  {
    id: 1,
    name: "Nguyễn Văn A",
    phone: "0909111111",
    email: "nguyenvana@example.com",
    totalOrders: 5,
    totalSpent: 3200000,
    tags: ["VIP", "Sỉ"],
    lastOrder: "2025-01-24",
  },
  {
    id: 2,
    name: "Trần Thị B",
    phone: "0909222222",
    email: "tranthib@example.com",
    totalOrders: 2,
    totalSpent: 850000,
    tags: [],
    lastOrder: "2025-01-27",
  },
  {
    id: 3,
    name: "Lê Văn C",
    phone: "0909333333",
    email: "levanc@example.com",
    totalOrders: 1,
    totalSpent: 1200000,
    tags: ["Mới"],
    lastOrder: "2025-01-26",
  },
];

export const mockShipments = [
  {
    id: "ORD-20250126-005",
    customer: "Lê Văn C",
    carrier: "GHN",
    trackingNumber: "GHN-123456789",
    status: "in-transit",
    lastUpdate: "2 giờ trước",
    estimatedDelivery: "2025-01-28",
  },
  {
    id: "ORD-20250125-010",
    customer: "Phạm Thị D",
    carrier: "GHTK",
    trackingNumber: "GHTK-987654321",
    status: "delivered",
    lastUpdate: "Hôm qua",
    estimatedDelivery: "2025-01-25",
  },
];
