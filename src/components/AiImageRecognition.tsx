import { useState } from 'react';
import { Sparkles, Loader2, X, Tag, Target, Eye, Copy, Check, Upload, Image, Bookmark, RefreshCw } from 'lucide-react';
import type { ProductInput, AiRecognitionResult } from '../types';
import { chat, DeepSeekModel } from '../api/deepseek';
import { analyzeProductImage, parseVlmResponse, SiliconFlowModel } from '../api/siliconflow';
import { uid } from '../mock';

interface Props {
  product: ProductInput;
  deepseekApiKey: string;
  deepseekModel: DeepSeekModel;
  siliconflowApiKey: string;
  siliconflowModel: SiliconFlowModel;
  onClose: () => void;
  onApprove: (result: AiRecognitionResult) => void;
  onSaveAsTemplate: (result: AiRecognitionResult) => void;
  onRegenerate: () => void;
}

export default function AiImageRecognition({ product, deepseekApiKey, deepseekModel, siliconflowApiKey, siliconflowModel, onClose, onApprove, onSaveAsTemplate, onRegenerate }: Props) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiRecognitionResult | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [analyzeImage, setAnalyzeImage] = useState<string | null>(product.images[0] || null);
  const [approved, setApproved] = useState(false);
  const [savedAsTemplate, setSavedAsTemplate] = useState(false);

  const hasVlm = !!siliconflowApiKey && !!analyzeImage;
  const hasAnyKey = !!deepseekApiKey || !!siliconflowApiKey;

  const handleAnalyze = async () => {
    if (!hasAnyKey) return;
    setLoading(true); setError(''); setResult(null);

    try {
      let r: AiRecognitionResult;

      if (hasVlm) {
        // Real VLM image analysis via SiliconFlow
        const text = await analyzeProductImage(siliconflowApiKey, siliconflowModel, analyzeImage!, {
          name: product.name,
          category: product.category,
          brand: product.brand,
          material: product.material,
        });
        r = parseVlmResponse(text);
      } else {
        // Text-only fallback via DeepSeek
        const msgs = [
          { role: 'system' as const, content: `你是电商商品分析专家。根据商品信息分析卖点和关键词。严格输出JSON：
{
  "sellingPoints": ["卖点1","卖点2","卖点3"],
  "keywords": ["关键词1","关键词2","关键词3","关键词4","关键词5"],
  "targetAudience": "目标人群描述",
  "usageScenarios": ["场景1","场景2"],
  "styleDescription": "风格调性描述"
}` },
          { role: 'user' as const, content: `分析商品：名称=${product.name}，类目=${product.category}，品牌=${product.brand}，材质=${product.material}，颜色=${product.color}，规格=${product.size}，人群=${product.targetAudience}。图片数量：${product.images.length}张` },
        ];
        const text = await chat(deepseekApiKey, deepseekModel, msgs);
        r = JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] || text);
      }

      setResult(r);
    } catch (e: any) {
      setError(e.message || '分析失败');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 1500);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAnalyzeImage(URL.createObjectURL(file));
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh]" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-4 max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center"><Eye className="w-4 h-4 text-white" /></div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">AI 图片识别分析</h3>
              <p className="text-xs text-gray-400">{hasVlm ? 'Qwen VL 视觉模型' : 'DeepSeek 文本分析'}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>

        {/* Image + Analyze */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex-shrink-0 space-y-3">
          <div className="flex items-center gap-3">
            {/* Image preview or upload */}
            <div className="relative w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 bg-white flex-shrink-0 overflow-hidden">
              {analyzeImage ? (
                <>
                  <img src={analyzeImage} alt="" className="w-full h-full object-cover" />
                  <button onClick={() => setAnalyzeImage(null)} className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center"><X className="w-2.5 h-2.5" /></button>
                </>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-cyan-500 transition-colors">
                  <Upload className="w-5 h-5" />
                  <span className="text-xs mt-0.5">上传</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-700 truncate">{product.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {hasVlm ? '将使用图片进行视觉分析' : product.images.length > 0 ? '上传图片以启用视觉分析' : '无商品图片，使用文本分析'}
              </p>
              {!hasVlm && product.images.length > 0 && !analyzeImage && (
                <button onClick={() => setAnalyzeImage(product.images[0])} className="text-xs text-cyan-600 hover:text-cyan-800 font-medium mt-1">
                  使用商品第一张图片 →
                </button>
              )}
            </div>
          </div>

          <button onClick={handleAnalyze} disabled={loading || !hasAnyKey} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 transition-all">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />{hasVlm ? '视觉分析中...' : '分析中...'}</> : <><Sparkles className="w-4 h-4" />{hasVlm ? '开始视觉分析' : '开始文本分析'}</>}
          </button>

          {!hasAnyKey && <p className="text-xs text-amber-600 text-center">请先在设置中配置 DeepSeek 或 SiliconFlow API Key</p>}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading && (
            <div className="flex flex-col items-center py-12 gap-4">
              <Loader2 className="w-10 h-10 text-cyan-500 animate-spin" />
              <p className="text-sm text-gray-500">{hasVlm ? 'Qwen VL 正在分析图片...' : 'AI 正在分析商品信息...'}</p>
            </div>
          )}

          {error && <div className="text-center py-8"><p className="text-sm text-red-500 mb-3">{error}</p><button onClick={handleAnalyze} className="text-sm text-indigo-600 font-medium">重试</button></div>}

          {result && !loading && (
            <div className="space-y-4 pb-2">
              <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
                <div className="flex items-center gap-2 mb-3"><Tag className="w-4 h-4 text-amber-600" /><h4 className="text-sm font-semibold text-amber-800">核心卖点</h4></div>
                <div className="flex flex-wrap gap-2">
                  {result.sellingPoints.map((sp, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-gray-700 border border-amber-200">
                      {sp}
                      <button onClick={() => copyText(sp)}><Copy className="w-3 h-3 text-gray-400 hover:text-amber-600" /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <div className="flex items-center gap-2 mb-3"><Tag className="w-4 h-4 text-blue-600" /><h4 className="text-sm font-semibold text-blue-800">搜索关键词</h4></div>
                <div className="flex flex-wrap gap-2">
                  {result.keywords.map((kw, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-sm text-gray-700 border border-blue-200">
                      #{kw}
                      <button onClick={() => copyText(kw)}><Copy className="w-3 h-3 text-gray-400 hover:text-blue-600" /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                  <div className="flex items-center gap-2 mb-2"><Target className="w-4 h-4 text-green-600" /><h4 className="text-sm font-semibold text-green-800">目标人群</h4></div>
                  <p className="text-sm text-gray-700">{result.targetAudience}</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                  <div className="flex items-center gap-2 mb-2"><Eye className="w-4 h-4 text-purple-600" /><h4 className="text-sm font-semibold text-purple-800">使用场景</h4></div>
                  <div className="space-y-1">{result.usageScenarios.map((s, i) => <p key={i} className="text-sm text-gray-700">{s}</p>)}</div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 flex-wrap pt-2">
                <button
                  onClick={() => { setApproved(true); onApprove(result); }}
                  disabled={approved}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    approved ? 'bg-green-50 text-green-600 border border-green-200 cursor-default' : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />{approved ? '已采纳' : '采纳'}
                </button>
                <button
                  onClick={() => { setApproved(false); setSavedAsTemplate(false); onRegenerate(); }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 transition-all"
                >
                  <RefreshCw className="w-4 h-4" />重新生成
                </button>
                <button
                  onClick={() => { setSavedAsTemplate(true); onSaveAsTemplate(result); }}
                  disabled={savedAsTemplate}
                  className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    savedAsTemplate ? 'bg-purple-50 text-purple-600 border border-purple-200 cursor-default' : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />{savedAsTemplate ? '已收藏' : '保存为模板'}
                </button>
                <button
                  onClick={() => {
                    const text = [
                      '卖点：' + result.sellingPoints.join('、'),
                      '关键词：' + result.keywords.join(' '),
                      '人群：' + result.targetAudience,
                      '场景：' + result.usageScenarios.join('、'),
                    ].join('\n');
                    navigator.clipboard.writeText(text);
                    setCopied('all');
                    setTimeout(() => setCopied(''), 1500);
                  }}
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium border border-gray-200 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-all"
                >
                  {copied === 'all' ? <><Check className="w-3.5 h-3.5 text-green-500" />已复制</> : <><Copy className="w-3.5 h-3.5" />一键复制</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
