import { Sparkles } from 'lucide-react';

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8">
      <div className="w-20 h-20 rounded-2xl bg-indigo-100 flex items-center justify-center mb-6">
        <Sparkles className="w-10 h-10 text-indigo-500" />
      </div>
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        准备生成图文草稿
      </h3>
      <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
        请在左侧输入商品信息，或通过 Excel 批量导入素材，然后点击「生成图文草稿」按钮，AI 将为您批量生成高质量的商品图文内容。
      </p>
    </div>
  );
}
