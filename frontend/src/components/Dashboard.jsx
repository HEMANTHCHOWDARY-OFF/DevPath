import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
  TrendingDown,
  Sparkles,
  ArrowRight,
  BookCheck,
  Zap,
  Target,
  Flame,
  Award,
  BarChart2,
  AlertCircle,
  Brain,
  ChevronRight,
  Activity,
  Timer,
  RefreshCw,
  BookOpen,
  ShieldCheck,
  Grid,
  ListFilter
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList,
  AreaChart, Area, LineChart, Line, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

// ─── Animated Counter ──────────────────────────────────────────────────────────
function AnimatedCounter({ value, suffix = '', duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    const start = Date.now();
    const from = 0;
    const to = Number(value) || 0;
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(from + (to - from) * ease));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);
  return <span>{display}{suffix}</span>;
}

// ─── Circular Ring ─────────────────────────────────────────────────────────────
function CircularRing({ progress, size = 100, stroke = 9, color = '#6366f1', bg = '#1e293b' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)' }}
      />
    </svg>
  );
}

// ─── Section Header ─────────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, title, sub, badge, color = 'indigo' }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl bg-${color}-500/15 border border-${color}-500/25 flex items-center justify-center`}>
          <Icon className={`w-4.5 h-4.5 text-${color}-400`} style={{ width: 18, height: 18 }} />
        </div>
        <div>
          <h3 className="font-black text-white text-base leading-tight">{title}</h3>
          {sub && <p className="text-[11px] text-slate-400 font-medium">{sub}</p>}
        </div>
      </div>
      {badge && (
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
          {badge}
        </span>
      )}
    </div>
  );
}

const DIFF_CONFIG = {
  Easy:   { color: '#10b981', bg: 'rgba(16,185,129,0.1)',   border: 'rgba(16,185,129,0.25)',  textCls: 'text-emerald-400' },
  Medium: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)',   border: 'rgba(99,102,241,0.25)',  textCls: 'text-indigo-400'  },
  Hard:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   border: 'rgba(245,158,11,0.25)',  textCls: 'text-amber-400'   },
  Expert: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',    border: 'rgba(239,68,68,0.25)',   textCls: 'text-rose-400'    }
};

