import React, { useState } from 'react';
import { 
  FolderPlus, 
  Plus, 
  ChevronDown, 
  ChevronRight, 
  Trash2, 
  Edit, 
  Filter, 
  SortAsc, 
  FolderTree, 
  Layers, 
  CheckCircle2,
  ListFilter
} from 'lucide-react';
import TopicNode from './TopicNode';
import { buildTopicTree } from '../utils/progressCalculations';

export default function TechnologyTree({ 
  technologies = [], 
  topics = [], 
  onToggleStatus, 
  onOpenAddTech, 
  onEditTech, 
  onDeleteTech, 
  onOpenAddTopic, 
  onEditTopic, 
  onDeleteTopic, 
  onViewTopicDetails,
  searchQuery = ''
}) {
  const [expandedTechs, setExpandedTechs] = useState({});
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('ORDER');

  const toggleTechExpand = (techId) => {
    setExpandedTechs(prev => ({
      ...prev,
      [techId]: prev[techId] === undefined ? false : !prev[techId]
    }));
  };

  const expandAllTechs = () => {
    const next = {};
    technologies.forEach(t => { next[t._id] = true; });
    setExpandedTechs(next);
  };

  const collapseAllTechs = () => {
    const next = {};
    technologies.forEach(t => { next[t._id] = false; });
    setExpandedTechs(next);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      {/* Controls Bar: Filter, Sort & Action Buttons */}
      <div className="glass-panel p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-indigo-400" />
            <span>Technologies & Topic Hierarchy</span>
          </h2>
          <p className="text-xs text-slate-400">
            Build your custom tech stacks and unlimited subtopic trees
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <ListFilter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterDifficulty}
              onChange={e => setFilterDifficulty(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300">
            <SortAsc className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none"
            >
              <option value="ORDER">Default Order</option>
              <option value="TITLE">Title (A-Z)</option>
              <option value="HOURS">Estimated Hours</option>
            </select>
          </div>

          {/* Expand/Collapse All */}
          <div className="flex items-center gap-1">
            <button
              onClick={expandAllTechs}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700"
            >
              Expand All
            </button>
            <button
              onClick={collapseAllTechs}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700"
            >
              Collapse All
            </button>
          </div>

          {/* Add Tech Button */}
          <button
            onClick={onOpenAddTech}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 active:scale-95 transition-all"
          >
            <FolderPlus className="w-4 h-4" />
            <span>+ New Technology</span>
          </button>
        </div>
      </div>

      {/* Technologies List */}
      {technologies.length > 0 ? (
        <div className="space-y-6">
          {technologies.map(tech => {
            const isExpanded = expandedTechs[tech._id] !== false;

            // Topics under this technology
            let techTopics = topics.filter(t => t.technologyId === tech._id);

            // Apply filters
            if (searchQuery.trim()) {
              const q = searchQuery.toLowerCase();
              techTopics = techTopics.filter(t => 
                t.title.toLowerCase().includes(q) || 
                (t.description && t.description.toLowerCase().includes(q)) ||
                (t.notes && t.notes.toLowerCase().includes(q))
              );
            }

            if (filterStatus !== 'ALL') {
              techTopics = techTopics.filter(t => t.status === filterStatus);
            }

            if (filterDifficulty !== 'ALL') {
              techTopics = techTopics.filter(t => t.difficulty === filterDifficulty);
            }

            // Apply sorting
            if (sortBy === 'TITLE') {
              techTopics = [...techTopics].sort((a, b) => a.title.localeCompare(b.title));
            } else if (sortBy === 'HOURS') {
              techTopics = [...techTopics].sort((a, b) => (b.estimatedHours || 0) - (a.estimatedHours || 0));
            }

            // Calculate Technology Progress Formula: Completed Topics in Tech / Total Topics in Tech * 100
            const allTechTopicsOriginal = topics.filter(t => t.technologyId === tech._id);
            const totalCount = allTechTopicsOriginal.length;
            const completedCount = allTechTopicsOriginal.filter(t => t.status === 'completed').length;
            const techProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            // Build hierarchical tree for top-level nodes
            const topicTree = buildTopicTree(techTopics, null);

            return (
              <div 
                key={tech._id}
                className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden shadow-lg transition-all"
              >
                {/* Tech Header Banner */}
                <div className="p-5 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <button
                      onClick={() => toggleTechExpand(tech._id)}
                      className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    >
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>

                    {/* Tech Color Badge */}
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                      style={{ backgroundColor: tech.color || '#6366f1' }}
                    >
                      <Layers className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-bold text-slate-100 text-lg tracking-tight truncate">
                          {tech.name}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {techProgress}% Progress ({completedCount}/{totalCount})
                        </span>
                      </div>

                      {tech.description && (
                        <p className="text-xs text-slate-400 truncate mt-0.5">
                          {tech.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions & Add Top-Level Topic */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenAddTopic(tech._id, null)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white text-xs font-medium border border-indigo-500/30 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Topic</span>
                    </button>

                    <button
                      onClick={() => onEditTech(tech)}
                      className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                      title="Edit Technology"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDeleteTech(tech._id)}
                      className="p-2 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Delete Technology"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Technology Progress Bar */}
                <div className="h-1.5 bg-slate-900 w-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-700 ease-out"
                    style={{ width: `${techProgress}%` }}
                  />
                </div>

                {/* Nested Topics Body */}
                {isExpanded && (
                  <div className="p-5 space-y-3">
                    {topicTree.length > 0 ? (
                      topicTree.map(node => (
                        <TopicNode
                          key={node._id}
                          node={node}
                          level={0}
                          onToggleStatus={onToggleStatus}
                          onAddSubtopic={(parentNode) => onOpenAddTopic(tech._id, parentNode._id)}
                          onEditTopic={onEditTopic}
                          onDeleteTopic={onDeleteTopic}
                          onViewDetails={onViewTopicDetails}
                        />
                      ))
                    ) : (
                      <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-3">
                        <p className="text-xs text-slate-400">
                          No topics found in <span className="font-semibold text-slate-200">{tech.name}</span>.
                        </p>
                        <button
                          onClick={() => onOpenAddTopic(tech._id, null)}
                          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium inline-flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create First Topic</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-4 max-w-xl mx-auto border border-dashed border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
            <FolderTree className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No Technologies Created Yet</h3>
            <p className="text-xs text-slate-400 mt-1">
              Start your custom roadmap! Create a technology like <span className="text-indigo-400">DSA, React, Python</span> or <span className="text-cyan-400">System Design</span>.
            </p>
          </div>
          <button
            onClick={onOpenAddTech}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-2 shadow-lg shadow-indigo-600/30"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Create Your First Technology</span>
          </button>
        </div>
      )}
    </div>
  );
}
