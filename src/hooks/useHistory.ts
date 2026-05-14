import { useState, useCallback, useEffect } from 'react';
import type { GenerationRecord } from '../types';
import { uid } from '../mock';

const STORAGE_KEY = 'ecommerce-generation-history';

function load(): GenerationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useHistory() {
  const [records, setRecords] = useState<GenerationRecord[]>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const addRecord = useCallback(
    (r: Omit<GenerationRecord, 'id' | 'createdAt'>) => {
      const record: GenerationRecord = {
        ...r,
        id: uid(),
        createdAt: new Date().toISOString(),
      };
      setRecords((prev) => [record, ...prev].slice(0, 50));
    },
    [],
  );

  const clearHistory = useCallback(() => {
    setRecords([]);
  }, []);

  return { records, addRecord, clearHistory };
}