export default function Dashboard({ analytics, onNavigateToTree, onToggleStatus }) {
  const {
    overallProgress = 0,
    totalTechnologies = 0,
    totalTopics = 0,
    completedTopics = 0,
    pendingTopics = 0,
    difficultyStats = [],
    technologyStats = [],
    depthStats = [],
    timelineData = [],
    recentlyCompleted = [],
    priorityPending = [],
    last7 = 0,
    velocityChange = 0,
    streak = 0,
    efficiencyScore = 0,
    radarData = [],
    difficultyPieData = [],
    weekdayData = [],
    // Revision Analytics
    totalRevisions = 0,
    completedRevisions = 0,
    pendingRevisions = 0,
    revisionRetentionRate = 0,
    overdueRevisions = 0
  } = analytics;

  const [viewMode, setViewMode] = useState('full'); // 'full' or 'tabbed'
  const [activeTab, setActiveTab] = useState('overview');

  const totalForDist = difficultyPieData.reduce((s, d) => s + d.value, 0);

  const tabs = [
    { id: 'overview',    label: 'Overview & Stacks', icon: Activity },
    { id: 'velocity',    label: 'Velocity & Trends', icon: Zap },
    { id: 'difficulty',  label: 'Difficulty & Depth', icon: Target },
    { id: 'weekday',     label: 'Weekly Patterns',   icon: BarChart2 },
    { id: 'revisions',   label: 'Spaced Retention',  icon: RefreshCw }
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-screen-xl mx-auto text-slate-100">

      {/* ── HERO BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 p-8 shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #0d1529 0%, #0a0f1e 40%, #080d1c 100%)' }}>
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)' }} />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)' }} />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-indigo-300 text-xs font-black uppercase tracking-widest">Master Intelligence Engine</span>
            </div>
            <h2 className="text-4xl font-black text-white tracking-tight leading-none">
              Developer <span className="text-transparent bg-clip-text"
                style={{ backgroundImage: 'linear-gradient(90deg, #818cf8, #38bdf8, #34d399)' }}>
                Analytics Command Center
              </span>
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-xl">
              All-in-one real-time analysis: Topic mastery, stack completion, velocity trends, difficulty matrix, focus hours, and retention health.
            </p>
          </div>

          {/* Hero stats row */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex flex-col items-center gap-1">
              <div className="relative flex items-center justify-center">
                <CircularRing progress={overallProgress} size={90} stroke={8} color="#6366f1" />
                <div className="absolute text-center">
                  <div className="text-lg font-black text-white leading-none">{overallProgress}%</div>
                  <div className="text-[9px] text-slate-400 font-bold">mastery</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="px-4 py-2.5 rounded-2xl text-center"
                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div className="text-xl font-black text-emerald-400"><AnimatedCounter value={completedTopics} /></div>
                <div className="text-[10px] text-slate-400 font-semibold">Completed</div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl text-center"
                style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <div className="text-xl font-black text-indigo-400"><AnimatedCounter value={pendingTopics} /></div>
                <div className="text-[10px] text-slate-400 font-semibold">Pending</div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl text-center"
                style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
                <div className="text-xl font-black text-amber-400"><AnimatedCounter value={streak} /></div>
                <div className="text-[10px] text-slate-400 font-semibold">Day Streak</div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl text-center"
                style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)' }}>
                <div className="text-xl font-black text-cyan-400"><AnimatedCounter value={totalTechnologies} /></div>
                <div className="text-[10px] text-slate-400 font-semibold">Stacks</div>
              </div>
            </div>
          </div>
        </div>

        {/* Banner buttons */}
        <div className="mt-5 relative z-10 flex items-center justify-between gap-4 flex-wrap">
          <button
            onClick={onNavigateToTree}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', boxShadow: '0 4px 20px rgba(99,102,241,0.35)' }}
          >
            <span>Manage Topic Trees</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* View mode toggle */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setViewMode('full')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'full' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Full Executive Dashboard</span>
            </button>
            <button
              onClick={() => setViewMode('tabbed')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'tabbed' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>Category Tabs</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── TOP KPI METRICS GRID (6 Key Indicators) ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Mastery Rate</div>
          <div className="text-2xl font-black text-white"><AnimatedCounter value={overallProgress} suffix="%" /></div>
          <div className="h-1 bg-slate-900 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${overallProgress}%` }} />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{completedTopics}/{totalTopics} topics</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Learning Streak</div>
          <div className="text-2xl font-black text-amber-400"><AnimatedCounter value={streak} suffix="d" /></div>
          <div className="flex gap-1 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full ${i < streak ? 'bg-amber-500' : 'bg-slate-800'}`} />
            ))}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Active streak</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Completed Topics</div>
          <div className="text-2xl font-black text-cyan-400"><AnimatedCounter value={completedTopics} /></div>
          <div className="h-1 bg-slate-900 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400" style={{ width: `${overallProgress}%` }} />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">{pendingTopics} remaining</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Hard+ Conquest</div>
          <div className="text-2xl font-black text-emerald-400"><AnimatedCounter value={efficiencyScore} suffix="%" /></div>
          <div className="h-1 bg-slate-900 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${efficiencyScore}%` }} />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Complex topics done</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Tech Stacks</div>
          <div className="text-2xl font-black text-indigo-400"><AnimatedCounter value={totalTechnologies} /></div>
          <p className="text-[10px] text-slate-500 mt-2">{technologyStats.filter(t => t.progress === 100).length} fully mastered</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Retention Score</div>
          <div className="text-2xl font-black text-purple-400"><AnimatedCounter value={revisionRetentionRate} suffix="%" /></div>
          <p className="text-[10px] text-slate-500 mt-2">{completedRevisions}/{totalRevisions} reviews ({overdueRevisions} due)</p>
        </div>
      </div>

      {/* ── TAB SELECTOR (WHEN IN TABBED MODE) ── */}
      {viewMode === 'tabbed' && (
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-900/80 border border-slate-800 w-fit flex-wrap">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
                }`}>
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 1: TECHNOLOGY COMPLETION & DISTRIBUTION */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {(viewMode === 'full' || activeTab === 'overview') && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Tech Completion Bar Chart */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
              <SectionHeader icon={Layers} title="Technology Completion (%)" sub="Progress percentage per technology stack" badge={`${totalTechnologies} stacks`} />
              <div className="h-64">
                {technologyStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                    <BarChart data={technologyStats} margin={{ top: 20, right: 10, left: -15, bottom: 0 }} barSize={28}>
                      <defs>
                        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#818cf8" />
                          <stop offset="100%" stopColor="#4f46e5" />
                        </linearGradient>
                        <linearGradient id="barGradDone" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34d399" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                      <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} fontWeight={700} tick={{ fill: '#94a3b8' }} />
                      <YAxis stroke="#475569" fontSize={11} tickLine={false} domain={[0, 100]} unit="%" fontWeight={700} tick={{ fill: '#94a3b8' }} />
                      <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload;
                        return (
                          <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                            <p style={{ color: row.color, fontWeight: 700 }}>{row.name}</p>
                            <p style={{ color: '#f1f5f9' }}>{row.progress}% Completed ({row.completed}/{row.total} topics)</p>
                            <p style={{ color: '#94a3b8' }}>{row.pending} topics pending</p>
                          </div>
                        );
                      }} />
                      <Bar dataKey="progress" fill="url(#barGrad)" radius={[6, 6, 0, 0]}>
                        <LabelList dataKey="progress" position="top" formatter={v => `${v}%`} style={{ fill: '#a5b4fc', fontSize: 11, fontWeight: 700 }} />
                        {technologyStats.map((entry, i) => (
                          <Cell key={i} fill={entry.progress === 100 ? 'url(#barGradDone)' : 'url(#barGrad)'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-500">
                    No technologies added yet. Seed demo data or add a technology.
                  </div>
                )}
              </div>
            </div>

            {/* Difficulty Distribution Donut */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <SectionHeader icon={Target} title="Topic Share Distribution" sub="Completed vs pending share" />
              <div className="h-48 w-full flex items-center justify-center relative">
                {difficultyPieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                    <PieChart>
                      <Pie data={difficultyPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={4} dataKey="value">
                        {difficultyPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                            <p style={{ color: d.color, fontWeight: 700 }}>{d.name} Difficulty</p>
                            <p style={{ color: '#f1f5f9' }}>{d.value} topics ({d.completed} completed)</p>
                          </div>
                        );
                      }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-xs text-slate-500">No topics created yet</div>
                )}
                {totalForDist > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-center">
                    <div>
                      <div className="text-xl font-black text-white">{totalForDist}</div>
                      <div className="text-[10px] text-slate-400 font-bold">topics</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Legend grid */}
              <div className="grid grid-cols-2 gap-2 mt-2">
                {difficultyPieData.map(d => (
                  <div key={d.name} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg" style={{ background: `${d.color}15`, border: `1px solid ${d.color}30` }}>
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-[11px] font-bold" style={{ color: d.color }}>{d.name}</span>
                    <span className="text-[11px] text-slate-400 ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 2: LEARNING VELOCITY & CUMULATIVE GROWTH */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {(viewMode === 'full' || activeTab === 'velocity') && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Daily Velocity Area Chart */}
            <div className="glass-panel p-6 rounded-2xl">
              <SectionHeader icon={Zap} title="Completion Velocity (14 Days)" sub="Daily topic completions speed" badge={`${last7} this week`} color="amber" />
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                    <XAxis dataKey="date" stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <Tooltip cursor={{ stroke: 'rgba(99,102,241,0.4)', strokeWidth: 1 }} content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                          <p style={{ color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>{payload[0]?.payload?.label || label}</p>
                          <p style={{ color: '#818cf8', fontWeight: 700 }}>{payload[0]?.value} topics completed</p>
                        </div>
                      );
                    }} />
                    <Area type="monotone" dataKey="completedCount" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#areaGrad)" dot={{ fill: '#6366f1', r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cumulative Growth Line Chart */}
            <div className="glass-panel p-6 rounded-2xl">
              <SectionHeader icon={TrendingUp} title="Cumulative Growth Curve" sub="Total knowledge acquisition trajectory" badge="Growth" color="cyan" />
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                  <LineChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                    <XAxis dataKey="date" stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <Tooltip cursor={{ stroke: 'rgba(6,182,212,0.4)', strokeWidth: 1 }} content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(6,182,212,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                          <p style={{ color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>{payload[0]?.payload?.label || label}</p>
                          <p style={{ color: '#38bdf8', fontWeight: 700 }}>{payload[0]?.value} cumulative topics</p>
                        </div>
                      );
                    }} />
                    <Line type="monotone" dataKey="cumulativeCount" stroke="url(#lineGrad)" strokeWidth={3} dot={{ fill: '#06b6d4', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 3: DIFFICULTY MATRIX & NESTING DEPTH */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {(viewMode === 'full' || activeTab === 'difficulty') && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Total vs Completed Comparison Bar Chart */}
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
              <SectionHeader icon={BarChart2} title="Difficulty Tier Comparison" sub="Total vs Completed topics per difficulty level" />
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                  <BarChart data={difficultyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                    <XAxis dataKey="difficulty" stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <YAxis stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                    <Tooltip cursor={{ fill: 'transparent' }} content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      return (
                        <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                          <p style={{ color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>{label}</p>
                          {payload.map((p, i) => <p key={i} style={{ color: p.fill, fontWeight: 700 }}>{p.name}: {p.value}</p>)}
                        </div>
                      );
                    }} />
                    <Bar dataKey="total" name="Total" radius={[4, 4, 0, 0]} fill="rgba(99,102,241,0.3)" />
                    <Bar dataKey="completed" name="Completed" radius={[4, 4, 0, 0]}>
                      {difficultyStats.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Depth Level Breakdown */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
              <SectionHeader icon={BarChart2} title="Nesting Depth Breakdown" sub="Root vs Subtopic completion" />
              <div className="space-y-4 my-auto">
                {depthStats.map((d, i) => {
                  const colors = ['#6366f1', '#06b6d4', '#10b981'];
                  return (
                    <div key={d.label}>
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-slate-200">{d.label}</span>
                        <span style={{ color: colors[i] }}>{d.progress}% ({d.completed}/{d.total})</span>
                      </div>
                      <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${d.progress}%`, background: colors[i] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 4: WEEKDAY PATTERN & SPACED REPETITION */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {(viewMode === 'full' || activeTab === 'weekday' || activeTab === 'revisions') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Weekday Topic Completion Bar Chart */}
          <div className="glass-panel p-6 rounded-2xl">
            <SectionHeader icon={BarChart2} title="Topics Completed by Day of Week" sub="Which days you learn the most" badge={`${completedTopics} total`} color="cyan" />
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%" style={{ background: 'transparent' }}>
                <BarChart data={weekdayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={32}>
                  <defs>
                    <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.7} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.4)" vertical={false} />
                  <XAxis dataKey="name" stroke="#475569" fontSize={11} tickLine={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} tick={{ fill: '#94a3b8', fontWeight: 700 }} />
                  <Tooltip cursor={{ fill: 'rgba(99,102,241,0.08)' }} content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div style={{ background: 'rgba(10,15,30,0.97)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 12, padding: '8px 12px', fontSize: 12 }}>
                        <p style={{ color: '#94a3b8', fontWeight: 700, marginBottom: 4 }}>{label}</p>
                        <p style={{ color: '#818cf8', fontWeight: 700 }}>{payload[0]?.value} topics completed</p>
                      </div>
                    );
                  }} />
                  <Bar dataKey="count" fill="url(#weekGrad)" radius={[6, 6, 0, 0]}>
                    <LabelList dataKey="count" position="top" style={{ fill: '#a5b4fc', fontSize: 11, fontWeight: 700 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Spaced Repetition Retention Health */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
            <SectionHeader icon={ShieldCheck} title="Spaced Retention Health" sub="Memory retention performance" badge={`${revisionRetentionRate}% rate`} color="emerald" />
            <div className="space-y-4 my-auto">
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-slate-200">Retention Score</span>
                  <span className="text-emerald-400">{revisionRetentionRate}% ({completedRevisions}/{totalRevisions} reviews)</span>
                </div>
                <div className="h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-1000" style={{ width: `${revisionRetentionRate}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-center">
                  <div className="text-2xl font-black text-indigo-400">{pendingRevisions}</div>
                  <div className="text-[11px] text-slate-400 font-semibold">Pending Reviews</div>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center">
                  <div className="text-2xl font-black text-rose-400">{overdueRevisions}</div>
                  <div className="text-[11px] text-slate-400 font-semibold">Overdue Checks</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 5: RECENTLY COMPLETED WINS & PRIORITY QUEUE */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {(viewMode === 'full' || activeTab === 'overview') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Recently Completed */}
          <div className="glass-panel p-6 rounded-2xl">
            <SectionHeader icon={BookCheck} title="Recently Completed Topics" sub="Your latest accomplishment wins" badge={`${recentlyCompleted.length} topics`} color="emerald" />
            <div className="space-y-2">
              {recentlyCompleted.length > 0 ? recentlyCompleted.map(topic => {
                const cfg = DIFF_CONFIG[topic.difficulty] || DIFF_CONFIG.Medium;
                return (
                  <div key={topic._id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-white truncate block">{topic.title}</span>
                      <span className="text-[10px] font-bold" style={{ color: cfg.color }}>{topic.difficulty || 'Medium'}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">
                      {topic.completionDate ? new Date(topic.completionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Done'}
                    </span>
                  </div>
                );
              }) : (
                <div className="py-8 text-center text-xs text-slate-500">No topics completed yet.</div>
              )}
            </div>
          </div>

          {/* Priority Pending */}
          <div className="glass-panel p-6 rounded-2xl">
            <SectionHeader icon={AlertCircle} title="Priority Queue" sub="Highest impact topics up next" badge={`${priorityPending.length} pending`} color="amber" />
            <div className="space-y-2">
              {priorityPending.length > 0 ? priorityPending.map(topic => {
                const cfg = DIFF_CONFIG[topic.difficulty] || DIFF_CONFIG.Medium;
                return (
                  <div key={topic._id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                    <button onClick={() => onToggleStatus(topic._id)} className="w-4 h-4 rounded border border-slate-700 hover:border-emerald-400 bg-slate-950 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-white truncate block">{topic.title}</span>
                      <span className="text-[10px] font-bold" style={{ color: cfg.color }}>{topic.difficulty || 'Medium'}</span>
                    </div>
                    <button onClick={onNavigateToTree} className="text-[10px] font-bold text-indigo-400 hover:underline">Go to tree</button>
                  </div>
                );
              }) : (
                <div className="py-8 text-center text-xs text-slate-500">All topics completed! Great job!</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
