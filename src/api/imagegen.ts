const BASE_URL = 'https://api.siliconflow.cn/v1/images/generations';

// Text-to-image model
export const T2I_MODEL = 'Kwai-Kolors/Kolors';
// Image-to-image model
export const I2I_MODEL = 'Qwen/Qwen-Image-Edit-2509';

interface ImageGenResponse {
  images: { url: string }[];
  timings: { inference: number };
  seed: number;
}

// Size options for different formats
export const SIZE_MAP: Record<string, string> = {
  square: '1024x1024',
  vertical: '768x1280',
  horizontal: '1280x768',
};

/** Build a comprehensive image generation prompt from product info + user prompt */
export function buildImagePrompt(product: {
  name: string; brand: string; material: string; color: string; size: string; targetAudience: string;
}, userPrompt: string): string {
  return `E-commerce product poster for "${product.name}" by ${product.brand}. ${userPrompt}. Product details: ${product.material}, ${product.color}, ${product.size}. Target audience: ${product.targetAudience}. Clean e-commerce layout, high quality product photography style, professional lighting, suitable for Douyin/TikTok shop. NO text, NO watermark, NO logo.`;
}

/** Text-to-image: Kwai-Kolors/Kolors */
export async function generateImages(
  apiKey: string,
  prompt: string,
  imageSize: string,
  batchSize: number = 1,
): Promise<string[]> {
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: T2I_MODEL,
      prompt,
      image_size: imageSize,
      batch_size: batchSize,
      num_inference_steps: 20,
      guidance_scale: 7.5,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`文生图失败 ${res.status}: ${err}`);
  }

  const data: ImageGenResponse = await res.json();
  return data.images.map((img) => img.url);
}

/** Convert any image URL (blob, data URI, http) to a base64 data URI that the API can access */
async function urlToBase64DataUri(url: string): Promise<string> {
  // Already a data URI
  if (url.startsWith('data:')) return url;

  // Fetch and convert to base64
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** Image-to-image: Qwen/Qwen-Image-Edit-2509 */
export async function generateImageToImage(
  apiKey: string,
  prompt: string,
  initImageUrls: string[],
): Promise<string[]> {
  // Convert all images to base64 data URIs (API server can't access blob:// URLs)
  const base64Images = await Promise.all(initImageUrls.slice(0, 3).map(urlToBase64DataUri));

  const payload: Record<string, any> = {
    model: I2I_MODEL,
    prompt,
    num_inference_steps: 20,
    guidance_scale: 4,
  };

  const imageFields = ['image', 'image2', 'image3'];
  base64Images.forEach((img, i) => {
    payload[imageFields[i]] = img;
  });

  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`图生图失败 ${res.status}: ${err}`);
  }

  const data: ImageGenResponse = await res.json();
  return data.images.map((img) => img.url);
}
