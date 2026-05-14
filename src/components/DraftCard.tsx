import { Check, Edit3, RefreshCw, CheckCircle2, Bookmark } from 'lucide-react';
import type { GeneratedDraft } from '../types';

interface DraftCardProps {
  draft: GeneratedDraft;
  onApprove: (id: string) => void;
  onEdit: (id: string) => void;
  onRegenerate: (id: string) => void;
  onSave: (id: string) => void;
}

export default function DraftCard({
  draft,
  onApprove,
  onEdit,
  onRegenerate,
  onSave,
}: DraftCardProps) {
  const isApproved = draft.status === 'approved';

  return (
    <div
      className={`bg-white rounded-xl border-2 overflow-hidden transition-all duration-300 ${
        isApproved
          ? 'border-green-400 shadow-green-100 shadow-md'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
      }`}
    >
      {/* Main Image */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        <img
          src={draft.mainImage}
          alt={draft.title}
          className="w-full h-full object-cover"
        />
        {isApproved && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-green-500 text-white px-2.5 py-1 rounded-full text-xs font-medium shadow-lg">
            <CheckCircle2 className="w-3.5 h-3.5" />
            已采纳
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        <h4 className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">
          {draft.title}
        </h4>
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
          {draft.copywriting}
        </p>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 space-y-2">
        {/* Save button */}
        <button
          onClick={() => onSave(draft.id)}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-indigo-200 text-indigo-600 bg-indigo-50/50 hover:bg-indigo-100 hover:border-indigo-300 transition-all"
        >
          <Bookmark className="w-3.5 h-3.5" />
          收藏到模板库
        </button>

        <div className="flex gap-2">
        <button
          onClick={() => onApprove(draft.id)}
          disabled={isApproved}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            isApproved
              ? 'bg-green-50 text-green-600 cursor-default'
              : 'border border-gray-200 text-gray-600 hover:bg-green-50 hover:text-green-600 hover:border-green-300'
          }`}
        >
          {isApproved ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              已采纳
            </>
          ) : (
            <>
              <Check className="w-3.5 h-3.5" />
              采纳
            </>
          )}
        </button>

        <button
          onClick={() => onEdit(draft.id)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-all"
        >
          <Edit3 className="w-3.5 h-3.5" />
          微调
        </button>

        <button
          onClick={() => onRegenerate(draft.id)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-300 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          重生成
        </button>
        </div>
      </div>
    </div>
  );
}
