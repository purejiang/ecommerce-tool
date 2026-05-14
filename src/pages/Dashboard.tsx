import { useMemo } from 'react';
import {
  FileText,
  CheckCircle2,
  Bookmark,
  TrendingUp,
  ArrowRight,
  Clock,
  Sparkles,
  Zap,
  Settings,
} from 'lucide-react';
import type { GenerationRecord, SavedTemplate, PageType } from '../types';

interface DashboardProps {
  records: GenerationRecord[];
  templates: SavedTemplate[];
  draftHistory: { approved: number; total: number };
  onNavigate: (page: PageType) => void;
}

export default function Dashboard({
  records,
  templates,
  draftHistory,
  onNavigate,
}: DashboardProps) {
  const stats = useMemo(() => {
    const totalGenerations = records.length;
    const totalProducts = records.reduce((s, r) => s + r.productCount, 0);
    const totalDrafts = records.reduce((s, r) => s + r.draftCount, 0);
    const lastGen = records[0] ?? null;
    return { totalGenerations, totalProducts, totalDrafts, lastGen };
  }, [records]);

  const recentRecords = records.slice(0, 5);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-8 py-8 space-y-8">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-gray-900">首页概览</h2>
          <p className="text-sm text-gray-500 mt-1">
            查看项目整体进度与最新动态
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-4">
          <div
            onClick={() => onNavigate('products')}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-indigo-600" />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalGenerations}</p>
            <p className="text-xs text-gray-500 mt-1">总生成次数</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-amber-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalDrafts}</p>
            <p className="text-xs text-gray-500 mt-1">累计生成草稿</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900">{draftHistory.approved}</p>
            <p className="text-xs text-gray-500 mt-1">已采纳草稿</p>
          </div>

          <div
            onClick={() => onNavigate('templates')}
            className="bg-white rounded-xl border border-gray-200 p-5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Bookmark className="w-5 h-5 text-purple-600" />
              </div>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-purple-400 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{templates.length}</p>
            <p className="text-xs text-gray-500 mt-1">收藏模板</p>
          </div>
        </div>

        {/* Quick actions + Recent activity */}
        <div className="grid grid-cols-3 gap-6">
          {/* Quick actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">快捷操作</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('products')}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors text-left"
              >
                <Zap className="w-4.5 h-4.5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium text-indigo-700">新建图文生成任务</p>
                  <p className="text-xs text-indigo-400">在线录入或批量导入商品</p>
                </div>
              </button>
              <button
                onClick={() => onNavigate('templates')}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors text-left"
              >
                <Bookmark className="w-4.5 h-4.5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-purple-700">管理模板库</p>
                  <p className="text-xs text-purple-400">查看与编辑收藏的模板</p>
                </div>
              </button>
              <button
                onClick={() => onNavigate('settings')}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-left"
              >
                <Settings className="w-4.5 h-4.5 text-gray-600" />
                <div>
                  <p className="text-sm font-medium text-gray-700">调整生成偏好</p>
                  <p className="text-xs text-gray-400">配置默认规则与风格</p>
                </div>
              </button>
            </div>
          </div>

          {/* Recent activity */}
          <div className="col-span-2 bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">最近生成记录</h3>
              {records.length > 0 && (
                <span className="text-xs text-gray-400">{records.length} 条记录</span>
              )}
            </div>

            {recentRecords.length === 0 ? (
              <div className="text-center py-12">
                <TrendingUp className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-400">暂无生成记录</p>
                <button
                  onClick={() => onNavigate('products')}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium mt-2 inline-block"
                >
                  去创建第一个任务 →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentRecords.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-4 px-4 py-3 rounded-lg bg-gray-50 border border-gray-100"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        r.mode === 'excel'
                          ? 'bg-green-100 text-green-600'
                          : 'bg-indigo-100 text-indigo-600'
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">
                        {r.productNames.slice(0, 2).join('、')}
                        {r.productNames.length > 2 && ` 等${r.productNames.length}个商品`}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {r.mode === 'excel' ? 'Excel批量导入' : '在线录入'} ·{' '}
                        {r.draftCount} 个草稿
                        {r.templateUsed && ` · 模板「${r.templateUsed}」`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                      <Clock className="w-3 h-3" />
                      {formatDate(r.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
