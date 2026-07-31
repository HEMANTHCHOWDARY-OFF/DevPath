import React from 'react';
import { Search, Plus, FolderPlus, CheckCircle2, Layers, Clock, Sparkles } from 'lucide-react';

export default function Header({ 
  overallProgress, 
  totalTopics,
  completedTopics,
  completedHours,
  onOpenAddTech, 
  onOpenAddTopic,
  searchQuery,
  setSearchQuery
}) {
  return (
    <header className="h-20 bg-dark-bg/80 backdrop-blur-md border-b border-slate-800/60 px-8 flex items-center justify-between sticky top-0 z-20">
      {/* Search Input */}
      <div className="relative w-80">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search topics, subtopics, tech stack..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/60 transition-all"
        />
      </div>

      {/* Metric Pills & Action Buttons */}
      <div className="flex items-center gap-3">
        {/* Topic Completed Pill */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" />
          <span>{completedTopics} / {totalTopics} Topics</span>
        </div>

        {/* Hours Completed Pill */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span>{completedHours}h Mastered</span>
        </div>

        {/* Overall Mastery Progress Pill */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>{overallProgress}% Topic Mastery</span>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-800 mx-1" />

        {/* Actions */}
        <button
          onClick={onOpenAddTech}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all shadow-sm"
        >
          <FolderPlus className="w-4 h-4 text-indigo-400" />
          <span>+ Tech</span>
        </button>

        <button
          onClick={onOpenAddTopic}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-all shadow-md shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>+ Topic</span>
        </button>
      </div>
    </header>
  );
}
