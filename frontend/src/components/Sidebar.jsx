import React from 'react';
import { 
  LayoutDashboard, 
  FolderTree, 
  BarChart3,
  Sparkles,
  Database,
  RotateCcw
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onSeedSampleData }) {
  const navItems = [
    { id: 'dashboard', label: 'Topic Analytics', icon: LayoutDashboard },
    { id: 'tree', label: 'Technologies & Tree', icon: FolderTree },
    { id: 'matrix', label: 'Difficulty & Depth', icon: BarChart3 },
    { id: 'revisions', label: 'Revision Scheduler', icon: RotateCcw }
  ];

  return (
    <aside className="w-64 bg-dark-sidebar border-r border-slate-800/60 flex flex-col justify-between h-screen sticky top-0 z-30 select-none">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-lg leading-tight tracking-wide">
              Topic<span className="text-indigo-400">Master</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Topic Tracker & Analytics</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-md shadow-indigo-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 transition-transform duration-200 ${isActive ? 'scale-110 text-indigo-400' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer & Demo Data Seed */}
      <div className="p-4 border-t border-slate-800/60 space-y-3">
        <button
          onClick={onSeedSampleData}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/50 text-xs text-slate-300 transition-colors"
          title="Seed demo technologies and topic trees"
        >
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>Seed Demo Topic Tree</span>
        </button>

        <div className="px-2 text-[11px] text-slate-500 text-center font-medium">
          Topic-Centric Learning Engine
        </div>
      </div>
    </aside>
  );
}
