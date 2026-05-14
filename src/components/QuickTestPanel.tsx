import { useState } from 'react';
import { FlaskConical, ChevronRight, ChevronLeft, Zap, FileText, Upload } from 'lucide-react';
import type { ProductInput } from '../types';
import type { TestPreset } from '../mock';
import { TEST_PRESETS } from '../mock';

interface QuickTestPanelProps {
  onFillOnline: (product: ProductInput) => void;
  onFillExcel: (products: ProductInput[]) => void;
  onSwitchTab: (tab: 'online' | 'excel') => void;
  activeTab: 'online' | 'excel';
}

export default function QuickTestPanel({
  onFillOnline,
  onFillExcel,
  onSwitchTab,
  activeTab,
}: QuickTestPanelProps) {
  const [open, setOpen] = useState(false);

  const handlePreset = (preset: TestPreset) => {
    setOpen(false);
    if (preset.mode === 'excel') {
      onSwitchTab('excel');
      setTimeout(() => onFillExcel(preset.products), 100);
    } else {
      onSwitchTab('online');
      setTimeout(() => onFillOnline(preset.products[0]), 100);
    }
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed left-0 bottom-28 z-40 flex items-center gap-1.5 px-3 py-2.5 rounded-r-xl shadow-lg transition-all ${
          open
            ? 'bg-gray-700 text-white translate-x-[272px]'
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
        title="快速测试数据"
      >
        <FlaskConical className="w-4 h-4" />
        {!open && <span className="text-xs font-medium">测试数据</span>}
        {open ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed left-0 top-0 bottom-0 z-30 w-[280px] bg-white border-r border-gray-200 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex-shrink-0 px-4 py-3.5 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center">
                <FlaskConical className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900">快速测试数据</h3>
                <p className="text-xs text-gray-400">一键填充，走通全流程</p>
              </div>
            </div>
          </div>

          {/* Preset list */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            <p className="text-xs text-gray-400 px-1 mb-1">
              选择一个场景，自动填充表单数据（含商品图片、参考图、参考链接）。填充后点击「生成图文草稿」即可测试。
            </p>

            {TEST_PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => handlePreset(preset)}
                className="w-full text-left p-3 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      preset.mode === 'excel'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-indigo-100 text-indigo-600'
                    }`}
                  >
                    {preset.mode === 'excel' ? (
                      <Upload className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-indigo-700 leading-tight">
                      {preset.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                      {preset.description}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                          preset.mode === 'excel'
                            ? 'bg-green-50 text-green-600'
                            : 'bg-indigo-50 text-indigo-600'
                        }`}
                      >
                        {preset.mode === 'excel' ? 'Excel导入' : '在线录入'}
                      </span>
                      <span className="text-xs text-gray-400">
                        {preset.products.length} 条商品
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Footer hint */}
          <div className="flex-shrink-0 px-4 py-3 border-t border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>填充后点击主按钮「生成图文草稿」即可</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
