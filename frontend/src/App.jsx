import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TechnologyTree from './components/TechnologyTree';
import DifficultyMatrixView from './components/DifficultyMatrixView';
import RevisionScheduler from './components/RevisionScheduler';

import AddTechModal from './components/Modals/AddTechModal';
import AddTopicModal from './components/Modals/AddTopicModal';
import TopicDetailModal from './components/Modals/TopicDetailModal';

import { 
  fetchTechnologies, 
  saveTechnology, 
  removeTechnology,
  fetchTopics, 
  saveTopic, 
  toggleTopicStatus, 
  removeTopic,
  fetchRevisions,
  saveRevision,
  toggleRevisionStatus
} from './services/storage';

import { calculateTopicAnalytics } from './utils/progressCalculations';
import { triggerConfetti } from './utils/confetti';
import { seedSampleData } from './utils/sampleData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Core Data State
  const [technologies, setTechnologies] = useState([]);
  const [topics, setTopics] = useState([]);
  const [revisions, setRevisions] = useState([]);

  // Modals state
  const [isAddTechOpen, setIsAddTechOpen] = useState(false);
  const [editingTech, setEditingTech] = useState(null);

  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [defaultTechForTopic, setDefaultTechForTopic] = useState(null);
  const [defaultParentForTopic, setDefaultParentForTopic] = useState(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedTopicDetail, setSelectedTopicDetail] = useState(null);

  // Load all data
  const loadData = async () => {
    try {
      const [techs, tops, revs] = await Promise.all([
        fetchTechnologies(),
        fetchTopics(),
        fetchRevisions()
      ]);
      setTechnologies(techs || []);
      setTopics(tops || []);
      setRevisions(revs || []);
    } catch (e) {
      console.error('Error loading data:', e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute live Topic Analytics
  const analytics = calculateTopicAnalytics(technologies, topics, [], [], revisions);

  // Handlers for Technology
  const handleSaveTech = async (techData) => {
    await saveTechnology(techData);
    await loadData();
  };

  const handleDeleteTech = async (techId) => {
    if (window.confirm('Delete this technology and all its nested topics?')) {
      await removeTechnology(techId);
      await loadData();
    }
  };

  // Handlers for Topics
  const handleSaveTopic = async (topicData) => {
    await saveTopic(topicData);
    await loadData();
  };

  const handleToggleTopicStatus = async (topicId) => {
    const updated = await toggleTopicStatus(topicId);
    if (updated && updated.status === 'completed') {
      triggerConfetti();
    }
    await loadData();
  };

  const handleDeleteTopic = async (topicId) => {
    if (window.confirm('Delete this topic and all its subtopics?')) {
      await removeTopic(topicId);
      await loadData();
    }
  };

  // Handlers for Revisions
  const handleAddRevision = async (topicId, scheduledDate, intervalDays) => {
    await saveRevision(topicId, scheduledDate, intervalDays);
    await loadData();
  };

  const handleToggleRevision = async (id, completed) => {
    await toggleRevisionStatus(id, completed);
    await loadData();
  };



  // Seed sample demo data
  const handleSeed = async () => {
    if (window.confirm('Seed demo technologies and nested topic trees?')) {
      await seedSampleData();
      await loadData();
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] flex text-slate-100 font-sans">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSeedSampleData={handleSeed}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <Header
          overallProgress={analytics.overallProgress}
          totalTopics={analytics.totalTopics}
          completedTopics={analytics.completedTopics}
          completedHours={analytics.completedHours}
          onOpenAddTech={() => { setEditingTech(null); setIsAddTechOpen(true); }}
          onOpenAddTopic={() => {
            setEditingTopic(null);
            setDefaultTechForTopic(technologies[0] ? technologies[0]._id : null);
            setDefaultParentForTopic(null);
            setIsAddTopicOpen(true);
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Dynamic Views */}
        <main className="flex-1 pb-16">
          {activeTab === 'dashboard' && (
            <Dashboard
              analytics={analytics}
              onNavigateToTree={() => setActiveTab('tree')}
              onToggleStatus={handleToggleTopicStatus}
            />
          )}

          {activeTab === 'tree' && (
            <TechnologyTree
              technologies={technologies}
              topics={topics}
              onToggleStatus={handleToggleTopicStatus}
              onOpenAddTech={() => { setEditingTech(null); setIsAddTechOpen(true); }}
              onEditTech={(tech) => { setEditingTech(tech); setIsAddTechOpen(true); }}
              onDeleteTech={handleDeleteTech}
              onOpenAddTopic={(techId, parentId) => {
                setEditingTopic(null);
                setDefaultTechForTopic(techId);
                setDefaultParentForTopic(parentId);
                setIsAddTopicOpen(true);
              }}
              onEditTopic={(topic) => { setEditingTopic(topic); setIsAddTopicOpen(true); }}
              onDeleteTopic={handleDeleteTopic}
              onViewTopicDetails={(topic) => { setSelectedTopicDetail(topic); setIsDetailOpen(true); }}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === 'matrix' && (
            <DifficultyMatrixView
              analytics={analytics}
              topics={topics}
              onToggleStatus={handleToggleTopicStatus}
            />
          )}

          {activeTab === 'revisions' && (
            <RevisionScheduler
              topics={topics}
              revisions={revisions}
              onAddRevision={handleAddRevision}
              onToggleRevision={handleToggleRevision}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <AddTechModal
        isOpen={isAddTechOpen}
        onClose={() => setIsAddTechOpen(false)}
        onSave={handleSaveTech}
        editingTech={editingTech}
      />

      <AddTopicModal
        isOpen={isAddTopicOpen}
        onClose={() => setIsAddTopicOpen(false)}
        onSave={handleSaveTopic}
        technologies={technologies}
        topics={topics}
        defaultTechId={defaultTechForTopic}
        defaultParentId={defaultParentForTopic}
        editingTopic={editingTopic}
      />

      <TopicDetailModal
        topic={selectedTopicDetail}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onToggleStatus={handleToggleTopicStatus}
        onEditTopic={(t) => { setEditingTopic(t); setIsAddTopicOpen(true); }}
      />
    </div>
  );
}
