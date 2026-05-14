import { useState, useMemo } from 'react';
import type { PageType, GenerationRecord, ProductRecord, ProductInput, SavedTemplate } from './types';
import { useTemplates } from './hooks/useTemplates';
import { useSettings } from './hooks/useSettings';
import { useHistory } from './hooks/useHistory';
import { useProducts } from './hooks/useProducts';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ProductListPage from './pages/ProductListPage';
import TemplateLibraryPage from './pages/TemplateLibraryPage';
import SettingsPage from './pages/Settings';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');

  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const { settings, updateSettings, resetSettings } = useSettings();
  const { records, addRecord } = useHistory();
  const { products, addProduct, addProducts, deleteProduct, updateProduct } = useProducts();

  const draftHistory = useMemo(() => {
    const approved = records.reduce((s, r) => s + r.draftCount, 0);
    return { approved: Math.floor(approved * 0.6), total: approved };
  }, [records]);

  const handleNavigate = (page: PageType) => setCurrentPage(page);

  const handleAddRecord = (r: Omit<GenerationRecord, 'id' | 'createdAt'>) => addRecord(r);

  const handleAddProduct = (p: ProductRecord | ProductInput) => {
    addProduct(p as ProductRecord);
    addRecord({ mode: 'online', productCount: 1, draftCount: 0, templateUsed: null, productNames: [p.name] });
  };

  const handleAddProducts = (ps: ProductRecord[]) => {
    addProducts(ps);
    addRecord({ mode: 'excel', productCount: ps.length, draftCount: 0, templateUsed: null, productNames: ps.map(p => p.name) });
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />

      <div className="flex-1 min-w-0">
        {currentPage === 'dashboard' && (
          <Dashboard
            records={records}
            templates={templates}
            draftHistory={draftHistory}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'products' && (
          <ProductListPage
            products={products}
            onAddProduct={handleAddProduct}
            onAddProducts={handleAddProducts}
            onDeleteProduct={deleteProduct}
            onUpdateProduct={updateProduct}
            settings={settings}
            onSaveTemplate={(tpl: Omit<SavedTemplate, 'id' | 'createdAt'>) => addTemplate(tpl)}
          />
        )}

        {currentPage === 'templates' && (
          <TemplateLibraryPage
            templates={templates}
            onUpdate={updateTemplate}
            onDelete={deleteTemplate}
          />
        )}

        {currentPage === 'settings' && (
          <SettingsPage
            settings={settings}
            onUpdate={updateSettings}
            onReset={resetSettings}
          />
        )}
      </div>
    </div>
  );
}
