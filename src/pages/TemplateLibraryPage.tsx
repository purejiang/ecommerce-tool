import { useState } from 'react';
import { Search, Trash2, Edit3, Tag, Bookmark, Clock, Sparkles } from 'lucide-react';
import type { SavedTemplate } from '../types';

interface TemplateLibraryPageProps {
  templates: SavedTemplate[];
  onUpdate: (id: string, updates: Partial<SavedTemplate>) => void;
  onDelete: (id: string) => void;
}

export default function TemplateLibraryPage({
  templates,
  onUpdate,
  onDelete,
}: TemplateLibraryPageProps) {
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const allTags = Array.from(new Set(templates.flatMap((t) => t.tags))).sort();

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
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  const startEdit = (tpl: SavedTemplate) => {
    setEditingId(tpl.id);
    setEditName(tpl.name);
  };

  const saveEdit = (id: string) => {
    if (editName.trim()) onUpdate(id, { name: editName.trim() });
    setEditingId(null);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">模板库</h2>
            <p className="text-sm text-gray-500 mt-1">
              管理收藏的图文模板，支持搜索、筛选、重命名与删除
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Bookmark className="w-4 h-4" />
            <span>{templates.length} 个模板</span>
          </div>
        </div>

        {/* Search & filter */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索模板名称或标签..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
            />
          </div>
          {allTags.length > 0 && (
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  !selectedTag ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                全部
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    selectedTag === tag ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Template grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-base font-semibold text-gray-600 mb-2">
              {templates.length === 0 ? '还没有收藏模板' : '没有匹配的模板'}
            </h3>
            <p className="text-sm text-gray-400 max-w-sm mx-auto">
              {templates.length === 0
                ? '在「商品任务」中生成草稿后，点击卡片上的「收藏到模板库」即可将好用的标题、文案、主图保存为模板。'
                : '尝试调整搜索关键词或清除标签筛选。'}
            </p>
            {templates.length === 0 && (
              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-indigo-500">
                <Sparkles className="w-3.5 h-3.5" />
                <span>收藏的模板可以套用到新商品上，一键复用</span>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all p-4 flex gap-4"
              >
                {tpl.saveImage && (
                  <img
                    src={tpl.mainImage}
                    alt=""
                    className="w-20 h-20 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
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
                    <h4 className="text-sm font-semibold text-gray-900 truncate">{tpl.name}</h4>
                  )}
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {tpl.saveTitle && (
                      <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">标题</span>
                    )}
                    {tpl.saveCopywriting && (
                      <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">文案</span>
                    )}
                    {tpl.saveImage && (
                      <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">主图</span>
                    )}
                  </div>
                  {tpl.tags.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {tpl.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-0.5 text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                          <Tag className="w-2.5 h-2.5" />{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" />{formatDate(tpl.createdAt)}
                  </p>
                </div>
                <div className="flex items-start gap-1 flex-shrink-0">
                  <button
                    onClick={() => startEdit(tpl)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(tpl.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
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
  );
}
