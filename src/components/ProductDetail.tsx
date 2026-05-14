import { Sparkles, Eye, Image, MessageSquare, Tag, Users, Ruler, Palette } from 'lucide-react';
import type { ProductRecord } from '../types';

interface Props {
  product: ProductRecord;
  onCopywriting: () => void;
  onImageRecognition: () => void;
  onPosterGenerate: () => void;
}

export default function ProductDetail({ product, onCopywriting, onImageRecognition, onPosterGenerate }: Props) {
  const fields = [
    { icon: Tag, label: '品牌', value: product.brand },
    { icon: Tag, label: '类目', value: product.category },
    { icon: Palette, label: '材质', value: product.material },
    { icon: Ruler, label: '规格', value: product.size },
    { icon: Palette, label: '颜色', value: product.color },
    { icon: Users, label: '适用人群', value: product.targetAudience },
  ].filter(f => f.value);

  return (
    <div className="bg-white rounded-xl border-2 border-indigo-200 shadow-sm overflow-hidden">
      {/* Images */}
      {product.images.length > 0 && (
        <div className="flex gap-2 px-5 pt-5 pb-3 overflow-x-auto">
          {product.images.map((src, i) => (
            <img key={i} src={src} alt={`${product.name}-${i}`} className="w-24 h-24 object-cover rounded-lg border border-gray-200 flex-shrink-0" />
          ))}
        </div>
      )}

      {/* Fields */}
      <div className="px-5 py-3 grid grid-cols-3 gap-3">
        {fields.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-2 text-sm">
            <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-gray-500">{label}:</span>
            <span className="text-gray-800 font-medium truncate">{value}</span>
          </div>
        ))}
        {product.referenceLinks.length > 0 && (
          <div className="col-span-3 text-sm text-gray-500 truncate">
            参考链接: {product.referenceLinks[0]}
          </div>
        )}
      </div>

      {/* Saved copy */}
      {product.savedDouyinCopy && (
        <div className="px-5 py-3 border-t border-gray-100 bg-pink-50/50">
          <p className="text-xs font-semibold text-pink-600 mb-2">📱 已保存的抖音文案</p>
          <p className="text-sm font-bold text-gray-800 mb-1">{product.savedDouyinCopy.title}</p>
          <p className="text-xs text-gray-600 line-clamp-2">{product.savedDouyinCopy.script}</p>
        </div>
      )}

      {/* Saved poster */}
      {product.savedPoster && (
        <div className="px-5 py-3 border-t border-gray-100 bg-purple-50/50">
          <p className="text-xs font-semibold text-purple-600 mb-2">🖼️ 已保存的海报</p>
          <img src={product.savedPoster} alt="已采纳海报" className="w-full rounded-lg border border-purple-200 shadow-sm" />
        </div>
      )}

      {/* Saved recognition */}
      {product.savedRecognition && (
        <div className="px-5 py-3 border-t border-gray-100 bg-cyan-50/50 space-y-2">
          <p className="text-xs font-semibold text-cyan-600">🔍 已保存的图片分析</p>
          <div className="flex flex-wrap gap-1.5">
            {product.savedRecognition.sellingPoints.map((sp, i) => (
              <span key={i} className="text-xs bg-white px-2 py-0.5 rounded-full border border-cyan-200 text-gray-700">{sp}</span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {product.savedRecognition.keywords.map((kw, i) => (
              <span key={i} className="text-xs text-cyan-600 bg-cyan-100 px-1.5 py-0.5 rounded">#{kw}</span>
            ))}
          </div>
          <p className="text-xs text-gray-500">🎯 {product.savedRecognition.targetAudience}</p>
        </div>
      )}

      {/* AI Action buttons */}
      <div className="px-5 pb-5 pt-2 border-t border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">AI 工具</p>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={onCopywriting}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 hover:border-pink-300 hover:shadow-sm transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-pink-500 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-800 group-hover:text-pink-700">生成文案</p>
              <p className="text-xs text-gray-400">抖音/电商带货</p>
            </div>
          </button>

          <button
            onClick={onImageRecognition}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 hover:border-cyan-300 hover:shadow-sm transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center flex-shrink-0">
              <Eye className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-800 group-hover:text-cyan-700">识别图片</p>
              <p className="text-xs text-gray-400">卖点 · 关键词</p>
            </div>
          </button>

          <button
            onClick={onPosterGenerate}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200 hover:border-purple-300 hover:shadow-sm transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center flex-shrink-0">
              <Image className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-800 group-hover:text-purple-700">生成海报</p>
              <p className="text-xs text-gray-400">电商/抖音素材</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
