const BASE_URL = 'https://api.siliconflow.cn/v1/chat/completions';

export const SILICONFLOW_MODELS = [
  { value: 'Qwen/Qwen3.6-27B', label: 'Qwen3.6 27B', desc: '最新视觉模型，识别精度高' },
  { value: 'Qwen/Qwen3.5-35B-A3B', label: 'Qwen3.5 35B A3B', desc: '大参数MoE，综合能力强' },
] as const;

export type SiliconFlowModel = (typeof SILICONFLOW_MODELS)[number]['value'];

interface VLMMessage {
  role: 'user';
  content: (
    | { type: 'text'; text: string }
    | { type: 'image_url'; image_url: { url: string } }
  )[];
}

interface ChatResponse {
  choices: { message: { content: string } }[];
}

/** Convert a File to base64 data URI */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Convert SVG to PNG via canvas (VLMs don't accept SVG) */
function svgToPngDataUri(svgContent: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 512;
      canvas.height = img.naturalHeight || 512;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法解析该图片，请上传 JPG/PNG 格式的商品图片'));
    };
    img.src = url;
  });
}

/** Decode a base64 data URI to raw content */
function decodeDataUri(dataUri: string): { mime: string; content: string } {
  const match = dataUri.match(/^data:([^;]+);base64,(.+)$/);
  if (match) return { mime: match[1], content: atob(match[2]) };
  // percent-encoded variant
  const pct = dataUri.match(/^data:([^,]+),(.+)$/);
  if (pct) return { mime: pct[1], content: decodeURIComponent(pct[2]) };
  return { mime: '', content: dataUri };
}

/** Convert an image URL to a PNG base64 data URI that VLMs can process */
export async function imageUrlToBase64(url: string): Promise<string> {
  // Already a data URI — check if it's SVG and convert to PNG
  if (url.startsWith('data:')) {
    const { mime, content } = decodeDataUri(url);
    if (mime.includes('svg')) {
      return svgToPngDataUri(content);
    }
    return url;
  }

  // Fetch and convert blob/HTTP URLs
  const res = await fetch(url);
  const blob = await res.blob();

  // If it's SVG, convert to PNG
  if (blob.type.includes('svg')) {
    const text = await blob.text();
    return svgToPngDataUri(text);
  }

  return fileToBase64(new File([blob], 'image.png', { type: blob.type || 'image/png' }));
}

export async function analyzeProductImage(
  apiKey: string,
  model: SiliconFlowModel,
  imageUrl: string,
  productContext: {
    name: string;
    category: string;
    brand: string;
    material: string;
  },
): Promise<string> {
  const base64Image = await imageUrlToBase64(imageUrl);

  const messages: VLMMessage[] = [
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: `你是一个专业的电商商品分析专家。请仔细分析这张商品图片，结合以下商品信息，输出：

【核心卖点】（3-5个，每个10字以内）
【搜索关键词】（5-8个精准搜索词，用逗号分隔）
【目标人群】（一句话描述最适合的购买人群）
【使用场景】（2-3个典型使用场景）
【视觉风格】（一句话描述商品的视觉风格和调性）

商品信息：
- 名称：${productContext.name}
- 类目：${productContext.category}
- 品牌：${productContext.brand}
- 材质：${productContext.material}

请严格按照上述格式输出，不要有其他内容。`,
        },
        {
          type: 'image_url',
          image_url: { url: base64Image },
        },
      ],
    },
  ];

  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 512,
      temperature: 0.7,
      top_p: 0.7,
      frequency_penalty: 0.5,
      stream: false,
      n: 1,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`SiliconFlow API error ${res.status}: ${err}`);
  }

  const data: ChatResponse = await res.json();
  return data.choices[0]?.message?.content ?? '';
}

/** Parse VLM response into structured recognition result */
export function parseVlmResponse(text: string): {
  sellingPoints: string[];
  keywords: string[];
  targetAudience: string;
  usageScenarios: string[];
  styleDescription: string;
} {
  const extract = (label: string) => {
    const regex = new RegExp(`【${label}】\\s*([\\s\\S]*?)(?=【|$)`, 'i');
    return (text.match(regex)?.[1] || '').trim();
  };

  return {
    sellingPoints: extract('核心卖点')
      .split(/[\n,，、]/)
      .map((s) => s.replace(/^[\d.]+\s*/, '').trim())
      .filter(Boolean),
    keywords: extract('搜索关键词')
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean),
    targetAudience: extract('目标人群'),
    usageScenarios: extract('使用场景')
      .split(/[\n,，、]/)
      .map((s) => s.replace(/^[\d.]+\s*/, '').trim())
      .filter(Boolean),
    styleDescription: extract('视觉风格'),
  };
}
