const BASE_URL = 'https://api.deepseek.com/chat/completions';

export const DEEPSEEK_MODELS = [
  { value: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro', desc: '最强推理，适合复杂文案' },
  { value: 'deepseek-v4-flash', label: 'DeepSeek V4 Flash', desc: '快速响应，适合批量生成' },
] as const;

export type DeepSeekModel = (typeof DEEPSEEK_MODELS)[number]['value'];

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  choices: { message: { content: string } }[];
}

export async function chat(
  apiKey: string,
  model: DeepSeekModel,
  messages: ChatMessage[],
): Promise<string> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      thinking: { type: 'enabled' },
      reasoning_effort: 'high',
      stream: false,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error ${res.status}: ${err}`);
  }

  const data: ChatResponse = await res.json();
  return data.choices[0]?.message?.content ?? '';
}

// ── Douyin copywriting styles ──────────────────────────────

export type CopyStyle = 'promo' | 'grass' | 'review' | 'story' | 'trend';

export const COPY_STYLES: { value: CopyStyle; label: string; desc: string; icon: string }[] = [
  { value: 'promo', label: '大促促销', desc: '限时优惠、促销话术、紧迫感', icon: '🔥' },
  { value: 'grass', label: '种草推荐', desc: '安利种草、好物分享、真实体验', icon: '🌿' },
  { value: 'review', label: '测评对比', desc: '客观评测、参数对比、专业分析', icon: '📊' },
  { value: 'story', label: '故事场景', desc: '使用场景、痛点共鸣、生活化', icon: '📖' },
  { value: 'trend', label: '热点趋势', desc: '蹭热点、潮流趋势、话题营销', icon: '🚀' },
];

export function buildCopywritingPrompt(
  product: {
    name: string;
    category: string;
    brand: string;
    material: string;
    size: string;
    color: string;
    targetAudience: string;
  },
  style: CopyStyle,
): ChatMessage[] {
  const styleInfo = COPY_STYLES.find((s) => s.value === style)!;

  const systemPrompt = `你是一个专业的抖音电商文案策划专家，擅长撰写高转化的带货文案。

## 你的任务
根据商品信息，生成适合抖音平台的电商带货文案。

## 当前要求的文案风格：${styleInfo.label}（${styleInfo.desc}）

## 输出格式
请按以下格式输出，用三个等号分隔每个部分：

===
【短视频标题】（15-30字，吸引眼球，包含关键词，带emoji）
===
【口播脚本】（80-150字，口语化，有节奏感，适合真人出镜或配音）
===
【评论区置顶】（1-2句话，引导互动、引导下单，20-50字）
===
【搜索关键词】（3-5个精准关键词，用逗号分隔）
===
【直播话术】（30-60字，适合直播间介绍该商品时使用）

## 注意事项
- 语言要有网感、口语化，符合抖音平台调性
- 适当使用 emoji，但不要过度
- 突出卖点，解决用户痛点
- 禁止使用「家人们」「宝子们」等过度营销的称呼`;

  const userPrompt = `请为以下商品生成${styleInfo.label}风格的抖音电商文案：

📦 商品名称：${product.name}
📂 类目：${product.category}
🏷️ 品牌：${product.brand}
🔧 材质/成分：${product.material}
📏 规格/尺寸：${product.size}
🎨 颜色：${product.color}
👥 适用人群：${product.targetAudience}

请严格按照输出格式生成。`;

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];
}

/** Parse the AI response into structured parts */
export function parseCopywritingResponse(text: string): {
  title: string;
  script: string;
  comment: string;
  keywords: string;
  liveScript: string;
} {
  const parts = text.split('===').map((s) => s.trim()).filter(Boolean);
  return {
    title: parts[0]?.replace(/^【短视频标题】\s*/, '') || '',
    script: parts[1]?.replace(/^【口播脚本】\s*/, '') || '',
    comment: parts[2]?.replace(/^【评论区置顶】\s*/, '') || '',
    keywords: parts[3]?.replace(/^【搜索关键词】\s*/, '') || '',
    liveScript: parts[4]?.replace(/^【直播话术】\s*/, '') || '',
  };
}
