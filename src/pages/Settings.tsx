import { RotateCcw, Save, Cpu, MessageSquare, Eye, Image, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { AppSettings } from '../types';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onReset: () => void;
}

const TITLE_STYLES: { value: AppSettings['titleStyle']; label: string; desc: string }[] = [
  { value: 'promo', label: '促销型', desc: '突出价格、限时、优惠等关键词' },
  { value: 'minimal', label: '简约型', desc: '简洁明了，直击核心卖点' },
  { value: 'brand', label: '品牌调性', desc: '强化品牌名，偏高端质感' },
  { value: 'functional', label: '功能型', desc: '突出材质、规格等参数信息' },
];

const COPY_LENGTHS: { value: AppSettings['copyLength']; label: string; desc: string }[] = [
  { value: 'short', label: '精简', desc: '1 句核心卖点' },
  { value: 'medium', label: '标准', desc: '1-2 句卖点文案（默认）' },
  { value: 'long', label: '详细', desc: '2-3 句详细描述' },
];

const IMAGE_STYLES: { value: AppSettings['imageStyle']; label: string; desc: string }[] = [
  { value: 'clean', label: '简洁白底', desc: '白色/浅灰背景，突出商品本身' },
  { value: 'vibrant', label: '活力色彩', desc: '渐变色彩背景，视觉冲击力强' },
  { value: 'minimalist', label: '极简风格', desc: '大面积留白，高级感' },
];

const inputCls = 'w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono';

function ApiKeyRow({ label, desc, href, value, onChange, extra }: {
  label: string; desc: string; href: string; value: string;
  onChange: (v: string) => void; extra?: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-400 mt-1">
          {desc}
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 ml-1">获取 Key →</a>
        </p>
      </div>
      <input type="password" value={value} onChange={e => onChange(e.target.value)} placeholder="sk-..." className={inputCls} />
      {value && <p className="text-xs text-green-600">✓ 已配置</p>}
      {extra}
    </div>
  );
}

