import { useState } from 'react';
import { Bookmark, ChevronDown, Sparkles, Trash2 } from 'lucide-react';
import type { SavedTemplate } from '../types';

interface TemplateSelectorProps {
  templates: SavedTemplate[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenLibrary: () => void;
}

export default function TemplateSelector({
  templates,
  selectedId,
  onSelect,
  onOpenLibrary,
}: TemplateSelectorProps) {
  const [expanded, setExpanded] = useState(false);

  const selected = templates.find((t) => t.id === selectedId);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">选择模板</label>
        <button
          type="button"
          onClick={onOpenLibrary}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors flex items-center gap-1"
        >
          <Bookmark className="w-3.5 h-3.5" />
          管理模板库
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="p-3 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-center">
          <p className="text-xs text-gray-400">
            暂无收藏模板，生成结果后可收藏
          </p>
        </div>
      ) : (
        <div className="relative">
          {/* Trigger */}
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white hover:border-gray-400 transition-colors text-left"
          >
            {selected ? (
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                <span className="truncate text-gray-700 font-medium">
                  {selected.name}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-gray-400">
                <Sparkles className="w-4 h-4" />
                <span>系统默认生成</span>
              </div>
            )}
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Dropdown */}
          {expanded && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-52 overflow-y-auto">
              {/* Default option */}
              <button
                type="button"
                onClick={() => {
                  onSelect(null);
                  setExpanded(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                  !selectedId ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600'
                }`}
              >
                <Sparkles className="w-4 h-4 flex-shrink-0" />
                <span>系统默认生成</span>
                {!selectedId && (
                  <span className="ml-auto text-xs text-indigo-500">当前</span>
                )}
              </button>

              <div className="border-t border-gray-100" />

              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onSelect(tpl.id);
                    setExpanded(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors text-left ${
                    selectedId === tpl.id
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600'
                  }`}
                >
                  <Bookmark className="w-4 h-4 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{tpl.name}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {[
                        tpl.saveTitle && '标题',
                        tpl.saveCopywriting && '文案',
                        tpl.saveImage && '主图',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  {selectedId === tpl.id && (
                    <span className="text-xs text-indigo-500 flex-shrink-0">
                      当前
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
