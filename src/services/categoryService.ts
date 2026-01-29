import { Category } from "../types";
import { storage } from "./storage";

const STORAGE_KEY = "categories";

const generateMockCategories = (): Category[] => {
  return [
    {
      id: 1,
      name: "Thời trang nam",
      slug: "thoi-trang-nam",
      description: "Quần áo, phụ kiện cho nam",
      productCount: 15,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Thời trang nữ",
      slug: "thoi-trang-nu",
      description: "Quần áo, phụ kiện cho nữ",
      productCount: 20,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Điện tử",
      slug: "dien-tu",
      description: "Thiết bị điện tử, công nghệ",
      productCount: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 4,
      name: "Gia dụng",
      slug: "gia-dung",
      description: "Đồ dùng trong gia đình",
      productCount: 8,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 5,
      name: "Mỹ phẩm",
      slug: "my-pham",
      description: "Sản phẩm làm đẹp",
      productCount: 12,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
};

export const categoryService = {
  getAll: (): Category[] => {
    const categories = storage.get<Category[]>(STORAGE_KEY, []);
    if (categories.length === 0) {
      const mocks = generateMockCategories();
      storage.set(STORAGE_KEY, mocks);
      return mocks;
    }
    return categories;
  },

  getById: (id: number): Category | undefined => {
    const categories = categoryService.getAll();
    return categories.find((c) => c.id === id);
  },

  create: (category: Omit<Category, "id" | "createdAt" | "updatedAt" | "productCount">): Category => {
    const categories = categoryService.getAll();
    const newCategory: Category = {
      ...category,
      id: categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1,
      productCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    storage.set(STORAGE_KEY, [newCategory, ...categories]);
    return newCategory;
  },

  update: (id: number, updates: Partial<Category>): Category | null => {
    const categories = categoryService.getAll();
    const index = categories.findIndex((c) => c.id === id);
    if (index === -1) return null;

    const updatedCategory = {
      ...categories[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    categories[index] = updatedCategory;
    storage.set(STORAGE_KEY, categories);
    return updatedCategory;
  },

  delete: (id: number): boolean => {
    const categories = categoryService.getAll();
    const newCategories = categories.filter((c) => c.id !== id);
    if (newCategories.length === categories.length) return false;
    storage.set(STORAGE_KEY, newCategories);
    return true;
  },
};
