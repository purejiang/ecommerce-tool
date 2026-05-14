import { useState, useCallback, useEffect } from 'react';
import type { AppSettings } from '../types';

const STORAGE_KEY = 'ecommerce-settings';

const DEFAULT_SETTINGS: AppSettings = {
  deepseekApiKey: '',
  deepseekModel: 'deepseek-v4-pro',
  siliconflowApiKey: '',
  siliconflowModel: 'Qwen/Qwen3.6-27B',
  titleStyle: 'promo',
  copyLength: 'medium',
  imageStyle: 'clean',
  autoSaveToLibrary: false,
  variantsPerProduct: 1,
};

function load(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSettings, resetSettings };
}
