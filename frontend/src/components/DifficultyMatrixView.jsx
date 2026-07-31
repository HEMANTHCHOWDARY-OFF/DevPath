import React, { useState } from 'react';
import {
  Target, Layers, Clock, TrendingUp, CheckCircle2, Zap,
  ChevronDown, ChevronUp, BarChart2, Filter
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Cell, Tooltip, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

const DIFF_CONFIG = {
  Easy:   { color: '#10b981', glow: 'rgba(16,185,129,0.2)',  label: 'text-emerald-400', tag: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300', ring: '#10b981' },
  Medium: { color: '#6366f1', glow: 'rgba(99,102,241,0.2)',  label: 'text-indigo-400',  tag: 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300',   ring: '#6366f1' },
  Hard:   { color: '#f59e0b', glow: 'rgba(245,158,11,0.2)',  label: 'text-amber-400',   tag: 'bg-amber-500/10 border-amber-500/25 text-amber-300',     ring: '#f59e0b' },
  Expert: { color: '#ef4444', glow: 'rgba(239,68,68,0.2)',   label: 'text-rose-400',    tag: 'bg-rose-500/10 border-rose-500/25 text-rose-300',        ring: '#ef4444' },
};

const DEPTH_CONFIG = [
  { color: '#6366f1', label: 'L0', bg: 'rgba(99,102,241,0.12)' },
  { color: '#06b6d4', label: 'L1', bg: 'rgba(6,182,212,0.12)' },
  { color: '#10b981', label: 'L2', bg: 'rgba(16,185,129,0.12)' },
];

function CircularRing({ progress, size = 88, stroke = 9, color, bg = '#1e293b' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)' }} />
    </svg>
  );
}

export default function DifficultyMatrixView({ analytics = {}, topics = [], onToggleStatus }) {
  const {
    difficultyStats = [],
    depthStats = [],
    technologyStats = [],
    efficiencyScore = 0,
    avgHoursPerDifficulty = []
  } = analytics;

  const [expandedDiff, setExpandedDiff] = useState(null);

  // Topics grouped by difficulty for the expanded view
  const topicsByDiff = (diff) => topics
    .filter(t => (t.difficulty || 'Medium') === diff)
    .sort((a, b) => {
      if (a.status === 'pending' && b.status === 'completed') return -1;
      if (a.status === 'completed' && b.status === 'pending') return 1;
      return 0;
    })
    .slice(0, 8);

  // Radar data for difficulty coverage
  const radarData = difficultyStats.filter(d => d.total > 0).map(d => ({
    name: d.difficulty,
    progress: d.progress,
    topics: d.total
  }));

  return (
    <div className="p-6 lg:p-8 max-w-screen-xl mx-auto space-y-6 text-slate-100">

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 p-7 shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #0d1529 0%, #0a0f1e 60%, #080d1c 100%)' }}>
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-amber-400" />
            <span className="text-amber-300 text-xs font-black uppercase tracking-widest">Difficulty & Depth Matrix</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">
            Mastery <span className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #fbbf24, #f97316, #ef4444)' }}>Breakdown</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1.5 max-w-xl">
            Detailed analysis by difficulty tier and nesting depth — understand exactly where you stand.
          </p>

          {/* Quick KPIs */}
          <div className="flex flex-wrap gap-3 mt-4">
            {[
              { label: 'Hard+ Mastery', value: `${efficiencyScore}%`, color: '#ef4444' },
              { label: 'Total Topics', value: topics.length, color: '#6366f1' },
              { label: 'Avg hrs/topic', value: `${topics.length > 0 ? Math.round((analytics.totalEstimatedHours / topics.length) * 10) / 10 : 0}h`, color: '#06b6d4' },
            ].map(k => (
              <div key={k.label} className="px-4 py-2 rounded-xl text-center"
                style={{ background: `${k.color}10`, border: `1px solid ${k.color}25` }}>
                <div className="text-lg font-black" style={{ color: k.color }}>{k.value}</div>
                <div className="text-[10px] text-slate-400 font-semibold">{k.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Difficulty Cards (expandable) ── */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Filter style={{ width: 16, height: 16, color: '#6366f1' }} />
          <h3 className="text-sm font-black text-slate-200 uppercase tracking-wider">Difficulty Tiers</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {difficultyStats.map(stat => {
            const cfg = DIFF_CONFIG[stat.difficulty] || DIFF_CONFIG.Medium;
            const isExp = expandedDiff === stat.difficulty;
            return (
              <div key={stat.difficulty} className="rounded-2xl overflow-hidden transition-all duration-300"
                style={{
                  background: 'rgba(10,15,28,0.7)',
                  border: `1px solid ${isExp ? cfg.color + '50' : 'rgba(51,65,85,0.5)'}`,
                  backdropFilter: 'blur(16px)',
                  boxShadow: isExp ? `0 0 24px ${cfg.glow}` : 'none'
                }}>
                {/* Card top */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-3 py-1 rounded-lg text-[11px] font-black border ${cfg.tag}`}>
                      {stat.difficulty}
                    </span>
                    <div className="relative flex items-center justify-center">
                      <CircularRing progress={stat.progress} size={52} stroke={5} color={cfg.color} />
                      <span className="absolute text-[11px] font-black" style={{ color: cfg.color }}>{stat.progress}%</span>
                    </div>
                  </div>

                  <div className="text-3xl font-black text-white mb-0.5">
                    {stat.completed}
                    <span className="text-base text-slate-500 font-normal"> / {stat.total}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-3">{stat.pending} pending</p>

                  <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(51,65,85,0.4)' }}>
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${stat.progress}%`, background: cfg.color, boxShadow: `0 0 8px ${cfg.glow}` }} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-[11px] text-slate-400">
                      <span className="font-bold text-slate-300">{stat.estHours}h</span> total •{' '}
                      <span className="font-bold text-slate-300">{stat.doneHours}h</span> done
                    </div>
                    <button onClick={() => setExpandedDiff(isExp ? null : stat.difficulty)}
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-all"
                      style={{ color: cfg.color, background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}>
                      Topics
                      {isExp ? <ChevronUp style={{ width: 11, height: 11 }} /> : <ChevronDown style={{ width: 11, height: 11 }} />}
                    </button>
                  </div>
                </div>

                {/* Expanded topic list */}
                {isExp && (
                  <div className="border-t px-5 pb-4 pt-3 space-y-2"
                    style={{ borderColor: `${cfg.color}25`, background: `${cfg.color}05` }}>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2">
                      Topics ({stat.difficulty})
                    </p>
                    {topicsByDiff(stat.difficulty).length > 0 ? topicsByDiff(stat.difficulty).map(t => (
                      <div key={t._id} className="flex items-center gap-2 p-2 rounded-lg"
                        style={{ background: 'rgba(15,23,42,0.6)' }}>
                        <button onClick={() => onToggleStatus && onToggleStatus(t._id)}
                          className="w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all"
                          style={{
                            background: t.status === 'completed' ? `${cfg.color}30` : 'rgba(51,65,85,0.5)',
                            border: `1px solid ${t.status === 'completed' ? cfg.color : 'rgba(51,65,85,0.7)'}`
                          }}>
                          {t.status === 'completed' && <CheckCircle2 style={{ width: 10, height: 10, color: cfg.color }} />}
                        </button>
                        <span className={`text-[11px] font-medium flex-1 truncate ${t.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {t.title}
                        </span>
                        <span className="text-[10px] text-slate-500 shrink-0">{t.estimatedHours || 1}h</span>
                      </div>
                    )) : <p className="text-[11px] text-slate-500 py-2">No topics at this level.</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Row: Radar + Hours Per Difficulty ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Radar chart */}
        {radarData.length >= 3 && (
          <div className="glass-panel p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
                <Zap style={{ width: 16, height: 16, color: '#6366f1' }} />
              </div>
              <div>
                <h3 className="font-black text-white text-sm">Difficulty Coverage Radar</h3>
                <p className="text-[11px] text-slate-400">Completion rate across all difficulty levels</p>
              </div>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                <RadarChart data={radarData} margin={{ top: 5, right: 30, left: 30, bottom: 5 }}>
                  <PolarGrid stroke="rgba(51,65,85,0.5)" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} tickCount={4} />
                  <Radar dataKey="progress" stroke="#f59e0b" strokeWidth={2}
                    fill="rgba(245,158,11,0.2)" fillOpacity={1}
                    dot={{ fill: '#fbbf24', r: 4, strokeWidth: 0 }} />
                  <Tooltip content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0];
                    const cfg = DIFF_CONFIG[d.payload.name] || DIFF_CONFIG.Medium;
                    return (
                      <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                        <p style={{ color: cfg.color, fontWeight: 700 }}>{d.payload.name}</p>
                        <p style={{ color: '#f1f5f9' }}>{d.value}% complete</p>
                        <p style={{ color: '#94a3b8' }}>{d.payload.topics} total topics</p>
                      </div>
                    );
                  }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Avg hours bar */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
              <Clock style={{ width: 16, height: 16, color: '#06b6d4' }} />
            </div>
            <div>
              <h3 className="font-black text-white text-sm">Hours per Difficulty Level</h3>
              <p className="text-[11px] text-slate-400">Total estimated hours by tier</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
              <BarChart data={difficultyStats.filter(d => d.total > 0)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={36}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                <XAxis dataKey="difficulty" stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} unit="h" tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const cfg = DIFF_CONFIG[label] || DIFF_CONFIG.Medium;
                  return (
                    <div style={{ background: 'rgba(10,15,30,0.97)', border: `1px solid ${cfg.color}40`, borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                      <p style={{ color: cfg.color, fontWeight: 700 }}>{label}</p>
                      {payload.map((p, i) => <p key={i} style={{ color: p.fill, fontWeight: 700 }}>{p.name}: {p.value}h</p>)}
                    </div>
                  );
                }} />
                <Bar dataKey="doneHours" name="Completed" stackId="h" radius={[0, 0, 0, 0]}>
                  {difficultyStats.map((d, i) => <Cell key={i} fill={DIFF_CONFIG[d.difficulty]?.color || '#6366f1'} />)}
                </Bar>
                <Bar dataKey="pending" name="Remaining (topics)" stackId="h" fill="rgba(51,65,85,0.35)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Depth Level Section ── */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
            <Layers style={{ width: 16, height: 16, color: '#06b6d4' }} />
          </div>
          <div>
            <h3 className="font-black text-white text-sm">Topic Nesting Depth Analysis</h3>
            <p className="text-[11px] text-slate-400">Completion percentages across Root Topics, Subtopics & Deep Subtopics</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {depthStats.map((d, i) => {
            const cfg = DEPTH_CONFIG[i] || DEPTH_CONFIG[0];
            return (
              <div key={d.label} className="p-5 rounded-2xl relative overflow-hidden"
                style={{ background: cfg.bg, border: `1px solid ${cfg.color}25` }}>
                <div className="absolute top-3 right-3 opacity-20 text-6xl font-black" style={{ color: cfg.color, lineHeight: 1 }}>
                  {cfg.label}
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white"
                      style={{ background: cfg.color }}>
                      {i}
                    </div>
                    <span className="text-xs font-black text-slate-200">{d.label}</span>
                  </div>
                  <div className="text-3xl font-black text-white mb-1">
                    {d.progress}<span className="text-lg font-bold" style={{ color: cfg.color }}>%</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-3">
                    {d.completed} done · {d.pending} remaining · {d.total} total
                  </p>
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(15,23,42,0.5)' }}>
                    <div className="h-full rounded-full transition-all duration-1000"
                      style={{ width: `${d.progress}%`, background: cfg.color, boxShadow: `0 0 8px ${cfg.color}50` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Depth comparison bar chart */}
        {depthStats.length > 0 && (
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
              <BarChart data={depthStats} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barSize={48}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={10} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} domain={[0, 100]} unit="%" tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(6,182,212,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                      <p style={{ color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>{label}</p>
                      <p style={{ color: '#38bdf8', fontWeight: 700 }}>{payload[0]?.value}% complete</p>
                    </div>
                  );
                }} />
                <Bar dataKey="progress" radius={[8, 8, 0, 0]}>
                  {depthStats.map((d, i) => <Cell key={i} fill={DEPTH_CONFIG[i]?.color || '#6366f1'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
