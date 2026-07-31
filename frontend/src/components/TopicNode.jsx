import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Check, 
  Plus, 
  Edit3, 
  Trash2, 
  FileText, 
  ArrowUp, 
  ArrowDown, 
  ExternalLink,
  Clock
} from 'lucide-react';

export default function TopicNode({ 
  node, 
  level = 0, 
  onToggleStatus, 
  onAddSubtopic, 
  onEditTopic, 
  onDeleteTopic, 
  onViewDetails,
  onMoveTopic
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  const hasChildren = node.children && node.children.length > 0;
  const isCompleted = node.status === 'completed';

  const difficultyColors = {
    Easy: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Medium: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    Hard: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Expert: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
  };

  return (
    <div className="space-y-2 select-none">
      {/* Node Row */}
      <div 
        style={{ paddingLeft: `${level * 1.75}rem` }}
        className="group relative"
      >
        <div className={`p-3 rounded-xl transition-all border flex items-center justify-between gap-3 ${
          isCompleted
            ? 'bg-slate-900/40 border-emerald-500/20 text-slate-400'
            : 'bg-slate-800/40 hover:bg-slate-800/80 border-slate-700/50 text-slate-200'
        }`}>
          {/* Left: Expand Chevron + Checkbox + Title */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Expand / Collapse Button */}
            {hasChildren ? (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1 rounded-lg hover:bg-slate-700/60 text-slate-400 hover:text-slate-200 transition-colors"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <div className="w-6" />
            )}

            {/* Custom Checkbox */}
            <button
              onClick={() => onToggleStatus(node._id)}
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                isCompleted
                  ? 'bg-emerald-500 border-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30'
                  : 'border-slate-600 hover:border-indigo-400 bg-slate-900/60 text-transparent'
              }`}
              title={isCompleted ? `Mark as Pending${hasChildren ? ' (unmarks all subtopics)' : ''}` : `Mark as Completed${hasChildren ? ` (cascades to ${node.subtopicCount} subtopics)` : ''}`}
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </button>

            {/* Title & Stats */}
            <div className="min-w-0 flex-1 cursor-pointer" onClick={() => onViewDetails(node)}>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-semibold truncate ${isCompleted ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                  {node.title}
                </span>

                {/* Subtopic Progress Counter pill if node has children */}
                {hasChildren && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-700/50 text-indigo-300 border border-slate-600/50">
                    {node.computedProgress}% ({node.completedSubtopicCount}/{node.subtopicCount})
                  </span>
                )}
              </div>

              {node.description && (
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {node.description}
                </p>
              )}
            </div>
          </div>

          {/* Right: Badges & Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Difficulty Badge */}
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${difficultyColors[node.difficulty] || difficultyColors.Medium}`}>
              {node.difficulty || 'Medium'}
            </span>

            {/* Hours Badge */}
            <div className="flex items-center gap-1 text-[11px] text-slate-400 px-2 py-0.5 bg-slate-900/50 rounded-md border border-slate-700/40">
              <Clock className="w-3 h-3 text-indigo-400" />
              <span>{node.estimatedHours || 1}h</span>
            </div>

            {/* Actions (visible on hover) */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              <button
                onClick={() => onAddSubtopic(node)}
                className="p-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white transition-colors"
                title="Add Subtopic"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onViewDetails(node)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
                title="View / Edit Notes"
              >
                <FileText className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onEditTopic(node)}
                className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors"
                title="Edit Topic"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onDeleteTopic(node._id)}
                className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                title="Delete Topic"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Children Subtopic Nodes */}
      {hasChildren && isExpanded && (
        <div className="space-y-2">
          {node.children.map(child => (
            <TopicNode
              key={child._id}
              node={child}
              level={level + 1}
              onToggleStatus={onToggleStatus}
              onAddSubtopic={onAddSubtopic}
              onEditTopic={onEditTopic}
              onDeleteTopic={onDeleteTopic}
              onViewDetails={onViewDetails}
              onMoveTopic={onMoveTopic}
            />
          ))}
        </div>
      )}
    </div>
  );
}
