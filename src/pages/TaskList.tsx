import { useState, useCallback, useRef, useMemo } from 'react';
import {
  Zap,
  Check,
  FileText,
  Upload,
} from 'lucide-react';
import type { ProductInput, GeneratedDraft, ToastMessage, SavedTemplate, AppSettings, GenerationRecord, DouyinCopyResult } from '../types';
import { createEmptyProduct, generateDrafts, generateDraftsFromTemplate, uid } from '../mock';
import OnlineEntryForm from '../components/OnlineEntryForm';
import ExcelImport from '../components/ExcelImport';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import ResultsGrid from '../components/ResultsGrid';
import Toast from '../components/Toast';
import TemplateSelector from '../components/TemplateSelector';
import SaveTemplateDialog from '../components/SaveTemplateDialog';
import TemplateLibrary from '../components/TemplateLibrary';
import QuickTestPanel from '../components/QuickTestPanel';
import DouyinCopyPanel from '../components/DouyinCopyPanel';
import { Sparkles } from 'lucide-react';

type TabType = 'online' | 'excel';
type RightPanelState = 'empty' | 'loading' | 'results';

interface TaskListProps {
  templates: SavedTemplate[];
  addTemplate: (tpl: Omit<SavedTemplate, 'id' | 'createdAt'>) => void;
  updateTemplate: (id: string, updates: Partial<SavedTemplate>) => void;
  deleteTemplate: (id: string) => void;
  applyTemplate: (tpl: SavedTemplate, product: ProductInput) => { title: string; copywriting: string };
  settings: AppSettings;
  onAddRecord: (r: Omit<GenerationRecord, 'id' | 'createdAt'>) => void;
}