export default function SettingsPage({ settings, onUpdate, onReset }: SettingsPageProps) {
  const [aiExpanded, setAiExpanded] = useState(true);
  const [genExpanded, setGenExpanded] = useState(true);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-8 py-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">设置</h2>
          <p className="text-sm text-gray-500 mt-1">配置 AI 接口与生成偏好</p>
        </div>

        {/* ========== AI 配置 ========== */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <button
            onClick={() => setAiExpanded(!aiExpanded)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-indigo-600" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-gray-900">AI 配置</h3>
                <p className="text-xs text-gray-400">文案生成 · 图片识别 · 图片生成</p>
              </div>
            </div>
            {aiExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
          </button>

          {aiExpanded && (
            <div className="px-6 pb-6 space-y-6 border-t border-gray-100 pt-5">
              {/* 文案生成 — DeepSeek */}
              <div className="pl-12 space-y-3">
                <div className="flex items-center gap-2.5 -ml-12 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-pink-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800">文案生成</h4>
                  <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">DeepSeek</span>
                </div>
                <ApiKeyRow
                  label="API Key"
                  desc="用于抖音电商文案生成。Key 仅保存在本地。"
                  href="https://platform.deepseek.com/api_keys"
                  value={settings.deepseekApiKey}
                  onChange={v => onUpdate({ deepseekApiKey: v })}
                  extra={
                    <div className="pt-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">模型</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { v: 'deepseek-v4-pro' as const, label: 'V4 Pro', desc: '最强推理，文案质量最高' },
                          { v: 'deepseek-v4-flash' as const, label: 'V4 Flash', desc: '极速响应，适合批量生成' },
                        ].map(m => (
                          <label key={m.v} className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                            settings.deepseekModel === m.v ? 'border-pink-400 bg-pink-50' : 'border-gray-200 hover:border-gray-300'
                          }`}>
                            <input type="radio" name="deepseekModel" value={m.v} checked={settings.deepseekModel === m.v}
                              onChange={() => onUpdate({ deepseekModel: m.v })} className="mt-0.5 w-4 h-4 text-pink-600" />
                            <div><p className="text-sm font-medium text-gray-800">{m.label}</p><p className="text-xs text-gray-500 mt-0.5">{m.desc}</p></div>
                          </label>
                        ))}
                      </div>
                    </div>
                  }
                />
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* 图片识别 — SiliconFlow */}
              <div className="pl-12 space-y-3">
                <div className="flex items-center gap-2.5 -ml-12 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-cyan-100 flex items-center justify-center">
                    <Eye className="w-4 h-4 text-cyan-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800">图片识别</h4>
                  <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">SiliconFlow · Qwen VL</span>
                </div>
                <ApiKeyRow
                  label="API Key"
                  desc="用于商品图片视觉分析，生成卖点与关键词。"
                  href="https://cloud.siliconflow.cn/account/ak"
                  value={settings.siliconflowApiKey}
                  onChange={v => onUpdate({ siliconflowApiKey: v })}
                  extra={
                    settings.siliconflowApiKey ? (
                      <div className="pt-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">模型</label>
                        <select
                          value={settings.siliconflowModel}
                          onChange={e => onUpdate({ siliconflowModel: e.target.value as any })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none"
                        >
                          <option value="Qwen/Qwen3.6-27B">Qwen3.6 27B — 最新视觉模型，识别精度高</option>
                          <option value="Qwen/Qwen3.5-35B-A3B">Qwen3.5 35B A3B — 大参数MoE，综合能力强</option>
                        </select>
                      </div>
                    ) : undefined
                  }
                />
              </div>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* 图片生成 — SiliconFlow Image Gen（与图片识别共用 Key） */}
              <div className="pl-12 space-y-3">
                <div className="flex items-center gap-2.5 -ml-12 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Image className="w-4 h-4 text-purple-600" />
                  </div>
                  <h4 className="text-sm font-semibold text-gray-800">图片生成</h4>
                  <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">共用上方 API Key</span>
                </div>
                {settings.siliconflowApiKey ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                      <p className="text-xs font-semibold text-purple-700">文生图</p>
                      <p className="text-xs text-purple-500 mt-0.5 font-mono">Kolors</p>
                    </div>
                    <div className="bg-pink-50 rounded-lg p-3 border border-pink-100">
                      <p className="text-xs font-semibold text-pink-700">图生图</p>
                      <p className="text-xs text-pink-500 mt-0.5 font-mono">Qwen-Image-Edit</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">配置上方 SiliconFlow API Key 后即可使用</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ========== 生成偏好 ========== */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <button
            onClick={() => setGenExpanded(!genExpanded)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <Save className="w-5 h-5 text-amber-600" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-gray-900">生成偏好</h3>
                <p className="text-xs text-gray-400">标题风格 · 文案长度 · 主图风格 · 其他</p>
              </div>
            </div>
            {genExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
          </button>

          {genExpanded && (
            <div className="px-6 pb-6 space-y-6 border-t border-gray-100 pt-5">
              {/* Title style */}
              <section className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">默认标题风格</h4>
                <div className="grid grid-cols-2 gap-3">
                  {TITLE_STYLES.map(s => (
                    <label key={s.value} className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      settings.titleStyle === s.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input type="radio" name="titleStyle" value={s.value} checked={settings.titleStyle === s.value}
                        onChange={() => onUpdate({ titleStyle: s.value })} className="mt-0.5 w-4 h-4 text-indigo-600" />
                      <div><p className="text-sm font-medium text-gray-800">{s.label}</p><p className="text-xs text-gray-500 mt-0.5">{s.desc}</p></div>
                    </label>
                  ))}
                </div>
              </section>

              {/* Copy length */}
              <section className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">文案长度</h4>
                <div className="grid grid-cols-3 gap-3">
                  {COPY_LENGTHS.map(s => (
                    <label key={s.value} className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      settings.copyLength === s.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input type="radio" name="copyLength" value={s.value} checked={settings.copyLength === s.value}
                        onChange={() => onUpdate({ copyLength: s.value })} className="mt-0.5 w-4 h-4 text-indigo-600" />
                      <div><p className="text-sm font-medium text-gray-800">{s.label}</p><p className="text-xs text-gray-500 mt-0.5">{s.desc}</p></div>
                    </label>
                  ))}
                </div>
              </section>

              {/* Image style */}
              <section className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">主图风格偏好</h4>
                <div className="grid grid-cols-3 gap-3">
                  {IMAGE_STYLES.map(s => (
                    <label key={s.value} className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      settings.imageStyle === s.value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                      <input type="radio" name="imageStyle" value={s.value} checked={settings.imageStyle === s.value}
                        onChange={() => onUpdate({ imageStyle: s.value })} className="mt-0.5 w-4 h-4 text-indigo-600" />
                      <div><p className="text-sm font-medium text-gray-800">{s.label}</p><p className="text-xs text-gray-500 mt-0.5">{s.desc}</p></div>
                    </label>
                  ))}
                </div>
              </section>

              {/* Other */}
              <section className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-800">其他</h4>
                <label className="flex items-center justify-between py-2 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-gray-800">自动保存到素材库</p>
                    <p className="text-xs text-gray-400">生成时默认勾选「保存商品素材到素材库」</p>
                  </div>
                  <button type="button" onClick={() => onUpdate({ autoSaveToLibrary: !settings.autoSaveToLibrary })}
                    className={`relative w-10 h-5.5 rounded-full transition-colors ${settings.autoSaveToLibrary ? 'bg-indigo-600' : 'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${settings.autoSaveToLibrary ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </label>
                <div className="flex items-center justify-between py-2">
                  <div><p className="text-sm font-medium text-gray-800">每商品变体数</p><p className="text-xs text-gray-400">每个商品生成几个草稿变体</p></div>
                  <select value={settings.variantsPerProduct} onChange={e => onUpdate({ variantsPerProduct: Number(e.target.value) })}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                    {[1, 2, 3].map(n => <option key={n} value={n}>{n} 个</option>)}
                  </select>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Reset */}
        <div className="flex justify-end gap-3 pb-8">
          <button onClick={onReset} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <RotateCcw className="w-4 h-4" />恢复默认
          </button>
        </div>
      </div>
    </div>
  );
}
