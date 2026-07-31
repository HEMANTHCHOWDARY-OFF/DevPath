import React, { useState } from 'react';
import { Calendar as CalendarIcon, Check, Plus, RotateCcw, Clock } from 'lucide-react';

export default function RevisionScheduler({ topics = [], revisions = [], onAddRevision, onToggleRevision }) {
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [intervalDays, setIntervalDays] = useState(3);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedTopicId) return;
    onAddRevision(selectedTopicId, scheduledDate, Number(intervalDays));
    setSelectedTopicId('');
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Banner */}
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Revision Scheduler</h2>
            <p className="text-xs text-slate-400">Spaced repetition system to retain long-term concepts</p>
          </div>
        </div>
      </div>

      {/* Schedule Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-400" />
          <span>Schedule New Revision</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Select Topic</label>
            <select
              value={selectedTopicId}
              onChange={e => setSelectedTopicId(e.target.value)}
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Choose Topic --</option>
              {topics.map(t => (
                <option key={t._id} value={t._id}>{t.title} ({t.status})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Revision Date</label>
            <input
              type="date"
              value={scheduledDate}
              onChange={e => setScheduledDate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">Repeat Interval (Days)</label>
            <input
              type="number"
              min="1"
              max="90"
              value={intervalDays}
              onChange={e => setIntervalDays(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20"
        >
          Add to Revision Queue
        </button>
      </form>

      {/* Revisions List */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="font-bold text-slate-200 text-base">Scheduled Revisions</h3>

        <div className="space-y-3">
          {revisions.length > 0 ? (
            revisions.map(rev => {
              const topicObj = topics.find(t => t._id === rev.topicId || t._id === rev.topicId?._id);
              return (
                <div key={rev._id} className="p-4 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onToggleRevision(rev._id, !rev.completed)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                        rev.completed
                          ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                          : 'border-slate-600 bg-slate-900'
                      }`}
                    >
                      {rev.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                    <div>
                      <span className={`text-sm font-semibold ${rev.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {topicObj ? topicObj.title : 'Topic'}
                      </span>
                      <p className="text-xs text-slate-400">Scheduled for {rev.scheduledDate} • Every {rev.intervalDays} days</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    rev.completed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {rev.completed ? 'Reviewed' : 'Pending Review'}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              No revisions scheduled yet. Add topics above to remember key concepts.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
