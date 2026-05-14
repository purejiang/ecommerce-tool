import type { ProductInput, GeneratedDraft, SavedTemplate } from './types';

let idCounter = 0;
export const uid = () => `${Date.now()}-${++idCounter}`;

/** Encode SVG string to a base64 data URI (handles Chinese reliably) */
function svgToDataUri(svg: string): string {
  const bytes = new TextEncoder().encode(svg);
  const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return `data:image/svg+xml;base64,${btoa(bin)}`;
}

export function createEmptyProduct(): ProductInput {
  return {
    id: uid(),
    name: '',
    category: '',
    brand: '',
    material: '',
    size: '',
    color: '',
    targetAudience: '',
    images: [],
    referenceLinks: [],
    referenceImages: [],
    saveToLibrary: false,
  };
}

const mockExcelProducts: ProductInput[] = [
  {
    id: '',
    name: '夏季冰丝凉席三件套',
    category: '床上用品',
    brand: '北极绒',
    material: '冰丝+聚酯纤维',
    size: '1.8m床',
    color: '冰川灰',
    targetAudience: '25-35岁都市白领',
    images: [],
    referenceLinks: ['https://example.com/ref1'],
    referenceImages: [],
    saveToLibrary: false,
  },
  {
    id: '',
    name: '304不锈钢保温杯大容量',
    category: '餐饮具',
    brand: '富光',
    material: '304不锈钢+PP',
    size: '500ml',
    color: '哑光黑',
    targetAudience: '上班族/学生',
    images: [],
    referenceLinks: [],
    referenceImages: [],
    saveToLibrary: false,
  },
  {
    id: '',
    name: '无线蓝牙降噪耳机',
    category: '数码配件',
    brand: '漫步者',
    material: 'ABS+蛋白皮',
    size: '均码',
    color: '深空灰',
    targetAudience: '18-35岁音乐爱好者',
    images: [],
    referenceLinks: [],
    referenceImages: [],
    saveToLibrary: false,
  },
].map((p) => ({ ...createEmptyProduct(), ...p }));

// ── Test data presets ──────────────────────────────────────────

function makeTestSvg(label: string, sub: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="#eef2ff" rx="12"/>
    <rect x="20" y="20" width="160" height="120" fill="white" rx="8" stroke="#c7d2fe" stroke-width="1.5"/>
    <text x="100" y="72" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#6366f1">${label}</text>
    <text x="100" y="95" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#94a3b8">${sub}</text>
    <rect x="30" y="155" width="60" height="20" rx="10" fill="#6366f1"/>
    <text x="60" y="169" text-anchor="middle" font-family="sans-serif" font-size="9" fill="white">商品图</text>
    <rect x="100" y="155" width="70" height="20" rx="10" fill="#fbbf24"/>
    <text x="135" y="169" text-anchor="middle" font-family="sans-serif" font-size="9" fill="#1e293b">场景图</text>
  </svg>`;
  return svgToDataUri(svg);
}

function makeRefSvg(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="0 0 200 260">
    <rect width="200" height="260" fill="#fefce8" rx="12"/>
    <rect x="15" y="15" width="170" height="180" fill="white" rx="6" stroke="#fde68a" stroke-width="1.5"/>
    <text x="100" y="100" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#eab308">${label}</text>
    <text x="100" y="210" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#94a3b8">爆款参考</text>
    <text x="100" y="230" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#cbd5e1">点击率 8.5%</text>
  </svg>`;
  return svgToDataUri(svg);
}

export interface TestPreset {
  label: string;
  description: string;
  mode: 'online' | 'excel';
  products: ProductInput[];
}

export const TEST_PRESETS: TestPreset[] = [
  {
    label: '场景① 单个商品 · 床上用品',
    description: '填充1条冰丝凉席商品，含品牌/材质/尺寸/参考图/参考链接',
    mode: 'online',
    products: [
      {
        ...createEmptyProduct(),
        name: '夏季冰丝凉席三件套',
        category: '床上用品',
        brand: '北极绒',
        material: '冰丝+聚酯纤维',
        size: '1.8m床',
        color: '冰川灰',
        targetAudience: '25-35岁都市白领',
        images: [makeTestSvg('冰丝凉席', '白底图'), makeTestSvg('冰丝凉席', '场景图')],
        referenceLinks: ['https://detail.tmall.com/item.htm?id=123456'],
        referenceImages: [makeRefSvg('竞品A·月销1w+')],
        saveToLibrary: true,
      },
    ],
  },
  {
    label: '场景② 单个商品 · 数码配件',
    description: '填充1条蓝牙耳机商品，含品牌/材质/适用人群/两张参考截图',
    mode: 'online',
    products: [
      {
        ...createEmptyProduct(),
        name: '无线蓝牙降噪耳机 Pro',
        category: '数码配件',
        brand: '声阔',
        material: 'ABS+蛋白皮',
        size: '均码',
        color: '深空灰',
        targetAudience: '18-35岁音乐爱好者',
        images: [makeTestSvg('降噪耳机', '白底图')],
        referenceLinks: ['https://item.jd.com/100012345.html'],
        referenceImages: [makeRefSvg('竞品B·好评率98%'), makeRefSvg('竞品C·抖音爆款')],
        saveToLibrary: false,
      },
    ],
  },
  {
    label: '场景③ 单个商品 · 美妆护肤',
    description: '填充1条精华液商品，含材质/颜色/适用人群/参考链接',
    mode: 'online',
    products: [
      {
        ...createEmptyProduct(),
        name: '烟酰胺亮肤精华液30ml',
        category: '美妆护肤',
        brand: '珀莱雅',
        material: '烟酰胺+玻尿酸',
        size: '30ml',
        color: '透明',
        targetAudience: '25-35岁都市白领',
        images: [makeTestSvg('亮肤精华', '白底图'), makeTestSvg('亮肤精华', '使用场景')],
        referenceLinks: ['https://www.xiaohongshu.com/explore/abc123'],
        referenceImages: [makeRefSvg('小红书爆款·收藏2w+')],
        saveToLibrary: true,
      },
    ],
  },
  {
    label: '场景④ Excel批量 · 3个不同类目商品',
    description: '模拟Excel导入：冰丝凉席+保温杯+降噪耳机，共3条（切换到Excel Tab）',
    mode: 'excel',
    products: mockExcelProducts.map((p) => ({
      ...p,
      id: uid(),
      images: [makeTestSvg(p.name.slice(0, 4), 'Excel导入')],
      saveToLibrary: true,
    })),
  },
];