export default function TaskList({
  templates,
  addTemplate,
  updateTemplate,
  deleteTemplate,
  applyTemplate,
  settings,
  onAddRecord,
}: TaskListProps) {
  const [activeTab, setActiveTab] = useState<TabType>('online');
  const [product, setProduct] = useState<ProductInput>(() => {
    const p = createEmptyProduct();
    p.saveToLibrary = settings.autoSaveToLibrary;
    return p;
  });
  const [importedProducts, setImportedProducts] = useState<ProductInput[]>([]);
  const [panelState, setPanelState] = useState<RightPanelState>('empty');
  const [drafts, setDrafts] = useState<GeneratedDraft[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const generationSource = useRef<'online' | 'excel'>('online');
  const sourceProductsRef = useRef<Map<string, ProductInput>>(new Map());

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showDouyinPanel, setShowDouyinPanel] = useState(false);
  const [draftToSave, setDraftToSave] = useState<GeneratedDraft | null>(null);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? null,
    [templates, selectedTemplateId],
  );

  const addToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      setToasts((prev) => [...prev, { id: uid(), type, message }]);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getValidatedProducts = (): ProductInput[] | null => {
    if (activeTab === 'online') {
      if (!product.name.trim()) {
        addToast('error', '请输入商品名称');
        return null;
      }
      if (product.images.length === 0) {
        addToast('error', '请上传至少一张商品图片');
        return null;
      }
      return [{ ...product }];
    }
    if (importedProducts.length === 0) {
      addToast('error', '请先导入 Excel 文件');
      return null;
    }
    return importedProducts;
  };

  const handleGenerate = useCallback(async () => {
    const products = getValidatedProducts();
    if (!products) return;

    generationSource.current = activeTab;

    const map = new Map<string, ProductInput>();
    products.forEach((p) => map.set(p.id, p));
    sourceProductsRef.current = map;

    setPanelState('loading');
    setDrafts([]);

    try {
      let generated: GeneratedDraft[];
      if (selectedTemplate) {
        generated = await generateDraftsFromTemplate(selectedTemplate, products, applyTemplate);
        addToast('info', `使用模板「${selectedTemplate.name}」生成`);
      } else {
        generated = await generateDrafts(products);
      }
      setDrafts(generated);
      setPanelState('results');

      // Record history
      onAddRecord({
        mode: activeTab,
        productCount: products.length,
        draftCount: generated.length,
        templateUsed: selectedTemplate?.name ?? null,
        productNames: products.map((p) => p.name),
      });

      const shouldSave =
        activeTab === 'online'
          ? product.saveToLibrary
          : importedProducts.some((p) => p.saveToLibrary);
      if (shouldSave) {
        addToast('success', '商品素材已保存到素材库');
      }
      addToast('success', `成功生成 ${generated.length} 个图文草稿`);
    } catch {
      addToast('error', '生成失败，请重试');
      setPanelState('empty');
    }
  }, [activeTab, product, importedProducts, addToast, selectedTemplate, applyTemplate, onAddRecord]);

  const handleExcelImport = useCallback(
    (products: ProductInput[]) => {
      setImportedProducts(products);
      addToast('success', `成功导入 ${products.length} 条商品数据`);
    },
    [addToast],
  );

  const handleApprove = useCallback((id: string) => {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'approved' as const } : d)),
    );
    addToast('success', '已采纳该草稿');
  }, [addToast]);

  const handleEdit = useCallback((_id: string) => {
    addToast('info', '微调功能将在后续版本上线');
  }, [addToast]);

  const handleSaveDraft = useCallback((id: string) => {
    const draft = drafts.find((d) => d.id === id);
    if (draft) {
      setDraftToSave(draft);
      setShowSaveDialog(true);
    }
  }, [drafts]);

  const handleSaveTemplate = useCallback(
    (tpl: Omit<SavedTemplate, 'id' | 'createdAt'>) => {
      addTemplate(tpl);
      addToast('success', `模板「${tpl.name}」已收藏到模板库`);
    },
    [addTemplate, addToast],
  );

  const handleSaveDouyinCopy = useCallback(
    (result: DouyinCopyResult) => {
      const target = activeTab === 'online' ? product : importedProducts[0];
      addTemplate({
        name: `抖音文案-${target?.name?.slice(0, 20) || '未命名'}`,
        tags: ['抖音文案', 'AI生成'],
        saveTitle: true,
        saveCopywriting: true,
        saveImage: false,
        title: result.title,
        copywriting: [result.script, result.comment, result.liveScript].filter(Boolean).join('\n\n'),
        mainImage: '',
        sourceProduct: {
          name: target?.name || '',
          brand: target?.brand || '',
          material: target?.material || '',
          size: target?.size || '',
          color: target?.color || '',
          targetAudience: target?.targetAudience || '',
        },
      });
      addToast('success', '抖音文案已保存到模板库');
      setShowDouyinPanel(false);
    },
    [activeTab, product, importedProducts, addTemplate, addToast],
  );

  const handleFillOnline = useCallback((p: ProductInput) => {
    setActiveTab('online');
    setProduct(p);
    setPanelState('empty');
    setDrafts([]);
    addToast('info', `已填充：${p.name}`);
  }, [addToast]);

  const handleFillExcel = useCallback((products: ProductInput[]) => {
    setActiveTab('excel');
    setImportedProducts(products);
    setPanelState('empty');
    setDrafts([]);
    addToast('info', `已导入 ${products.length} 条商品数据`);
  }, [addToast]);

  const handleRegenerate = useCallback(
    async (id: string) => {
      const draft = drafts.find((d) => d.id === id);
      if (!draft) return;
      const sourceProducts = generationSource.current === 'online' ? [product] : importedProducts;
      const sourceProduct = sourceProducts.find((p) => p.id === draft.productId);
      if (!sourceProduct) return;

      addToast('info', '正在重新生成...');
      const [newDraft] = await generateDrafts([sourceProduct]);
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === id ? { ...newDraft, id: d.id, status: 'pending' as const } : d,
        ),
      );
      addToast('success', '重新生成完成');
    },
    [drafts, product, importedProducts, addToast],
  );

  return (
    <div className="h-full flex overflow-hidden">
      {/* LEFT PANEL */}
      <div className="w-[440px] flex-shrink-0 flex flex-col bg-white border-r border-gray-200 shadow-sm z-10">
        <div className="flex-shrink-0 px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <h1 className="text-base font-bold text-gray-900">图文草稿生成器</h1>
          </div>
          <p className="text-xs text-gray-400 ml-10.5">批量输入素材，AI 智能生成商品图文</p>
        </div>

        <div className="flex-shrink-0 flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('online')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'online'
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <FileText className="w-4 h-4" />在线录入
          </button>
          <button
            onClick={() => setActiveTab('excel')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'excel'
                ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Upload className="w-4 h-4" />Excel 批量导入
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'online' ? (
            <OnlineEntryForm product={product} onChange={setProduct} />
          ) : (
            <div className="space-y-4">
              <ExcelImport onImport={handleExcelImport} />
              {importedProducts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">
                    已导入商品（{importedProducts.length}）
                  </h4>
                  <div className="space-y-1.5">
                    {importedProducts.map((p, i) => (
                      <div key={p.id} className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-100">
                        <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">{p.name}</p>
                          <p className="text-xs text-gray-400">{p.category} · {p.brand}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {importedProducts.length > 0 && (
                <label className="flex items-center gap-2 cursor-pointer select-none pt-2">
                  <div className="relative">
                    <input type="checkbox" className="sr-only"
                      checked={importedProducts.every((p) => p.saveToLibrary)}
                      onChange={() => {
                        const allChecked = importedProducts.every((p) => p.saveToLibrary);
                        setImportedProducts((prev) => prev.map((p) => ({ ...p, saveToLibrary: !allChecked })));
                      }}
                    />
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                      importedProducts.every((p) => p.saveToLibrary) ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
                    }`}>
                      {importedProducts.every((p) => p.saveToLibrary) && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <span className="text-sm text-gray-600">保存商品素材到素材库（方便下次使用）</span>
                </label>
              )}
            </div>
          )}
        </div>

        <div className="flex-shrink-0 px-4 py-3 border-t border-gray-200 bg-gray-50/50 space-y-2">
          <TemplateSelector
            templates={templates}
            selectedId={selectedTemplateId}
            onSelect={setSelectedTemplateId}
            onOpenLibrary={() => setShowLibrary(true)}
          />
          {activeTab === 'online' && (
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <div className="relative">
                <input type="checkbox" className="sr-only"
                  checked={product.saveToLibrary}
                  onChange={(e) => setProduct((p) => ({ ...p, saveToLibrary: e.target.checked }))}
                />
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                  product.saveToLibrary ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
                }`}>
                  {product.saveToLibrary && <Check className="w-3 h-3 text-white" />}
                </div>
              </div>
              <span className="text-xs text-gray-500">保存商品素材到素材库</span>
            </label>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => setShowDouyinPanel(true)}
              disabled={panelState === 'loading'}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border-2 border-pink-300 text-pink-600 bg-white hover:bg-pink-50 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI 抖音文案
            </button>
            <button
              onClick={handleGenerate}
              disabled={panelState === 'loading'}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                panelState === 'loading'
                  ? 'bg-indigo-400 cursor-not-allowed text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white shadow-lg shadow-indigo-200 hover:shadow-indigo-300'
              }`}
            >
              {panelState === 'loading' ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  AI 生成中...
                </>
              ) : (
                <>
                  <Zap className="w-3.5 h-3.5" />生成草稿
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex flex-col bg-gray-50 min-w-0">
        {panelState === 'empty' && <EmptyState />}
        {panelState === 'loading' && <LoadingState />}
        {panelState === 'results' && (
          <ResultsGrid
            drafts={drafts}
            onApprove={handleApprove}
            onEdit={handleEdit}
            onRegenerate={handleRegenerate}
            onSave={handleSaveDraft}
          />
        )}
      </div>

      {/* TOAST */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={dismissToast} />
        ))}
      </div>

      {/* QUICK TEST PANEL */}
      <QuickTestPanel
        onFillOnline={handleFillOnline}
        onFillExcel={handleFillExcel}
        onSwitchTab={setActiveTab}
        activeTab={activeTab}
      />

      {/* MODALS */}
      {showSaveDialog && draftToSave && (
        <SaveTemplateDialog
          draft={draftToSave}
          sourceProduct={sourceProductsRef.current.get(draftToSave.productId) || product}
          onSave={handleSaveTemplate}
          onClose={() => { setShowSaveDialog(false); setDraftToSave(null); }}
        />
      )}
      {showLibrary && (
        <TemplateLibrary
          templates={templates}
          onDelete={(id) => { deleteTemplate(id); if (selectedTemplateId === id) setSelectedTemplateId(null); }}
          onUpdate={updateTemplate}
          onClose={() => setShowLibrary(false)}
        />
      )}

      {showDouyinPanel && (
        <DouyinCopyPanel
          product={product}
          products={activeTab === 'online' ? [product] : importedProducts}
          apiKey={settings.deepseekApiKey}
          model={settings.deepseekModel}
          onClose={() => setShowDouyinPanel(false)}
          onApprove={() => addToast('success', '已采纳')}
          onSaveAsTemplate={(result) => handleSaveDouyinCopy(result)}
          onRegenerate={() => addToast('info', '重新生成中...')}
        />
      )}
    </div>
  );
}
