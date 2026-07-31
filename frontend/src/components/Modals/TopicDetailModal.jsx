import React, { useState } from 'react';
import { X, Check, Clock, ExternalLink, Edit3, BookOpen, Layers } from 'lucide-react';

export default function TopicDetailModal({ topic, isOpen, onClose, onToggleStatus, onEditTopic }) {
  if (!isOpen || !topic) return null;

  const isCompleted = topic.status === 'completed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="glass-modal w-full max-w-xl rounded-2xl p-6 space-y-6 shadow-2xl border border-slate-700/60 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isCompleted ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
              }`}>
                {isCompleted ? 'Completed' : 'Pending'}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-medium">
                {topic.difficulty || 'Medium'}
              </span>
            </div>
            <h3 className="font-extrabold text-slate-100 text-xl tracking-tight">
              {topic.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { onClose(); onEditTopic(topic); }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Edit Topic"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status & Completion Action */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onToggleStatus(topic._id)}
              className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${
                isCompleted ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-600 bg-slate-900'
              }`}
            >
              {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
            </button>
            <div>
              <span className="text-xs font-semibold text-slate-200">
                {isCompleted ? 'Completed Topic' : 'Mark as Complete'}
              </span>
              <p className="text-[11px] text-slate-400">
                {isCompleted && topic.completionDate 
                  ? `Completed on ${new Date(topic.completionDate).toLocaleDateString()}`
                  : `Estimated time: ${topic.estimatedHours || 1} hours`}
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        {topic.description && (
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</h4>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-slate-800">
              {topic.description}
            </p>
          </div>
        )}

        {/* Detailed Notes */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Notes & Code Snippets</span>
          </h4>
          {topic.notes ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-indigo-200 whitespace-pre-wrap leading-relaxed">
              {topic.notes}
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No notes added yet for this topic.
            </div>
          )}
        </div>

        {/* External Resources */}
        {topic.resources && topic.resources.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resources</h4>
            <div className="space-y-2">
              {topic.resources.map((res, i) => (
                <a
                  key={i}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-between text-xs text-indigo-300 transition-colors group"
                >
                  <span className="font-medium">{res.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
