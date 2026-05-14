import { useState, useCallback, useEffect } from 'react';
import type { SavedTemplate, ProductInput } from '../types';
import { uid } from '../mock';

const STORAGE_KEY = 'ecommerce-template-library';

function loadTemplates(): SavedTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTemplates(templates: SavedTemplate[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export function useTemplates() {
  const [templates, setTemplates] = useState<SavedTemplate[]>(loadTemplates);

  useEffect(() => {
    saveTemplates(templates);
  }, [templates]);

  const addTemplate = useCallback(
    (tpl: Omit<SavedTemplate, 'id' | 'createdAt'>) => {
      const newTpl: SavedTemplate = {
        ...tpl,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      setTemplates((prev) => [newTpl, ...prev]);
      return newTpl;
    },
    [],
  );

  const updateTemplate = useCallback(
    (id: string, updates: Partial<SavedTemplate>) => {
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      );
    },
    [],
  );

  const deleteTemplate = useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /** Apply a saved template to a new product, replacing old values with new */
  const applyTemplate = useCallback(
    (
      template: SavedTemplate,
      product: ProductInput,
    ): { title: string; copywriting: string } => {
      const old = template.sourceProduct;
      const pairs: [string, string][] = [
        [old.name, product.name],
        [old.brand, product.brand],
        [old.material, product.material],
        [old.size, product.size],
        [old.color, product.color],
        [old.targetAudience, product.targetAudience],
      ];
      const replacements = pairs.filter(([from, to]) => from && to);

      let title = template.saveTitle ? template.title : '';
      let copywriting = template.saveCopywriting ? template.copywriting : '';

      for (const [from, to] of replacements) {
        if (template.saveTitle) {
          title = title.split(from).join(to);
        }
        if (template.saveCopywriting) {
          copywriting = copywriting.split(from).join(to);
        }
      }

      return { title, copywriting };
    },
    [],
  );

  return {
    templates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    applyTemplate,
  };
}
