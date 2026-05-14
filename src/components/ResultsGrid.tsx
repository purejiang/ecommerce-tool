import type { GeneratedDraft } from '../types';
import DraftCard from './DraftCard';

interface ResultsGridProps {
  drafts: GeneratedDraft[];
  onApprove: (id: string) => void;
  onEdit: (id: string) => void;
  onRegenerate: (id: string) => void;
  onSave: (id: string) => void;
}

export default function ResultsGrid({
  drafts,
  onApprove,
  onEdit,
  onRegenerate,
  onSave,
}: ResultsGridProps) {
  const approvedCount = drafts.filter((d) => d.status === 'approved').length;

  return (
    <div className="h-full flex flex-col">
      {/* Stats bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-gray-700">
            生成结果
          </h3>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {drafts.length} 个草稿
          </span>
          {approvedCount > 0 && (
            <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              {approvedCount} 已采纳
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">
          点击卡片下方按钮进行操作
        </span>
      </div>

      {/* Draft cards grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {drafts.map((draft) => (
            <DraftCard
              key={draft.id}
              draft={draft}
              onApprove={onApprove}
              onEdit={onEdit}
              onRegenerate={onRegenerate}
              onSave={onSave}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
