import { Plus, Trash2, Link2 } from 'lucide-react';
import ImageUploader from './ImageUploader';

interface ReferenceConfigProps {
  links: string[];
  images: string[];
  onLinksChange: (links: string[]) => void;
  onImagesChange: (images: string[]) => void;
}

export default function ReferenceConfig({
  links,
  images,
  onLinksChange,
  onImagesChange,
}: ReferenceConfigProps) {
  const addLink = () => {
    onLinksChange([...links, '']);
  };

  const updateLink = (index: number, value: string) => {
    const updated = [...links];
    updated[index] = value;
    onLinksChange(updated);
  };

  const removeLink = (index: number) => {
    onLinksChange(links.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {/* Reference Links */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            参考链接
          </label>
          <button
            type="button"
            onClick={addLink}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            添加链接
          </button>
        </div>

        {links.length === 0 && (
          <p className="text-xs text-gray-400">可添加竞品或参考商品链接</p>
        )}

        {links.map((link, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="url"
                value={link}
                onChange={(e) => updateLink(i, e.target.value)}
                placeholder="https://..."
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
              />
            </div>
            <button
              type="button"
              onClick={() => removeLink(i)}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Reference Images */}
      <ImageUploader
        images={images}
        onChange={onImagesChange}
        label="参考截图"
        description="上传历史爆款截图或优秀案例图片"
        max={4}
      />
    </div>
  );
}
