import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { ProductInput } from '../types';
import { createEmptyProduct } from '../mock';
import ImageUploader from './ImageUploader';

interface AddProductDialogProps {
  onAdd: (product: ProductInput) => void;
  onClose: () => void;
}

const CATEGORIES = ['床上用品','餐饮具','数码配件','服饰鞋包','美妆护肤','母婴用品','家居日用','食品饮料','运动户外'];
const AUDIENCES = ['18-25岁学生','25-35岁都市白领','25-45岁都市白领','35-45岁家庭用户','45岁以上中老年','母婴人群','运动爱好者'];

export default function AddProductDialog({ onAdd, onClose }: AddProductDialogProps) {
  const [product, setProduct] = useState<ProductInput>(createEmptyProduct);

  const update = (p: Partial<ProductInput>) => setProduct(prev => ({ ...prev, ...p }));

  const handleSubmit = () => {
    if (!product.name.trim()) return;
    onAdd({ ...product, id: '' });
    onClose();
  };

  const cls = 'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[85vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-gray-900">添加商品</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4 text-gray-400" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">商品名称 <span className="text-red-500">*</span></label>
            <input type="text" value={product.name} onChange={e => update({ name: e.target.value })} placeholder="请输入商品名称" className={cls} autoFocus />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">类目</label>
              <select value={product.category} onChange={e => update({ category: e.target.value })} className={cls}>
                <option value="">请选择</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">品牌</label>
              <input type="text" value={product.brand} onChange={e => update({ brand: e.target.value })} placeholder="请输入品牌" className={cls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">材质</label>
              <input type="text" value={product.material} onChange={e => update({ material: e.target.value })} placeholder="如：纯棉/不锈钢" className={cls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">规格</label>
              <input type="text" value={product.size} onChange={e => update({ size: e.target.value })} placeholder="如：1.8m床" className={cls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">颜色</label>
              <input type="text" value={product.color} onChange={e => update({ color: e.target.value })} placeholder="如：冰川灰" className={cls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">适用人群</label>
              <select value={product.targetAudience} onChange={e => update({ targetAudience: e.target.value })} className={cls}>
                <option value="">请选择</option>
                {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>
          <ImageUploader images={product.images} onChange={imgs => update({ images: imgs })} label="商品图片" max={5} />
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">取消</button>
          <button onClick={handleSubmit} disabled={!product.name.trim()} className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed">添加</button>
        </div>
      </div>
    </div>
  );
}
