import { useState } from 'react';
import { Sparkles, Loader2, X, Download, Check, Image, RefreshCw, Bookmark, ImagePlus, Wand2 } from 'lucide-react';
import type { ProductInput, AiPoster } from '../types';
import { uid } from '../mock';
import { generateImages, generateImageToImage, buildImagePrompt } from '../api/imagegen';

interface Props {
  product: ProductInput;
  onClose: () => void;
  onSaveAsTemplate?: (poster: AiPoster) => void;
  onApprove?: (poster: AiPoster) => void;
  apiKey?: string;
}

function svgToDataUri(svg: string): string {
  const bytes = new TextEncoder().encode(svg);
  const bin = Array.from(bytes, b => String.fromCharCode(b)).join('');
  return `data:image/svg+xml;base64,${btoa(bin)}`;
}

interface StyleConfig {
  bg: [string, string, string];
  btn: [string, string];
  accent: string;
  cta: string;
  tagline: string;
}

function parsePromptStyle(prompt: string): StyleConfig {
  const styles: Record<string, StyleConfig> = {
    大促: { bg: ['#fef2f2','#fee2e2','#fecaca'], btn: ['#ef4444','#dc2626'], accent: '#ef4444', cta: '🔥 限时抢购', tagline: '限时特惠 · 手慢无 · 全场包邮' },
    促销: { bg: ['#fff7ed','#ffedd5','#fed7aa'], btn: ['#f97316','#ea580c'], accent: '#f97316', cta: '⚡ 爆款热卖', tagline: '热销爆款 · 限时折扣 · 好评如潮' },
    种草: { bg: ['#fdf2f8','#fce7f3','#fbcfe8'], btn: ['#ec4899','#db2777'], accent: '#ec4899', cta: '💖 立即种草', tagline: '品质好物 · 值得拥有 · 回购率TOP' },
    简约: { bg: ['#f8fafc','#f1f5f9','#e2e8f0'], btn: ['#1e293b','#334155'], accent: '#475569', cta: '立即查看', tagline: '简单 · 好用 · 品质保证' },
    高端: { bg: ['#f5f3ff','#ede9fe','#ddd6fe'], btn: ['#7c3aed','#6d28d9'], accent: '#7c3aed', cta: '✨ 立即选购', tagline: '匠心打造 · 品质之选 · 尊享体验' },
    年轻: { bg: ['#ecfeff','#cffafe','#a5f3fc'], btn: ['#06b6d4','#0891b2'], accent: '#06b6d4', cta: '🎯 年轻人首选', tagline: '潮流之选 · 颜值在线 · 性价比高' },
    618: { bg: ['#fef2f2','#fee2e2','#fecaca'], btn: ['#ef4444','#dc2626'], accent: '#ef4444', cta: '🎉 618狂欢', tagline: '618大促 · 全年最低 · 错过等一年' },
    双11: { bg: ['#fef2f2','#fee2e2','#fecaca'], btn: ['#ef4444','#dc2626'], accent: '#ef4444', cta: '🛒 双11必抢', tagline: '双11 · 年度底价 · 限时福利' },
  };

  for (const [key, style] of Object.entries(styles)) {
    if (prompt.includes(key)) return style;
  }
  return styles['种草'];
}

