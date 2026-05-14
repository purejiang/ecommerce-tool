import { useState, useRef } from 'react';
import {
  Sparkles,
  Loader2,
  Copy,
  Check,
  X,
  AlertCircle,
  ChevronDown,
  Zap,
  Bookmark,
  RefreshCw,
} from 'lucide-react';
import type { ProductInput, DouyinCopyResult } from '../types';
import { chat, buildCopywritingPrompt, parseCopywritingResponse, COPY_STYLES, CopyStyle, DeepSeekModel, DEEPSEEK_MODELS } from '../api/deepseek';
import { uid } from '../mock';

interface DouyinCopyPanelProps {
  product: ProductInput | null;
  products: ProductInput[];
  apiKey: string;
  model: DeepSeekModel;
  onClose: () => void;
  onApprove: (result: DouyinCopyResult) => void;
  onSaveAsTemplate: (result: DouyinCopyResult) => void;
  onRegenerate: (style: CopyStyle) => void;
}

export default function DouyinCopyPanel({
  product,
  products,
  apiKey,
  model,
  onClose,
  onApprove,
  onSaveAsTemplate,
  onRegenerate,
}: DouyinCopyPanelProps) {
  const [style, setStyle] = useState<CopyStyle>('promo');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DouyinCopyResult | null>(null);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [styleOpen, setStyleOpen] = useState(false);
  const [approved, setApproved] = useState(false);
  const [savedAsTemplate, setSavedAsTemplate] = useState(false);
  const abortRef = useRef(false);

  const target = product || products[0];
  const selectedStyle = COPY_STYLES.find((s) => s.value === style)!;

  const handleGenerate = async () => {
    if (!target || !apiKey) return;
    setLoading(true);
    setError('');
    setResult(null);
    abortRef.current = false;

    try {
      const msgs = buildCopywritingPrompt(
        {
          name: target.name,
          category: target.category,
          brand: target.brand,
          material: target.material,
          size: target.size,
          color: target.color,
          targetAudience: target.targetAudience,
        },
        style,
      );
      const text = await chat(apiKey, model, msgs);
      if (abortRef.current) return;
      setResult(parseCopywritingResponse(text));
    } catch (e: any) {
      setError(e.message || '生成失败');
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const styleInfo = COPY_STYLES.find((s) => s.value === style)!;

  if (!target) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
        <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center" onClick={(e) => e.stopPropagation()}>
          <AlertCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">请先在左侧填写商品信息</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh]" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">AI 抖音文案生成</h3>
              <p className="text-xs text-gray-400">{DEEPSEEK_MODELS.find(m => m.value === model)?.label || model}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Product summary */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-medium text-gray-700 truncate">{target.name}</span>
            {target.brand && (
              <span className="text-xs text-gray-400 bg-white px-2 py-0.5 rounded border border-gray-200">
                {target.brand}
              </span>
            )}
            {target.category && (
              <span className="text-xs text-gray-400">{target.category}</span>
            )}
          </div>
          {products.length > 1 && (
            <p className="text-xs text-gray-400 mt-1">从 {products.length} 个商品中取首个</p>
          )}
        </div>

        {/* Style selector + Generate */}
        <div className="px-6 py-4 border-b border-gray-100 flex-shrink-0 flex items-center gap-3">
          {/* Style dropdown */}
          <div className="relative">
            <button
              onClick={() => setStyleOpen(!styleOpen)}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white hover:border-gray-400 transition-colors min-w-[160px]"
            >
              <span>{styleInfo.icon}</span>
              <span className="font-medium">{styleInfo.label}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 ml-auto" />
            </button>
            {styleOpen && (
              <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 w-52">
                {COPY_STYLES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => { setStyle(s.value); setStyleOpen(false); }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors text-left ${
                      style === s.value ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600'
                    }`}
                  >
                    <span className="text-base">{s.icon}</span>
                    <div>
                      <p className="font-medium">{s.label}</p>
                      <p className="text-xs text-gray-400">{s.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !apiKey}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />生成中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />生成文案
              </>
            )}
          </button>

          {!apiKey && (
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              请先在设置中配置 API Key
            </p>
          )}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-pink-100 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-pink-500" />
                </div>
                <Loader2 className="w-5 h-5 text-pink-400 animate-spin absolute -bottom-1 -right-1" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-gray-700">AI 正在生成抖音文案...</p>
                <p className="text-xs text-gray-400 mt-1">{DEEPSEEK_MODELS.find(m => m.value === model)?.label || model} · {styleInfo.label}风格</p>
              </div>
              {/* Skeleton */}
              <div className="w-full max-w-lg space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-5 bg-gray-200 rounded w-full" />
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 px-6">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-sm font-medium text-red-600">生成失败</p>
              <p className="text-xs text-red-400 text-center max-w-sm">{error}</p>
              <button onClick={handleGenerate} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium mt-2">
                重试
              </button>
            </div>
          )}

          {result && !loading && (
            <div className="px-6 py-4 space-y-4">
              {[
                { key: 'title', label: '📱 短视频标题', content: result.title },
                { key: 'script', label: '🎙️ 口播脚本', content: result.script },
                { key: 'comment', label: '💬 评论区置顶', content: result.comment },
                { key: 'keywords', label: '🔍 搜索关键词', content: result.keywords },
                { key: 'liveScript', label: '📺 直播话术', content: result.liveScript },
              ].map(
                ({ key, label, content }) =>
                  content && (
                    <div key={key} className="bg-gray-50 rounded-xl p-4 border border-gray-100 group">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-500">{label}</span>
                        <button
                          onClick={() => copyText(key, content)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200"
                        >
                          {copiedKey === key ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-green-500" />已复制
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />复制
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                        {content}
                      </p>
                    </div>
                  ),
              )}

              {/* Action buttons */}
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => { setApproved(true); onApprove(result); }}
                  disabled={approved}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    approved
                      ? 'bg-green-50 text-green-600 border border-green-200 cursor-default'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  {approved ? '已采纳' : '采纳'}
                </button>
                <button
                  onClick={() => { setApproved(false); setSavedAsTemplate(false); onRegenerate(style); }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  重新生成
                </button>
                <button
                  onClick={() => { setSavedAsTemplate(true); onSaveAsTemplate(result); }}
                  disabled={savedAsTemplate}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    savedAsTemplate
                      ? 'bg-purple-50 text-purple-600 border border-purple-200 cursor-default'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  {savedAsTemplate ? '已收藏' : '保存为模板'}
                </button>
                <button
                  onClick={() =>
                    copyText(
                      'all',
                      [result.title, result.script, result.comment, result.keywords, result.liveScript]
                        .filter(Boolean)
                        .join('\n\n'),
                    )
                  }
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-all"
                >
                  {copiedKey === 'all' ? (
                    <><Check className="w-3.5 h-3.5 text-green-500" />已复制</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" />一键复制</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
