import type { ProductInput } from '../types';
import ImageUploader from './ImageUploader';
import ReferenceConfig from './ReferenceConfig';

interface OnlineEntryFormProps {
  product: ProductInput;
  onChange: (product: ProductInput) => void;
}

const CATEGORIES = [
  '床上用品',
  '餐饮具',
  '数码配件',
  '服饰鞋包',
  '美妆护肤',
  '母婴用品',
  '家居日用',
  '食品饮料',
  '运动户外',
];

const AUDIENCES = [
  '18-25岁学生',
  '25-35岁都市白领',
  '25-45岁都市白领',
  '35-45岁家庭用户',
  '45岁以上中老年',
  '母婴人群',
  '运动爱好者',
];

const SIZES = [
  '均码',
  'S/M/L/XL',
  '1.2m床',
  '1.5m床',
  '1.8m床',
  '200ml',
  '300ml',
  '500ml',
  '1000ml',
];

export default function OnlineEntryForm({
  product,
  onChange,
}: OnlineEntryFormProps) {
  const update = (field: Partial<ProductInput>) => {
    onChange({ ...product, ...field });
  };

  const inputClass =
    'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow bg-white';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div className="space-y-5">
      {/* Product Name */}
      <div>
        <label className={labelClass}>
          商品名称 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={product.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="请输入商品名称"
          className={inputClass}
        />
      </div>

      {/* Category & Brand */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>类目</label>
          <select
            value={product.category}
            onChange={(e) => update({ category: e.target.value })}
            className={inputClass}
          >
            <option value="">请选择类目</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>品牌</label>
          <input
            type="text"
            value={product.brand}
            onChange={(e) => update({ brand: e.target.value })}
            placeholder="请输入品牌"
            className={inputClass}
          />
        </div>
      </div>

      {/* Material & Size */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>材质</label>
          <input
            type="text"
            value={product.material}
            onChange={(e) => update({ material: e.target.value })}
            placeholder="如：纯棉/不锈钢"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>尺寸/规格</label>
          <select
            value={product.size}
            onChange={(e) => update({ size: e.target.value })}
            className={inputClass}
          >
            <option value="">请选择尺寸</option>
            {SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Color & Audience */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>颜色</label>
          <input
            type="text"
            value={product.color}
            onChange={(e) => update({ color: e.target.value })}
            placeholder="如：冰川灰"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>适用人群</label>
          <select
            value={product.targetAudience}
            onChange={(e) => update({ targetAudience: e.target.value })}
            className={inputClass}
          >
            <option value="">请选择人群</option>
            {AUDIENCES.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Images */}
      <ImageUploader
        images={product.images}
        onChange={(imgs) => update({ images: imgs })}
        label={
          <>
            商品图片 <span className="text-red-500">*</span>
          </>
        }
        description="上传白底图或场景图，建议尺寸 800x800px 以上"
        max={5}
      />

      {/* Divider */}
      <div className="border-t border-gray-200 pt-4">
        <ReferenceConfig
          links={product.referenceLinks}
          images={product.referenceImages}
          onLinksChange={(links) => update({ referenceLinks: links })}
          onImagesChange={(imgs) => update({ referenceImages: imgs })}
        />
      </div>
    </div>
  );
}
