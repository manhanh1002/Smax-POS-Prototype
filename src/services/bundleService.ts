import { Bundle } from "../types";
import { storage } from "./storage";

const STORAGE_KEY = "bundles";

const generateMockBundles = (): Bundle[] => {
  return [
    {
      id: 1,
      name: "Combo Mùa Hè Năng Động",
      sku: "CB-SUMMER-01",
      price: 450000,
      items: [
        { productId: 1, productName: "Áo thun nam basic", quantity: 1 },
        { productId: 2, productName: "Quần short kaki", quantity: 1 },
      ],
      status: "active",
      description: "Combo tiết kiệm cho mùa hè",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Combo Công Sở Lịch Lãm",
      sku: "CB-OFFICE-01",
      price: 850000,
      items: [
        { productId: 3, productName: "Áo sơ mi trắng", quantity: 1 },
        { productId: 4, productName: "Quần âu đen", quantity: 1 },
      ],
      status: "active",
      description: "Phong cách chuyên nghiệp nơi công sở",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Combo Gaming Gear",
      sku: "CB-GAME-01",
      price: 1200000,
      items: [
        { productId: 10, productName: "Chuột Gaming Logitech", quantity: 1 },
        { productId: 11, productName: "Bàn phím cơ", quantity: 1 },
        { productId: 12, productName: "Lót chuột size lớn", quantity: 1 },
      ],
      status: "inactive",
      description: "Bộ thiết bị cho game thủ",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
};

export const bundleService = {
  getAll: (): Bundle[] => {
    const bundles = storage.get<Bundle[]>(STORAGE_KEY, []);
    if (bundles.length === 0) {
      const mocks = generateMockBundles();
      storage.set(STORAGE_KEY, mocks);
      return mocks;
    }
    return bundles;
  },

  getById: (id: number): Bundle | undefined => {
    const bundles = bundleService.getAll();
    return bundles.find((b) => b.id === id);
  },

  create: (bundle: Omit<Bundle, "id" | "createdAt" | "updatedAt">): Bundle => {
    const bundles = bundleService.getAll();
    const newBundle: Bundle = {
      ...bundle,
      id: bundles.length > 0 ? Math.max(...bundles.map((b) => b.id)) + 1 : 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEY, [newBundle, ...bundles]);
    return newBundle;
  },

  update: (id: number, updates: Partial<Bundle>): Bundle | null => {
    const bundles = bundleService.getAll();
    const index = bundles.findIndex((b) => b.id === id);
    if (index === -1) return null;

    const updatedBundle = {
      ...bundles[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    bundles[index] = updatedBundle;
    storage.set(STORAGE_KEY, bundles);
    return updatedBundle;
  },

  delete: (id: number): boolean => {
    const bundles = bundleService.getAll();
    const newBundles = bundles.filter((b) => b.id !== id);
    if (newBundles.length === bundles.length) return false;
    storage.set(STORAGE_KEY, newBundles);
    return true;
  },
};
