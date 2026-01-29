import { Product } from '../types';
import { storage } from './storage';

const STORAGE_KEY = 'smax_pos_products';

const generateMockProducts = (): Product[] => {
  const categories = ['Áo Thun', 'Áo Khoác', 'Quần Jean', 'Váy', 'Giày Dép', 'Phụ Kiện'];
  
  return Array.from({ length: 50 }).map((_, i) => {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const price = (Math.floor(Math.random() * 20) + 5) * 20000; // 100k - 500k
    
    // Make the first 5 products have variants
    const hasVariants = i < 5;
    let variants: any[] = [];
    let attributes: any[] = [];
    let stock = Math.floor(Math.random() * 100);

    if (hasVariants) {
      attributes = [
        { id: `attr_${i}_1`, name: "Màu sắc", values: ["Đen", "Trắng"] },
        { id: `attr_${i}_2`, name: "Kích thước", values: ["S", "M", "L"] }
      ];
      
      const colors = ["Đen", "Trắng"];
      const sizes = ["S", "M", "L"];
      
      colors.forEach(color => {
        sizes.forEach(size => {
           const vStock = Math.floor(Math.random() * 20) + 5;
           variants.push({
             id: `var_${i}_${color}_${size}`,
             name: `${category} - ${color} - ${size}`,
             sku: `SP-${String(i + 1).padStart(3, '0')}-${color.substring(0,1)}-${size}`,
             price: price,
             costPrice: price * 0.7,
             stock: vStock,
             options: [color, size]
           });
        });
      });
      
      stock = variants.reduce((acc, v) => acc + v.stock, 0);
    }
    
    return {
      id: i + 1,
      name: `${category} ${['Cao Cấp', 'Basic', 'Thời Trang', 'Hàn Quốc', 'Mùa Hè', 'Vintage'][Math.floor(Math.random() * 6)]} ${i + 1}`,
      sku: `SP-${String(i + 1).padStart(3, '0')}`,
      price: price,
      costPrice: price * 0.7,
      stock: stock,
      category: category,
      status: Math.random() > 0.1 ? 'active' : 'inactive',
      description: 'Mô tả sản phẩm mẫu...',
      hasVariants,
      variants: hasVariants ? variants : undefined,
      attributes: hasVariants ? attributes : undefined,
      createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
};

export const productService = {
  getAll: (): Product[] => {
    const products = storage.get<Product[]>(STORAGE_KEY, []);
    if (products.length === 0) {
      const mocks = generateMockProducts();
      storage.set(STORAGE_KEY, mocks);
      return mocks;
    }
    return products;
  },

  getById: (id: number): Product | undefined => {
    const products = productService.getAll();
    return products.find(p => p.id === id);
  },

  create: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const products = productService.getAll();
    const newProduct: Product = {
      ...product,
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    storage.set(STORAGE_KEY, [newProduct, ...products]);
    return newProduct;
  },

  update: (id: number, updates: Partial<Product>): Product | null => {
    const products = productService.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    const updatedProduct = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
    products[index] = updatedProduct;
    storage.set(STORAGE_KEY, products);
    return updatedProduct;
  },

  updateStock: (id: number, quantityChange: number, variantId?: string): Product | null => {
    const products = productService.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;

    const product = products[index];
    let updatedProduct = { ...product, updatedAt: new Date().toISOString() };

    if (variantId && product.variants) {
      const variantIndex = product.variants.findIndex(v => v.id === variantId);
      if (variantIndex !== -1) {
        // Update variant stock
        const updatedVariants = [...product.variants];
        const currentVariantStock = updatedVariants[variantIndex].stock;
        updatedVariants[variantIndex] = {
          ...updatedVariants[variantIndex],
          stock: Math.max(0, currentVariantStock + quantityChange)
        };
        updatedProduct.variants = updatedVariants;
        
        // Update total stock
        updatedProduct.stock = updatedVariants.reduce((sum, v) => sum + v.stock, 0);
      }
    } else {
      // Update simple product stock
      updatedProduct.stock = Math.max(0, product.stock + quantityChange);
    }

    products[index] = updatedProduct;
    storage.set(STORAGE_KEY, products);
    return updatedProduct;
  },

  delete: (id: number): boolean => {
    const products = productService.getAll();
    const newProducts = products.filter(p => p.id !== id);
    if (newProducts.length === products.length) return false;
    
    storage.set(STORAGE_KEY, newProducts);
    return true;
  }
};
