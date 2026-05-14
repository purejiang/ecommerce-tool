import { useState } from 'react';
import { X, Bookmark, Tag } from 'lucide-react';
import type { GeneratedDraft, ProductInput, SavedTemplate } from '../types';

interface SaveTemplateDialogProps {
  draft: GeneratedDraft;
  sourceProduct: ProductInput;
  onSave: (template: Omit<SavedTemplate, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

const SUGGESTED_TAGS = [
  '主图模板',
  '大促标题',
  '爆款文案',
  '日常上新',
  '品牌调性',
];

export default function SaveTemplateDialog({
  draft,
  sourceProduct,
  onSave,
  onClose,
}: SaveTemplateDialogProps) {
  const [name, setName] = useState(draft.title.slice(0, 30));
  const [saveTitle, setSaveTitle] = useState(true);
  const [saveCopywriting, setSaveCopywriting] = useState(true);
  const [saveImage, setSaveImage] = useState(true);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const addTag = (tag: string) => {
    const t = tag.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    if (!saveTitle && !saveCopywriting && !saveImage) return;

    onSave({
      name: name.trim(),
      tags,
      saveTitle,
      saveCopywriting,
      saveImage,
      title: draft.title,
      copywriting: draft.copywriting,
      mainImage: draft.mainImage,
      sourceProduct: {
        name: sourceProduct.name,
        brand: sourceProduct.brand,
        material: sourceProduct.material,
        size: sourceProduct.size,
        color: sourceProduct.color,
        targetAudience: sourceProduct.targetAudience,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-gray-900">
              收藏到模板库
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          {/* Template name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              模板名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="给模板起个名字..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              autoFocus
            />
          </div>

          {/* Save options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              收藏内容
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={saveTitle}
                  onChange={(e) => setSaveTitle(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-700">标题结构</p>
                  <p className="text-xs text-gray-400 truncate max-w-[300px]">
                    {draft.title}
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={saveCopywriting}
                  onChange={(e) => setSaveCopywriting(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-700">卖点文案</p>
                  <p className="text-xs text-gray-400 truncate max-w-[300px]">
                    {draft.copywriting}
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={saveImage}
                  onChange={(e) => setSaveImage(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <p className="text-sm font-medium text-gray-700">主图风格</p>
                  <p className="text-xs text-gray-400">保存主图排版样式</p>
                </div>
              </label>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              标签
            </label>
            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium"
                >
                  {tag}
                  <button onClick={() => removeTag(tag)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                placeholder="输入标签后按回车"
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((tag) => (
                <button
                  key={tag}
                  onClick={() => addTag(tag)}
                  className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 text-xs hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  <Tag className="w-3 h-3 inline mr-0.5" />
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2.5 px-6 py-4 bg-gray-50 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={
              !name.trim() || (!saveTitle && !saveCopywriting && !saveImage)
            }
            className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            收藏
          </button>
        </div>
      </div>
    </div>
  );
}
