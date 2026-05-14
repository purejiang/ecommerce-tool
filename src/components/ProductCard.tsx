import { ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type { ProductRecord } from '../types';

interface Props {
  product: ProductRecord;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export default function ProductCard({ product, selected, onSelect, onDelete }: Props) {
  return (
    <div
      onClick={onSelect}
      className={`bg-white rounded-xl border-2 transition-all cursor-pointer group ${
        selected ? 'border-indigo-400 shadow-md shadow-indigo-100' : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      <div className="p-4 flex items-center gap-4">
        {/* Thumbnail */}
        <div className="w-14 h-14 rounded-lg bg-gray-100 border border-gray-200 flex-shrink-0 overflow-hidden">
          {product.images[0] ? (
            <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              <Pencil className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900 truncate">{product.name || '未命名商品'}</h4>
          <div className="flex items-center gap-2 mt-1">
            {product.category && <span className="text-xs text-gray-500">{product.category}</span>}
            {product.brand && <span className="text-xs text-gray-400">· {product.brand}</span>}
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            {product.material && <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{product.material}</span>}
            {product.size && <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{product.size}</span>}
            {product.color && <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{product.color}</span>}
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-gray-400">{product.images.length} 图</span>
          <ChevronRight className={`w-4 h-4 text-gray-300 transition-transform ${selected ? 'rotate-90' : ''}`} />
        </div>

        {/* Delete */}
        <button
          onClick={e => { e.stopPropagation(); onDelete(); }}
          className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
