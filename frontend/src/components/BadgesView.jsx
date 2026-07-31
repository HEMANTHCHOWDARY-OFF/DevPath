import React from 'react';
import { Award, Rocket, CheckCircle2, Flame, Layers, GitFork, Clock, Lock } from 'lucide-react';
import { computeBadges } from '../utils/progressCalculations';

export default function BadgesView({ technologies = [], topics = [], sessions = [], streak = 0 }) {
  const badges = computeBadges(technologies, topics, sessions, streak);

  const iconMap = {
    Rocket: Rocket,
    CheckCircle2: CheckCircle2,
    Flame: Flame,
    Layers: Layers,
    GitFork: GitFork,
    Clock: Clock
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Banner */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Achievement Badges</h2>
            <p className="text-xs text-slate-400">Unlock milestones as you build tech stacks and complete topics</p>
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.map(badge => {
          const Icon = iconMap[badge.icon] || Award;
          return (
            <div 
              key={badge.id}
              className={`p-6 rounded-2xl border transition-all relative overflow-hidden ${
                badge.unlocked 
                  ? 'glass-panel border-amber-500/30 shadow-lg shadow-amber-500/5' 
                  : 'bg-slate-900/40 border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  badge.unlocked ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-500'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                {badge.unlocked ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Unlocked
                  </span>
                ) : (
                  <Lock className="w-4 h-4 text-slate-500" />
                )}
              </div>

              <div className="mt-4 space-y-1">
                <h3 className="font-bold text-slate-100 text-base">{badge.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>
              </div>

              {/* Progress bar for locked badges */}
              {!badge.unlocked && (
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
                    <span>Progress</span>
                    <span>{badge.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${badge.progress}%` }} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
