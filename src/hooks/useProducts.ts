import { useState, useCallback, useEffect } from 'react';
import type { ProductRecord } from '../types';
import { uid } from '../mock';

const STORAGE_KEY = 'ecommerce-products';

function load(): ProductRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function useProducts() {
  const [products, setProducts] = useState<ProductRecord[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  const addProduct = useCallback((p: Omit<ProductRecord, 'id' | 'createdAt'> & { id?: string, createdAt?: string }) => {
    const record: ProductRecord = {
      ...p,
      id: p.id || uid(),
      createdAt: p.createdAt || new Date().toISOString(),
    } as ProductRecord;
    setProducts(prev => [record, ...prev]);
    return record;
  }, []);

  const addProducts = useCallback((items: ProductRecord[]) => {
    setProducts(prev => [...items, ...prev]);
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const updateProduct = useCallback((id: string, updates: Partial<ProductRecord>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const clearProducts = useCallback(() => setProducts([]), []);

  return { products, addProduct, addProducts, deleteProduct, updateProduct, clearProducts };
}
