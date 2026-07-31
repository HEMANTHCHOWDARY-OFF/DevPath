import React, { useState } from 'react';
import {
  Flame, CheckCircle2, Clock, Layers, TrendingUp,
  AlertTriangle, Zap, Brain, Filter, ArrowUpRight
} from 'lucide-react';

const DIFF_CONFIG = {
  Easy:   { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.25)', label: 'emerald', rank: 1 },
  Medium: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)',  border: 'rgba(99,102,241,0.25)', label: 'indigo',  rank: 2 },
  Hard:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)', label: 'amber',   rank: 3 },
  Expert: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)',  label: 'rose',    rank: 4 },
};

const PRIORITY_ICONS = {
  1: { icon: '①', color: '#10b981' },
  2: { icon: '②', color: '#6366f1' },
  3: { icon: '③', color: '#f59e0b' },
  4: { icon: '④', color: '#ef4444' },
  5: { icon: '⑤', color: '#f97316' },
  6: { icon: '⑥', color: '#ec4899' },
};

function AnimatedCounter({ value, suffix = '' }) {
  return <span>{value}{suffix}</span>;
}

export default function PriorityTopicView({ analytics = {}, onToggleStatus, onViewDetails }) {
  const {
    priorityPending = [],
    completedTopics = 0,
    totalTopics = 0,
    difficultyStats = [],
    last7 = 0,
    streak = 0,
  } = analytics;

  const [filter, setFilter] = useState('all');
  const [completingId, setCompletingId] = useState(null);

  const difficulties = ['All', 'Expert', 'Hard', 'Medium', 'Easy'];
  const filtered = filter === 'all'
    ? priorityPending
    : priorityPending.filter(t => (t.difficulty || 'Medium') === filter);

  const handleComplete = async (id) => {
    setCompletingId(id);
    await onToggleStatus(id);
    setTimeout(() => setCompletingId(null), 800);
  };

  // Weight score for visual display
  const getWeight = (topic) => {
    const w = { Expert: 4, Hard: 3, Medium: 2, Easy: 1 };
    return (w[topic.difficulty] || 2) * (topic.estimatedHours || 1);
  };
  const maxWeight = priorityPending.length > 0 ? getWeight(priorityPending[0]) : 1;

  // Stats about pending
  const expertCount = priorityPending.filter(t => t.difficulty === 'Expert').length;
  const hardCount = priorityPending.filter(t => t.difficulty === 'Hard').length;
  const totalPendingHours = priorityPending.reduce((s, t) => s + (Number(t.estimatedHours) || 0), 0);

  return (
    <div className="p-6 lg:p-8 max-w-screen-xl mx-auto space-y-6 text-slate-100">

      {/* ── HERO ── */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/15 p-7 shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #120f06 0%, #0a0f1e 50%, #080d1c 100%)' }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 text-xs font-black uppercase tracking-widest">Priority Queue</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            Your <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #fbbf24, #f97316)' }}>
              Focus Zone
            </span>
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 max-w-xl">
            High-impact topics ranked by difficulty weight × estimated effort. Tackle these first.
          </p>
        </div>
      </div>

      {/* ── KPI CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(239,68,68,0.15), transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Expert Topics</div>
          <div className="text-3xl font-black text-rose-400">{expertCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Critical items pending</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.15), transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Hard Topics</div>
          <div className="text-3xl font-black text-amber-400">{hardCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">High-effort items queued</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.15), transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Hours in Queue</div>
          <div className="text-3xl font-black text-cyan-400">{totalPendingHours}h</div>
          <p className="text-[11px] text-slate-500 mt-1">Estimated remaining effort</p>
        </div>
        <div className="glass-panel p-5 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15), transparent 70%)', transform: 'translate(30%,-30%)' }} />
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Completion</div>
          <div className="text-3xl font-black text-emerald-400">
            {totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0}%
          </div>
          <div className="h-1 rounded-full overflow-hidden mt-2" style={{ background: 'rgba(15,23,42,0.8)' }}>
            <div className="h-full rounded-full" style={{
              width: `${totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0}%`,
              background: '#10b981'
            }} />
          </div>
        </div>
      </div>

      {/* ── PRIORITY LIST ── */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <Flame style={{ width: 16, height: 16, color: '#f59e0b' }} />
            </div>
            <div>
              <h3 className="font-black text-white text-sm">Priority Topic Queue</h3>
              <p className="text-[11px] text-slate-400">{priorityPending.length} topics ranked by impact</p>
            </div>
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter style={{ width: 13, height: 13, color: '#475569' }} />
            {difficulties.map(d => {
              const active = filter === d.toLowerCase() || (d === 'All' && filter === 'all');
              const cfg = d !== 'All' ? DIFF_CONFIG[d] : null;
              return (
                <button key={d}
                  onClick={() => setFilter(d === 'All' ? 'all' : d.toLowerCase() === filter ? 'all' : d)}
                  className="px-3 py-1 rounded-lg text-[11px] font-bold transition-all duration-200"
                  style={{
                    background: active ? (cfg ? cfg.bg : 'rgba(99,102,241,0.15)') : 'rgba(15,23,42,0.6)',
                    color: active ? (cfg ? cfg.color : '#818cf8') : '#64748b',
                    border: `1px solid ${active ? (cfg ? cfg.border : 'rgba(99,102,241,0.3)') : 'rgba(51,65,85,0.4)'}`
                  }}>
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 && priorityPending.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-20 h-20 rounded-3xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h3 className="text-lg font-black text-white mb-1">All Clear!</h3>
            <p className="text-sm text-slate-400">Every topic has been completed. Outstanding work! 🎉</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No topics match this filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((topic, idx) => {
              const cfg = DIFF_CONFIG[topic.difficulty || 'Medium'] || DIFF_CONFIG.Medium;
              const weight = getWeight(topic);
              const widthPct = Math.round((weight / maxWeight) * 100);
              const isCompleting = completingId === topic._id;
              const rankIcon = PRIORITY_ICONS[idx + 1];

              return (
                <div key={topic._id}
                  className="group relative rounded-2xl overflow-hidden transition-all duration-300"
                  style={{
                    background: isCompleting ? `${cfg.color}15` : 'rgba(10,15,28,0.7)',
                    border: `1px solid ${isCompleting ? cfg.border : 'rgba(51,65,85,0.4)'}`,
                    backdropFilter: 'blur(16px)',
                    transform: isCompleting ? 'scale(0.99)' : 'scale(1)',
                    opacity: isCompleting ? 0.7 : 1
                  }}
                  onMouseOver={e => { if (!isCompleting) e.currentTarget.style.borderColor = cfg.border; }}
                  onMouseOut={e => { if (!isCompleting) e.currentTarget.style.borderColor = 'rgba(51,65,85,0.4)'; }}>

                  {/* Priority impact bar */}
                  <div className="h-0.5 w-full" style={{ background: `${cfg.color}20` }}>
                    <div className="h-full transition-all duration-1000"
                      style={{ width: `${widthPct}%`, background: cfg.color, boxShadow: `0 0 8px ${cfg.color}40` }} />
                  </div>

                  <div className="p-4 flex items-center gap-4">
                    {/* Rank */}
                    <div className="text-xl font-black shrink-0 w-7 text-center leading-none"
                      style={{ color: rankIcon?.color || cfg.color }}>
                      {idx + 1 <= 6 ? rankIcon?.icon || `${idx + 1}` : `${idx + 1}`}
                    </div>

                    {/* Complete button */}
                    <button
                      onClick={() => handleComplete(topic._id)}
                      disabled={isCompleting}
                      className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200"
                      style={{
                        background: 'rgba(15,23,42,0.8)',
                        border: '1.5px solid rgba(51,65,85,0.7)'
                      }}
                      onMouseOver={e => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.background = 'rgba(16,185,129,0.2)'; }}
                      onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(51,65,85,0.7)'; e.currentTarget.style.background = 'rgba(15,23,42,0.8)'; }}
                      title="Mark as completed">
                      <CheckCircle2 style={{ width: 13, height: 13, color: isCompleting ? '#10b981' : '#334155' }} />
                    </button>

                    {/* Topic info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-bold text-white truncate">{topic.title}</span>
                      </div>
                      {topic.description && (
                        <p className="text-[11px] text-slate-400 truncate">{topic.description}</p>
                      )}
                    </div>

                    {/* Right-side badges */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Hours */}
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg"
                        style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)' }}>
                        <Clock style={{ width: 11, height: 11, color: '#06b6d4' }} />
                        <span className="text-[11px] font-bold text-cyan-300">{topic.estimatedHours || 1}h</span>
                      </div>

                      {/* Difficulty */}
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-black"
                        style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                        {topic.difficulty || 'Medium'}
                      </span>

                      {/* View details */}
                      {onViewDetails && (
                        <button
                          onClick={() => onViewDetails(topic)}
                          className="p-1.5 rounded-lg transition-all duration-200"
                          style={{ color: '#475569' }}
                          onMouseOver={e => { e.currentTarget.style.color = '#818cf8'; e.currentTarget.style.background = 'rgba(99,102,241,0.1)'; }}
                          onMouseOut={e => { e.currentTarget.style.color = '#475569'; e.currentTarget.style.background = 'transparent'; }}
                          title="View details">
                          <ArrowUpRight style={{ width: 13, height: 13 }} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Difficulty Summary ── */}
      {difficultyStats.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
              <Brain style={{ width: 16, height: 16, color: '#6366f1' }} />
            </div>
            <div>
              <h3 className="font-black text-white text-sm">Difficulty Completion Summary</h3>
              <p className="text-[11px] text-slate-400">How you're doing across each tier</p>
            </div>
          </div>

          <div className="space-y-3">
            {difficultyStats.filter(d => d.total > 0).map(stat => {
              const cfg = DIFF_CONFIG[stat.difficulty] || DIFF_CONFIG.Medium;
              return (
                <div key={stat.difficulty} className="flex items-center gap-4">
                  <span className="text-xs font-black w-16 text-right" style={{ color: cfg.color }}>
                    {stat.difficulty}
                  </span>
                  <div className="flex-1 h-5 rounded-lg overflow-hidden relative"
                    style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(51,65,85,0.4)' }}>
                    {/* completed portion */}
                    <div className="h-full transition-all duration-1000 flex items-center"
                      style={{ width: `${stat.progress}%`, background: cfg.color, opacity: 0.85 }}>
                      {stat.progress > 15 && (
                        <span className="ml-2 text-[10px] font-black text-white">{stat.completed} done</span>
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] font-black w-10 text-right" style={{ color: cfg.color }}>
                    {stat.progress}%
                  </span>
                  <span className="text-[11px] text-slate-400 w-12 text-right">
                    {stat.total} <span className="text-slate-600">total</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
