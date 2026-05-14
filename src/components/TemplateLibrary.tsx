import { useState } from 'react';
import {
  X,
  Search,
  Trash2,
  Edit3,
  Tag,
  Bookmark,
  Clock,
} from 'lucide-react';
import type { SavedTemplate } from '../types';

interface TemplateLibraryProps {
  templates: SavedTemplate[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<SavedTemplate>) => void;
  onClose: () => void;
}

export default function TemplateLibrary({
  templates,
  onDelete,
  onUpdate,
  onClose,
}: TemplateLibraryProps) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  // Collect all unique tags
  const allTags = Array.from(
    new Set(templates.flatMap((t) => t.tags)),
  ).sort();

  // Filter
  const filtered = templates.filter((t) => {
    const matchSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchTag = !selectedTag || t.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const startEdit = (tpl: SavedTemplate) => {
    setEditingId(tpl.id);
    setEditName(tpl.name);
  };

  const saveEdit = (id: string) => {
    if (editName.trim()) {
      onUpdate(id, { name: editName.trim() });
    }
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 max-h-[75vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-gray-900">我的模板库</h3>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {templates.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="px-6 py-3 border-b border-gray-100 flex-shrink-0 space-y-2.5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索模板名称或标签..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          {allTags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  !selectedTag
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                全部
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() =>
                    setSelectedTag(selectedTag === tag ? null : tag)
                  }
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                    selectedTag === tag
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-6 py-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <Bookmark className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-400">
                {templates.length === 0
                  ? '还没有收藏任何模板，在生成结果中点击「收藏」即可添加'
                  : '没有匹配的模板'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex items-start gap-4 p-4 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors bg-white"
                >
                  {/* Thumbnail */}
                  {tpl.saveImage && (
                    <img
                      src={tpl.mainImage}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                    />
                  )}

                  <div className="flex-1 min-w-0">
                    {/* Name */}
                    {editingId === tpl.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onBlur={() => saveEdit(tpl.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(tpl.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-full px-2 py-1 text-sm font-semibold border border-indigo-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                        autoFocus
                      />
                    ) : (
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {tpl.name}
                      </h4>
                    )}

                    {/* Saved parts */}
                    <div className="flex gap-1.5 mt-1">
                      {tpl.saveTitle && (
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          标题
                        </span>
                      )}
                      {tpl.saveCopywriting && (
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          文案
                        </span>
                      )}
                      {tpl.saveImage && (
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                          主图
                        </span>
                      )}
                    </div>

                    {/* Tags */}
                    {tpl.tags.length > 0 && (
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {tpl.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-0.5 text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded"
                          >
                            <Tag className="w-2.5 h-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Date */}
                    <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(tpl.createdAt)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => startEdit(tpl)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="重命名"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(tpl.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
