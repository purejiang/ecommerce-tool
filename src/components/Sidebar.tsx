import { LayoutDashboard, FileText, Bookmark, Settings, Zap } from 'lucide-react';
import type { PageType } from '../types';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

const NAV_ITEMS: { page: PageType; label: string; icon: typeof LayoutDashboard }[] = [
  { page: 'dashboard', label: '首页概览', icon: LayoutDashboard },
  { page: 'products', label: '商品列表', icon: FileText },
  { page: 'templates', label: '模板库', icon: Bookmark },
  { page: 'settings', label: '设置', icon: Settings },
];

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <div className="w-[200px] flex-shrink-0 bg-gray-950 text-gray-300 flex flex-col h-screen">
      {/* Brand */}
      <div className="flex-shrink-0 px-4 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Zap className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">图文草稿</h1>
            <p className="text-xs text-gray-500 leading-tight">批量生成工具</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ page, label, icon: Icon }) => {
          const active = currentPage === page;
          return (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 px-4 py-3 border-t border-gray-800">
        <p className="text-xs text-gray-600">v1.0 · 电商图文工具</p>
      </div>
    </div>
  );
}