// ── Placeholder image generation ───────────────────────────────

const titleTemplates = [
  '【新品首发】{name} 夏日清凉必备 限时特惠',
  '热卖爆款 {name} {material} 品质之选 好评如潮',
  '升级版{name} {size} {color} 送亲友首选',
  '口碑推荐 {name} | {brand}官方正品 值得信赖',
  '性价比之选 {name} 专为{targetAudience}打造',
];

const copywritingTemplates = [
  '甄选{material}材质，触感细腻亲肤，{targetAudience}都在用的品质好物。升级工艺打造，细节彰显不凡品味。',
  '{brand}匠心出品，{color}配色百搭时尚。{size}规格满足日常所需，自用送礼两相宜。',
  '专为{targetAudience}量身定制，{material}精工细作，每一处细节都经得起挑剔。下单即享官方质保。',
  '精选{material}，{brand}品质保证。{color}款式简约大气，轻松驾驭各种场景，好物不等人！',
  '百万用户口碑见证，{name}全新升级。{material}材质+{size}黄金规格，性价比天花板。',
];

function generatePlaceholderImage(
  productName: string,
  brand: string,
  _color: string,
): string {
  const name = productName || '商品主图';
  const brandName = brand || '品牌';

  const xmlSafe = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#eef2ff"/>
          <stop offset="100%" style="stop-color:#e0e7ff"/>
        </linearGradient>
      </defs>
      <rect width="600" height="600" fill="url(#bg)" rx="16"/>
      <rect x="60" y="60" width="480" height="360" fill="white" rx="12" stroke="#c7d2fe" stroke-width="2"/>
      <text x="300" y="200" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#6366f1" font-weight="bold">商品主图</text>
      <text x="300" y="240" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#1e293b" font-weight="bold">${xmlSafe(name)}</text>
      <text x="300" y="285" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#64748b">${xmlSafe(brandName)} | 品质保证</text>
      <rect x="80" y="330" width="140" height="36" rx="18" fill="#6366f1"/>
      <text x="150" y="354" text-anchor="middle" font-family="sans-serif" font-size="14" fill="white" font-weight="bold">限时优惠</text>
      <rect x="240" y="330" width="100" height="36" rx="18" fill="#fbbf24"/>
      <text x="290" y="354" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#1e293b" font-weight="bold">爆款热卖</text>
      <rect x="60" y="440" width="480" height="100" fill="white" rx="12" stroke="#e2e8f0" stroke-width="1"/>
      <text x="300" y="480" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#475569">品质优选 · 限时特惠 · 好评如潮</text>
      <text x="300" y="510" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#94a3b8">点击查看详情</text>
    </svg>`;

  return svgToDataUri(svg);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateDrafts(
  products: ProductInput[],
): Promise<GeneratedDraft[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const drafts: GeneratedDraft[] = products.map((p) => ({
        id: uid(),
        productId: p.id,
        mainImage: generatePlaceholderImage(p.name, p.brand, p.color),
        title: pickRandom(titleTemplates)
          .replace('{name}', p.name)
          .replace('{brand}', p.brand)
          .replace('{material}', p.material)
          .replace('{size}', p.size)
          .replace('{color}', p.color)
          .replace('{targetAudience}', p.targetAudience),
        copywriting: pickRandom(copywritingTemplates)
          .replace('{name}', p.name)
          .replace('{brand}', p.brand)
          .replace('{material}', p.material)
          .replace('{size}', p.size)
          .replace('{color}', p.color)
          .replace('{targetAudience}', p.targetAudience),
        status: 'pending' as const,
      }));
      resolve(drafts);
    }, 2500 + Math.random() * 1000);
  });
}

export function parseExcelMock(): Promise<ProductInput[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockExcelProducts.map((p) => ({ ...p, id: uid() })));
    }, 1200);
  });
}

export function generateDraftsFromTemplate(
  template: SavedTemplate,
  products: ProductInput[],
  applyFn: (tpl: SavedTemplate, product: ProductInput) => { title: string; copywriting: string },
): Promise<GeneratedDraft[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const drafts: GeneratedDraft[] = products.map((p) => {
        const { title, copywriting } = applyFn(template, p);
        return {
          id: uid(),
          productId: p.id,
          mainImage: generatePlaceholderImage(p.name, p.brand, p.color),
          title: title || pickRandom(titleTemplates)
            .replace('{name}', p.name)
            .replace('{brand}', p.brand)
            .replace('{material}', p.material)
            .replace('{size}', p.size)
            .replace('{color}', p.color)
            .replace('{targetAudience}', p.targetAudience),
          copywriting: copywriting || pickRandom(copywritingTemplates)
            .replace('{name}', p.name)
            .replace('{brand}', p.brand)
            .replace('{material}', p.material)
            .replace('{size}', p.size)
            .replace('{color}', p.color)
            .replace('{targetAudience}', p.targetAudience),
          status: 'pending' as const,
        };
      });
      resolve(drafts);
    }, 2000 + Math.random() * 1000);
  });
}
