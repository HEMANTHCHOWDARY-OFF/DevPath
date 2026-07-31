import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Tag, Calendar as CalendarIcon } from 'lucide-react';

export default function LearningJournal({ entries = [], onAddEntry, onDeleteEntry }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !content) return;
    const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
    onAddEntry({ title, content, tags });
    setTitle('');
    setContent('');
    setTagInput('');
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Banner */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Learning Journal</h2>
            <p className="text-xs text-slate-400">Document key insights, code snippets, and daily reflections</p>
          </div>
        </div>
      </div>

      {/* New Journal Entry Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Plus className="w-4 h-4 text-purple-400" />
          <span>New Journal Log</span>
        </h3>

        <div className="space-y-3">
          <input
            type="text"
            placeholder="Log Title (e.g., Mastered React useEffect Cleanup & Closures)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />

          <textarea
            placeholder="Write your key takeaways, code snippets, architectural notes, or mental models..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={4}
            required
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono resize-y"
          />

          <input
            type="text"
            placeholder="Tags (comma separated, e.g., react, hooks, performance)"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20"
        >
          Save Journal Entry
        </button>
      </form>

      {/* Journal Logs Stream */}
      <div className="space-y-4">
        {entries.length > 0 ? (
          entries.map(entry => (
            <div key={entry._id} className="glass-panel p-6 rounded-2xl space-y-3 relative group">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-100 text-base">{entry.title}</h3>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <CalendarIcon className="w-3 h-3 text-purple-400" />
                    <span>{entry.date}</span>
                  </span>
                  <button
                    onClick={() => onDeleteEntry(entry._id)}
                    className="p-1 rounded hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                {entry.content}
              </p>

              {entry.tags && entry.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                  {entry.tags.map((tag, i) => (
                    <span key={i} className="px-2.5 py-0.5 rounded-full text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20 font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="glass-panel p-12 rounded-2xl text-center text-xs text-slate-500">
            Your journal is empty. Start logging key insights as you study!
          </div>
        )}
      </div>
    </div>
  );
}