function makePosterSvg(product: ProductInput, format: 'square' | 'vertical' | 'horizontal', style: StyleConfig): string {
  const name = product.name || '商品';
  const brand = product.brand || '品质好物';
  const { w, h } = format === 'square' ? { w: 800, h: 800 } : format === 'vertical' ? { w: 600, h: 1000 } : { w: 1000, h: 600 };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${style.bg[0]}"/>
        <stop offset="50%" style="stop-color:${style.bg[1]}"/>
        <stop offset="100%" style="stop-color:${style.bg[2]}"/>
      </linearGradient>
      <linearGradient id="btn" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:${style.btn[0]}"/>
        <stop offset="100%" style="stop-color:${style.btn[1]}"/>
      </linearGradient>
      <filter id="shadow"><feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#00000020"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect x="${w*0.08}" y="${h*0.08}" width="${w*0.84}" height="${h*0.55}" rx="16" fill="white" filter="url(#shadow)"/>
    <text x="${w/2}" y="${h*0.3}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.04)}" fill="#1e293b" font-weight="bold">${name.replace(/</g,'&lt;')}</text>
    <text x="${w/2}" y="${h*0.38}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.025)}" fill="#64748b">${brand.replace(/</g,'&lt;')} | 品质保证</text>
    <rect x="${w*0.15}" y="${h*0.44}" width="${w*0.7}" height="${Math.floor(h*0.06)}" rx="999" fill="url(#btn)"/>
    <text x="${w/2}" y="${h*0.48}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.028)}" fill="white" font-weight="bold">${style.cta}</text>
    <text x="${w/2}" y="${h*0.72}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.022)}" fill="#64748b">${style.tagline}</text>
    <text x="${w/2}" y="${h*0.78}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.018)}" fill="#94a3b8">${product.targetAudience || ''} 都在用的好物推荐</text>
    <rect x="${w*0.08}" y="${h*0.82}" width="${w*0.84}" height="${Math.floor(h*0.06)}" rx="12" fill="white" stroke="${style.accent}30" stroke-width="2"/>
    <text x="${w/2}" y="${h*0.86}" text-anchor="middle" font-family="sans-serif" font-size="${Math.floor(w*0.022)}" fill="${style.accent}" font-weight="bold">✨ ${product.material || '精选材质'} · ${product.size || '黄金规格'} ✨</text>
  </svg>`;
}

const FORMATS: { value: AiPoster['format']; label: string; size: string }[] = [
  { value: 'square', label: '1:1 方图', size: '1024x1024' },
  { value: 'vertical', label: '3:5 竖版', size: '768x1280' },
  { value: 'horizontal', label: '5:3 横版', size: '1280x768' },
];

const PROMPT_PRESETS = [
  { label: '大促', prompt: '大促活动，限时抢购，红色系，紧迫感' },
  { label: '种草', prompt: '种草推荐，粉色少女风，好物分享' },
  { label: '简约', prompt: '简约高级，灰白色调，极简设计' },
  { label: '高端', prompt: '高端质感，紫色奢华，品牌调性' },
  { label: '年轻', prompt: '年轻潮流，青色活力，Z世代' },
  { label: '618', prompt: '618大促，红色狂欢，年终钜惠' },
];

export default function AiPosterGenerator({ product, onClose, onSaveAsTemplate, onApprove, apiKey }: Props) {
  const [prompt, setPrompt] = useState('种草推荐，粉色少女风，好物分享');
  const [mode, setMode] = useState<'text2img' | 'img2img'>('text2img');
  const [format, setFormat] = useState<AiPoster['format']>('square');
  const [loading, setLoading] = useState(false);
  const [poster, setPoster] = useState<AiPoster | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState('');

  const hasRealAi = !!(apiKey && apiKey.trim());
  const selectedFormat = FORMATS.find(f => f.value === format)!;

  const handleGenerate = async () => {
    setLoading(true); setError(''); setSaved(false);
    try {
      let url: string;
      if (hasRealAi) {
        const fullPrompt = buildImagePrompt({
          name: product.name, brand: product.brand, material: product.material,
          color: product.color, size: product.size, targetAudience: product.targetAudience,
        }, prompt);

        if (mode === 'img2img' && product.images.length > 0) {
          const urls = await generateImageToImage(apiKey!, fullPrompt, product.images.slice(0, 3));
          url = urls[0];
        } else {
          const urls = await generateImages(apiKey!, fullPrompt, selectedFormat.size, 1);
          url = urls[0];
        }
      } else {
        await new Promise(r => setTimeout(r, 2000));
        const style = parsePromptStyle(prompt);
        url = svgToDataUri(makePosterSvg(product, format, style));
      }
      setPoster({ id: uid(), imageUrl: url, label: selectedFormat.label, format });
    } catch (e: any) {
      setError(e.message || '生成失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (p: AiPoster) => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    const a = document.createElement('a');
    a.href = p.imageUrl;
    a.download = `poster-${product.name}-${p.format}.png`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[5vh]" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center"><Image className="w-4 h-4 text-white" /></div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">AI 生成电商海报</h3>
              <p className="text-xs text-gray-400">
                {hasRealAi ? '文生图 Kolors · 图生图 Qwen-Image-Edit' : '本地 SVG 模板（设置 API Key 启用 AI 出图）'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>

        {/* Prompt + Generate */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex-shrink-0 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">{product.name}</span>
            {hasRealAi && (
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                <button onClick={() => setMode('text2img')} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${mode === 'text2img' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  <Wand2 className="w-3 h-3" />文生图
                </button>
                <button onClick={() => setMode('img2img')} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${mode === 'img2img' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                  <ImagePlus className="w-3 h-3" />图生图
                </button>
              </div>
            )}
          </div>
          {mode === 'img2img' && !product.images[0] && (
            <p className="text-xs text-amber-600">图生图需要商品至少有一张图片</p>
          )}
          {mode === 'img2img' && product.images.length > 0 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.slice(0, 3).map((src, i) => (
                <div key={i} className="relative flex-shrink-0">
                  <img src={src} alt={`参考图${i + 1}`} className="w-16 h-16 object-cover rounded-lg border-2 border-pink-300" />
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-pink-500 text-white rounded-full text-xs flex items-center justify-center font-bold">{i + 1}</span>
                </div>
              ))}
              <span className="text-xs text-gray-400 self-center">→ AI 参考生成</span>
            </div>
          )}

          {/* Prompt input */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500 flex-shrink-0">提示词</label>
              <input
                type="text"
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="描述你想要的风格，如：大促促销红金配色的电商主图..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none"
              />
            </div>
            {/* Size + Generate row */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500 flex-shrink-0">尺寸</label>
              <select
                value={format}
                onChange={e => setFormat(e.target.value as AiPoster['format'])}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none bg-white"
              >
                {FORMATS.map(f => (
                  <option key={f.value} value={f.value}>{f.label}（{f.size}）</option>
                ))}
              </select>
            </div>

            {/* Preset tags */}
            <div className="flex gap-1.5 flex-wrap">
              <span className="text-xs text-gray-400">快速填充：</span>
              {PROMPT_PRESETS.map(p => (
                <button
                  key={p.label}
                  onClick={() => setPrompt(p.prompt)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    prompt === p.prompt
                      ? 'bg-pink-100 text-pink-700 border border-pink-300'
                      : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading || !prompt.trim()} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 transition-all">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />AI 生成中...</> : <><Sparkles className="w-4 h-4" />生成海报</>}
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {error && (
            <div className="text-center py-8">
              <p className="text-sm text-red-500 mb-3">{error}</p>
              <button onClick={handleGenerate} className="text-sm text-indigo-600 font-medium">重试</button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center py-12 gap-4">
              <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
              <p className="text-sm text-gray-500">AI 正在根据提示词排版生成...</p>
              <p className="text-xs text-gray-400">"{prompt.slice(0, 30)}{prompt.length > 30 ? '...' : ''}"</p>
              <div className="flex gap-3">
                {FORMATS.map(f => <div key={f.value} className="w-20 h-20 bg-gray-200 rounded-lg animate-pulse" />)}
              </div>
            </div>
          )}

          {poster && (
            <div className="space-y-4 pb-2">
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="bg-gray-100 flex items-center justify-center p-4">
                  <img src={poster.imageUrl} alt={poster.label} className="max-w-full max-h-[400px] rounded-lg shadow-lg" />
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-t border-gray-100">
                  <span className="text-xs text-gray-500">{poster.label} · {FORMATS.find(f => f.value === poster.format)?.size}</span>
                  <div className="flex gap-2">
                    {onApprove && (
                      <button
                        onClick={() => { setApproved(true); onApprove(poster); }}
                        disabled={approved}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                          approved ? 'bg-green-50 text-green-600' : 'bg-green-600 hover:bg-green-700 text-white'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />{approved ? '已采纳' : '采纳'}
                      </button>
                    )}
                    {onSaveAsTemplate && (
                      <button
                        onClick={() => { setSaved(true); onSaveAsTemplate(poster); }}
                        disabled={saved}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          saved ? 'bg-purple-50 text-purple-600' : 'border border-gray-200 text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />{saved ? '已收藏' : '保存为模板'}
                      </button>
                    )}
                    <button onClick={() => handleDownload(poster)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-pink-500 text-white hover:bg-pink-600 transition-colors">
                      {copied ? <><Check className="w-3.5 h-3.5" />已下载</> : <><Download className="w-3.5 h-3.5" />下载</>}
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-600 hover:bg-gray-50 transition-all"
              >
                <RefreshCw className="w-4 h-4" />修改提示词重新生成
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
