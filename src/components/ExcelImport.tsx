import { useState, useId, DragEvent, ChangeEvent } from 'react';
import { Upload, FileSpreadsheet, Loader2, CheckCircle2 } from 'lucide-react';
import type { ProductInput } from '../types';
import { parseExcelMock } from '../mock';

interface ExcelImportProps {
  onImport: (products: ProductInput[]) => void;
}

export default function ExcelImport({ onImport }: ExcelImportProps) {
  const inputId = useId();
  const [loading, setLoading] = useState(false);
  const [imported, setImported] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const doImport = async () => {
    setLoading(true);
    setImported(false);
    try {
      const products = await parseExcelMock();
      onImport(products);
      setImported(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      doImport();
      e.target.value = '';
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      doImport();
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!loading) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  return (
    <div className="space-y-4">
      <label
        htmlFor={inputId}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all select-none ${
          loading
            ? 'border-indigo-300 bg-indigo-50 cursor-not-allowed'
            : isDragOver
              ? 'border-indigo-400 bg-indigo-50 scale-[1.02]'
              : 'border-gray-300 hover:border-indigo-300 hover:bg-gray-50'
        } ${imported ? 'border-green-400 bg-green-50' : ''}`}
      >
        <input
          id={inputId}
          type="file"
          accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          onChange={handleChange}
          className="sr-only"
        />

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <div>
              <p className="text-sm font-medium text-indigo-700">
                正在解析 Excel 文件...
              </p>
              <p className="text-xs text-indigo-400 mt-1">
                AI 正在识别商品信息
              </p>
            </div>
          </div>
        ) : imported ? (
          <div className="flex flex-col items-center gap-3">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
            <div>
              <p className="text-sm font-medium text-green-700">导入成功！</p>
              <p className="text-xs text-green-500 mt-1">
                已解析 3 条商品数据，请查看下方列表
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">
                {isDragOver ? '松开以导入文件' : '拖拽或点击上传 Excel 文件'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                支持 .xlsx / .xls 格式，每行一条商品数据
              </p>
            </div>
            <Upload className="w-5 h-5 text-gray-400" />
          </div>
        )}
      </label>

      {/* Template download hint */}
      <div className="bg-gray-50 rounded-lg p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-gray-400" />
          <span className="text-xs text-gray-500">没有模板？</span>
        </div>
        <button
          type="button"
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
          onClick={() => {
            /* Template download would go here */
          }}
        >
          下载导入模板
        </button>
      </div>
    </div>
  );
}
