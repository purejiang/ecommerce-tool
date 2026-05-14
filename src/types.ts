export interface ProductInput {
  id: string;
  name: string;
  category: string;
  brand: string;
  material: string;
  size: string;
  color: string;
  targetAudience: string;
  images: string[];
  referenceLinks: string[];
  referenceImages: string[];
  saveToLibrary: boolean;
}

export interface GeneratedDraft {
  id: string;
  productId: string;
  mainImage: string;
  title: string;
  copywriting: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface SavedTemplate {
  id: string;
  name: string;
  tags: string[];
  createdAt: string;
  /** Which parts were saved */
  saveTitle: boolean;
  saveCopywriting: boolean;
  saveImage: boolean;
  /** The saved content */
  title: string;
  copywriting: string;
  mainImage: string;
  /** Source product values for placeholder replacement when reusing */
  sourceProduct: Pick<
    ProductInput,
    'name' | 'brand' | 'material' | 'size' | 'color' | 'targetAudience'
  >;
}

export interface TemplateApplyResult {
  title: string;
  copywriting: string;
  mainImage: string;
}

export type PageType = 'dashboard' | 'products' | 'templates' | 'settings';

export interface GenerationRecord {
  id: string;
  createdAt: string;
  mode: 'online' | 'excel';
  productCount: number;
  draftCount: number;
  templateUsed: string | null;
  productNames: string[];
}

export interface AppSettings {
  /** DeepSeek API Key */
  deepseekApiKey: string;
  /** DeepSeek model */
  deepseekModel: 'deepseek-v4-pro' | 'deepseek-v4-flash';
  /** SiliconFlow API Key (VLM 图片识别) */
  siliconflowApiKey: string;
  /** SiliconFlow model */
  siliconflowModel: 'Qwen/Qwen3.6-27B' | 'Qwen/Qwen3.5-35B-A3B';
  /** 默认标题风格: '促销' | '简约' | '品牌调性' | '功能型' */
  titleStyle: 'promo' | 'minimal' | 'brand' | 'functional';
  /** 默认文案长度: 'short' | 'medium' | 'long' */
  copyLength: 'short' | 'medium' | 'long';
  /** 主图风格偏好 */
  imageStyle: 'clean' | 'vibrant' | 'minimalist';
  /** 是否自动保存到素材库 */
  autoSaveToLibrary: boolean;
  /** 生成数量偏好 */
  variantsPerProduct: number;
}

export interface DouyinCopyResult {
  title: string;
  script: string;
  comment: string;
  keywords: string;
  liveScript: string;
}

export interface ProductRecord extends ProductInput {
  createdAt: string;
  savedDouyinCopy?: DouyinCopyResult;
  savedRecognition?: AiRecognitionResult;
  savedPoster?: string;
}

export interface AiRecognitionResult {
  sellingPoints: string[];
  keywords: string[];
  targetAudience: string;
  usageScenarios: string[];
  styleDescription: string;
}

export interface AiPoster {
  id: string;
  imageUrl: string;
  label: string;
  format: 'square' | 'vertical' | 'horizontal';
}
