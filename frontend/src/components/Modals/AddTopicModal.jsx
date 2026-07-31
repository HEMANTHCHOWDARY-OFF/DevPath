import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Link as LinkIcon } from 'lucide-react';

export default function AddTopicModal({ 
  isOpen, 
  onClose, 
  onSave, 
  technologies = [], 
  topics = [], 
  defaultTechId = null, 
  defaultParentId = null,
  editingTopic = null 
}) {
  const [technologyId, setTechnologyId] = useState('');
  const [parentId, setParentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [estimatedHours, setEstimatedHours] = useState(2);
  const [notes, setNotes] = useState('');
  const [resources, setResources] = useState([]);

  useEffect(() => {
    if (editingTopic) {
      setTechnologyId(editingTopic.technologyId || '');
      setParentId(editingTopic.parentId || '');
      setTitle(editingTopic.title || '');
      setDescription(editingTopic.description || '');
      setDifficulty(editingTopic.difficulty || 'Medium');
      setEstimatedHours(editingTopic.estimatedHours || 2);
      setNotes(editingTopic.notes || '');
      setResources(editingTopic.resources || []);
    } else {
      setTechnologyId(defaultTechId || (technologies[0] ? technologies[0]._id : ''));
      setParentId(defaultParentId || '');
      setTitle('');
      setDescription('');
      setDifficulty('Medium');
      setEstimatedHours(2);
      setNotes('');
      setResources([]);
    }
  }, [editingTopic, defaultTechId, defaultParentId, isOpen, technologies]);

  if (!isOpen) return null;

  const handleAddResource = () => {
    setResources([...resources, { title: '', url: '' }]);
  };

  const handleUpdateResource = (index, field, value) => {
    const copy = [...resources];
    copy[index][field] = value;
    setResources(copy);
  };

  const handleRemoveResource = (index) => {
    setResources(resources.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !technologyId) return;

    onSave({
      _id: editingTopic ? editingTopic._id : undefined,
      technologyId,
      parentId: parentId || null,
      title,
      description,
      difficulty,
      estimatedHours: Number(estimatedHours) || 1,
      notes,
      resources: resources.filter(r => r.title.trim() && r.url.trim())
    });
    onClose();
  };

  // Filter topics for parent selector (belonging to selected technology)
  const availableParents = topics.filter(t => t.technologyId === technologyId && (!editingTopic || t._id !== editingTopic._id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="glass-modal w-full max-w-lg rounded-2xl p-6 space-y-6 shadow-2xl border border-slate-700/60 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-base">
            {editingTopic ? 'Edit Topic / Subtopic' : 'Add Topic / Subtopic'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Tech Selector */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Target Technology *</label>
            <select
              value={technologyId}
              onChange={e => { setTechnologyId(e.target.value); setParentId(''); }}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Choose Technology --</option>
              {technologies.map(t => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Parent Topic Selector */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Parent Topic (Optional for nested subtopics)</label>
            <select
              value={parentId}
              onChange={e => setParentId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              disabled={!technologyId}
            >
              <option value="">None (Top-Level Topic under Technology)</option>
              {availableParents.map(t => (
                <option key={t._id} value={t._id}>↳ {t.title}</option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Topic Title *</label>
            <input
              type="text"
              placeholder="e.g. Memory Management, Dynamic Programming, Async/Await"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Description</label>
            <input
              type="text"
              placeholder="Short overview of what this topic covers..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Difficulty & Estimated Hours */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={e => setDifficulty(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Expert">Expert</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Est. Hours</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={estimatedHours}
                onChange={e => setEstimatedHours(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1">Topic Notes / Code Snippets</label>
            <textarea
              placeholder="Add key concepts, syntax examples, or study notes..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* External Resource Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1">
                <LinkIcon className="w-3.5 h-3.5 text-indigo-400" />
                <span>Resource Links</span>
              </label>
              <button
                type="button"
                onClick={handleAddResource}
                className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1 font-medium"
              >
                <Plus className="w-3 h-3" /> Add Link
              </button>
            </div>

            {resources.map((res, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Link Label (e.g., MDN Docs)"
                  value={res.title}
                  onChange={e => handleUpdateResource(idx, 'title', e.target.value)}
                  className="w-1/3 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={res.url}
                  onChange={e => handleUpdateResource(idx, 'url', e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveResource(idx)}
                  className="p-1.5 text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30"
            >
              {editingTopic ? 'Save Changes' : 'Create Topic'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
