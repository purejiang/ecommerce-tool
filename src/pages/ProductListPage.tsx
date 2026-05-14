import { useState, useCallback } from 'react';
import { Plus, Upload, Search, Trash2, Package } from 'lucide-react';
import type { ProductInput, ProductRecord, DouyinCopyResult, AppSettings } from '../types';
import { uid, parseExcelMock, TEST_PRESETS } from '../mock';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import AddProductDialog from '../components/AddProductDialog';
import ExcelImport from '../components/ExcelImport';
import DouyinCopyPanel from '../components/DouyinCopyPanel';
import AiImageRecognition from '../components/AiImageRecognition';
import AiPosterGenerator from '../components/AiPosterGenerator';
import Toast from '../components/Toast';
import type { ToastMessage } from '../types';

interface Props {
  products: ProductRecord[];
  onAddProduct: (p: ProductRecord | ProductInput) => void;
  onAddProducts: (ps: ProductRecord[]) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateProduct: (id: string, updates: Partial<ProductRecord>) => void;
  settings: AppSettings;
  onSaveTemplate: (tpl: any) => void;
}

export default function ProductListPage({
  products, onAddProduct, onAddProducts, onDeleteProduct, onUpdateProduct, settings, onSaveTemplate,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showCopyPanel, setShowCopyPanel] = useState(false);
  const [showRecognition, setShowRecognition] = useState(false);
  const [showPoster, setShowPoster] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const selected = products.find(p => p.id === selectedId) || null;

  const addToast = (type: ToastMessage['type'], message: string) => {
    setToasts(prev => [...prev, { id: uid(), type, message }]);
  };

  const filtered = search
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  const handleExcelImport = useCallback(async (products: ProductInput[]) => {
    const records: ProductRecord[] = products.map(p => ({
      ...p,
      id: uid(),
      createdAt: new Date().toISOString(),
    }));
    onAddProducts(records);
    addToast('success', `成功导入 ${records.length} 条商品`);
  }, [onAddProducts]);

  const handleApproveCopy = (result: DouyinCopyResult) => {
    if (!selected) return;
    onUpdateProduct(selected.id, { savedDouyinCopy: result });
    addToast('success', '已采纳并保存到商品');
  };

  const handleSaveAsTemplate = (result: DouyinCopyResult) => {
    if (!selected) return;
    onSaveTemplate({
      name: `抖音文案-${selected.name.slice(0, 15)}`,
      tags: ['抖音文案', 'AI生成'],
      saveTitle: true,
      saveCopywriting: true,
      saveImage: false,
      title: result.title,
      copywriting: [result.script, result.comment, result.liveScript].filter(Boolean).join('\n\n'),
      mainImage: '',
      sourceProduct: {
        name: selected.name, brand: selected.brand, material: selected.material,
        size: selected.size, color: selected.color, targetAudience: selected.targetAudience,
      },
    });
    addToast('success', '文案已收藏到模板库');
  };

  const handleRegenerateCopy = (style: any) => {
    // The panel handles regeneration internally; just reset approval state
    addToast('info', '正在重新生成...');
  };

  return (
    <div className="h-full flex overflow-hidden">
      {/* LEFT: Product list */}
      <div className="w-[380px] flex-shrink-0 flex flex-col bg-white border-r border-gray-200">
        {/* Header */}
        <div className="flex-shrink-0 px-5 py-4 border-b border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">商品列表</h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{products.length} 个</span>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setShowAddDialog(true)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">
              <Plus className="w-3.5 h-3.5" />添加商品
            </button>
            <button onClick={() => {
              const preset = TEST_PRESETS[3]; // Excel scenario
              handleExcelImport(preset.products);
            }} className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors">
              <Upload className="w-3.5 h-3.5" />批量导入
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="搜索商品名称..." className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
        </div>

        {/* Product list */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-400">{products.length === 0 ? '还没有商品，点击上方按钮添加' : '没有匹配的商品'}</p>
            </div>
          ) : (
            filtered.map(p => (
              <ProductCard
                key={p.id}
                product={p}
                selected={selectedId === p.id}
                onSelect={() => setSelectedId(selectedId === p.id ? null : p.id)}
                onDelete={() => {
                  if (selectedId === p.id) setSelectedId(null);
                  onDeleteProduct(p.id);
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* RIGHT: Detail / AI actions */}
      <div className="flex-1 bg-gray-50 overflow-y-auto min-w-0">
        {selected ? (
          <div className="max-w-3xl mx-auto px-6 py-6 space-y-4">
            <ProductDetail
              product={selected}
              onCopywriting={() => setShowCopyPanel(true)}
              onImageRecognition={() => setShowRecognition(true)}
              onPosterGenerate={() => setShowPoster(true)}
            />

            {/* Plain detail section for reference links/images */}
            {selected.referenceImages.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">参考图片</h4>
                <div className="flex gap-2 flex-wrap">
                  {selected.referenceImages.map((src, i) => (
                    <img key={i} src={src} alt={`ref-${i}`} className="w-20 h-20 object-cover rounded-lg border" />
                  ))}
                </div>
              </div>
            )}

            {selected.referenceLinks.filter(Boolean).length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">参考链接</h4>
                {selected.referenceLinks.filter(Boolean).map((link, i) => (
                  <a key={i} href={link} target="_blank" rel="noopener noreferrer" className="block text-sm text-indigo-600 hover:text-indigo-800 truncate mb-1">{link}</a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <Package className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">选择商品</h3>
            <p className="text-sm text-gray-400 max-w-xs">
              从左侧商品列表选择一个商品，查看详情并使用 AI 工具生成文案、识别图片卖点、生成电商海报。
            </p>
          </div>
        )}
      </div>

      {/* Toast */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map(t => <Toast key={t.id} toast={t} onDismiss={id => setToasts(prev => prev.filter(x => x.id !== id))} />)}
      </div>

      {/* Modals */}
      {showAddDialog && <AddProductDialog onAdd={onAddProduct} onClose={() => setShowAddDialog(false)} />}

      {showCopyPanel && selected && (
        <DouyinCopyPanel
          product={selected} products={[selected]}
          apiKey={settings.deepseekApiKey} model={settings.deepseekModel}
          onClose={() => setShowCopyPanel(false)}
          onApprove={handleApproveCopy}
          onSaveAsTemplate={handleSaveAsTemplate}
          onRegenerate={handleRegenerateCopy}
        />
      )}

      {showRecognition && selected && (
        <AiImageRecognition
          product={selected}
          deepseekApiKey={settings.deepseekApiKey}
          deepseekModel={settings.deepseekModel}
          siliconflowApiKey={settings.siliconflowApiKey}
          siliconflowModel={settings.siliconflowModel}
          onClose={() => setShowRecognition(false)}
          onApprove={(result) => {
            onUpdateProduct(selected.id, { savedRecognition: result });
            addToast('success', '已采纳并保存到商品');
          }}
          onSaveAsTemplate={(result) => {
            onSaveTemplate({
              name: `图片分析-${selected.name.slice(0, 15)}`,
              tags: ['图片识别', 'AI生成'],
              saveTitle: true, saveCopywriting: true, saveImage: false,
              title: result.sellingPoints.join(' | '),
              copywriting: `关键词：${result.keywords.join(' ')}\n人群：${result.targetAudience}\n场景：${result.usageScenarios.join('、')}`,
              mainImage: '',
              sourceProduct: { name: selected.name, brand: selected.brand, material: selected.material, size: selected.size, color: selected.color, targetAudience: selected.targetAudience },
            });
            addToast('success', '分析结果已保存到模板库');
          }}
          onRegenerate={() => addToast('info', '正在重新分析...')}
        />
      )}

      {showPoster && selected && (
        <AiPosterGenerator
          product={selected}
          onClose={() => setShowPoster(false)}
          apiKey={settings.siliconflowApiKey}
          onApprove={(poster) => {
            onUpdateProduct(selected.id, { savedPoster: poster.imageUrl });
            addToast('success', '海报已采纳并保存到商品');
          }}
          onSaveAsTemplate={(poster) => {
            onSaveTemplate({
              name: `海报-${selected.name.slice(0, 15)}-${poster.label}`,
              tags: ['电商海报', poster.format],
              saveTitle: false, saveCopywriting: false, saveImage: true,
              title: '', copywriting: '',
              mainImage: poster.imageUrl,
              sourceProduct: { name: selected.name, brand: selected.brand, material: selected.material, size: selected.size, color: selected.color, targetAudience: selected.targetAudience },
            });
            addToast('success', '海报已保存到模板库');
          }}
        />
      )}
    </div>
  );
}
