import { Sparkles, Loader2 } from 'lucide-react';

interface LoadingStateProps {
  count?: number;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-full" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="flex gap-2 pt-2">
          <div className="h-8 bg-gray-100 rounded-lg flex-1" />
          <div className="h-8 bg-gray-100 rounded-lg flex-1" />
          <div className="h-8 bg-gray-100 rounded-lg flex-1" />
        </div>
      </div>
    </div>
  );
}

export default function LoadingState({ count = 3 }: LoadingStateProps) {
  return (
    <div className="h-full flex flex-col">
      {/* AI thinking banner */}
      <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100">
        <div className="relative">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <Loader2 className="w-3 h-3 text-indigo-400 animate-spin absolute -top-0.5 -right-0.5" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-indigo-700">
            AI 正在为您生成图文草稿...
          </p>
          <p className="text-xs text-indigo-400 mt-0.5">
            正在分析商品信息、匹配文案模板、生成商品主图
          </p>
        </div>
      </div>

      {/* Skeleton grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {Array.from({ length: count }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
