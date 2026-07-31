// Utility functions for topic progress calculations, tree building, and topic analytics

/**
 * Builds nested topic tree structure from flat array of topics
 */
export function buildTopicTree(topics, parentId = null) {
  return topics
    .filter(topic => {
      if (parentId === null) {
        return !topic.parentId;
      }
      return topic.parentId === parentId;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(topic => {
      const children = buildTopicTree(topics, topic._id);
      const stats = calculateNodeStats(topic, topics);

      return {
        ...topic,
        children,
        subtopicCount: stats.total,
        completedSubtopicCount: stats.completed,
        computedProgress: stats.progress,
        depth: getTopicDepth(topic, topics)
      };
    });
}

/**
 * Calculates depth of a topic (0 = Root topic under Tech, 1 = 1st level subtopic, 2 = 2nd level, etc.)
 */
export function getTopicDepth(topic, allTopics) {
  let depth = 0;
  let curr = topic;
  while (curr && curr.parentId) {
    depth++;
    curr = allTopics.find(t => t._id === curr.parentId);
  }
  return depth;
}

/**
 * Calculates completion stats for a topic node (including itself and all descendants)
 */
export function calculateNodeStats(node, allTopics) {
  function getDescendants(parentId) {
    let result = [];
    const children = allTopics.filter(t => t.parentId === parentId);
    children.forEach(child => {
      result.push(child);
      result = result.concat(getDescendants(child._id));
    });
    return result;
  }

  const descendants = getDescendants(node._id);
  const family = [node, ...descendants];

  const total = family.length;
  const completed = family.filter(t => t.status === 'completed').length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending: total - completed,
    progress
  };
}

/**
 * Advanced Topic Analytics & Statistics Generator (Comprehensive Engine across all features)
 */
export function calculateTopicAnalytics(
  technologies = [],
  topics = [],
  sessions = [],
  journalEntries = [],
  revisions = []
) {
  const totalTopics = topics.length;
  const completedTopics = topics.filter(t => t.status === 'completed').length;
  const pendingTopics = totalTopics - completedTopics;

  // Formula: Overall Progress = Completed Topics / Total Topics * 100
  const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  // Estimated vs Completed Hours
  const totalEstimatedHours = topics.reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);
  const completedHours = topics
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);
  const hoursProgress = totalEstimatedHours > 0 ? Math.round((completedHours / totalEstimatedHours) * 100) : 0;
  const remainingHours = totalEstimatedHours - completedHours;

  // Difficulty Breakdown (Easy, Medium, Hard, Expert)
  const difficulties = ['Easy', 'Medium', 'Hard', 'Expert'];
  const difficultyColors = {
    Easy: '#10b981',
    Medium: '#6366f1',
    Hard: '#f59e0b',
    Expert: '#ef4444'
  };
  const difficultyStats = difficulties.map(diff => {
    const diffTopics = topics.filter(t => (t.difficulty || 'Medium') === diff);
    const total = diffTopics.length;
    const completed = diffTopics.filter(t => t.status === 'completed').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const estHours = diffTopics.reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);
    const doneHours = diffTopics.filter(t => t.status === 'completed').reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);

    return {
      difficulty: diff,
      total,
      completed,
      pending: total - completed,
      progress,
      estHours,
      doneHours,
      color: difficultyColors[diff]
    };
  });

  // Technology Wise Progress & Hours
  const technologyStats = technologies.map(tech => {
    const techTopics = topics.filter(t => t.technologyId === tech._id);
    const total = techTopics.length;
    const completed = techTopics.filter(t => t.status === 'completed').length;
    const pending = total - completed;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    const totalHours = techTopics.reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);
    const doneHours = techTopics.filter(t => t.status === 'completed').reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);

    // Difficulty breakdown per tech
    const easyCount = techTopics.filter(t => (t.difficulty || 'Medium') === 'Easy').length;
    const mediumCount = techTopics.filter(t => (t.difficulty || 'Medium') === 'Medium').length;
    const hardCount = techTopics.filter(t => (t.difficulty || 'Medium') === 'Hard').length;
    const expertCount = techTopics.filter(t => (t.difficulty || 'Medium') === 'Expert').length;

    return {
      id: tech._id,
      name: tech.name,
      color: tech.color || '#6366f1',
      total,
      completed,
      pending,
      progress,
      totalHours,
      doneHours,
      easyCount,
      mediumCount,
      hardCount,
      expertCount
    };
  });

  // Depth Level Analysis (Level 0: Root Topics, Level 1: Subtopics, Level 2+: Deep Subtopics)
  const depthLevels = [
    { level: 0, label: 'Root Topics', icon: 'root' },
    { level: 1, label: 'Subtopics (L1)', icon: 'sub' },
    { level: 2, label: 'Deep Topics (L2+)', icon: 'deep' }
  ];

  const depthStats = depthLevels.map(({ level, label, icon }) => {
    const levelTopics = topics.filter(t => {
      const d = getTopicDepth(t, topics);
      return level === 2 ? d >= 2 : d === level;
    });
    const total = levelTopics.length;
    const completed = levelTopics.filter(t => t.status === 'completed').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      label,
      level,
      icon,
      total,
      completed,
      pending: total - completed,
      progress
    };
  });

  // Topic Completion Timeline (Last 14 Days)
  const daysMap = {};
  const dayLabels = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const dStr = d.toISOString().split('T')[0];
    daysMap[dStr] = 0;
    dayLabels[dStr] = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  topics.forEach(t => {
    if (t.status === 'completed' && t.completionDate) {
      const dStr = typeof t.completionDate === 'string'
        ? t.completionDate.split('T')[0]
        : new Date(t.completionDate).toISOString().split('T')[0];
      if (daysMap[dStr] !== undefined) {
        daysMap[dStr] += 1;
      }
    }
  });

  // Cumulative progress over time
  let runningTotal = 0;
  const beforeWindow = topics.filter(t => {
    if (t.status !== 'completed' || !t.completionDate) return false;
    const dStr = typeof t.completionDate === 'string'
      ? t.completionDate.split('T')[0]
      : new Date(t.completionDate).toISOString().split('T')[0];
    return !daysMap.hasOwnProperty(dStr);
  }).length;
  runningTotal = beforeWindow;

  const timelineData = Object.keys(daysMap).map(dateStr => {
    runningTotal += daysMap[dateStr];
    return {
      date: dateStr.substring(5), // MM-DD
      label: dayLabels[dateStr],
      fullDate: dateStr,
      completedCount: daysMap[dateStr],
      cumulativeCount: runningTotal
    };
  });

  // Weekly velocity (last 7 days vs previous 7)
  const last7 = Object.keys(daysMap).slice(7).reduce((sum, d) => sum + daysMap[d], 0);
  const prev7 = Object.keys(daysMap).slice(0, 7).reduce((sum, d) => sum + daysMap[d], 0);
  const velocityChange = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

  // Learning streak (consecutive days with at least 1 topic)
  let streak = 0;
  const allCompletedDates = new Set(
    topics
      .filter(t => t.status === 'completed' && t.completionDate)
      .map(t => typeof t.completionDate === 'string'
        ? t.completionDate.split('T')[0]
        : new Date(t.completionDate).toISOString().split('T')[0])
  );
  for (let i = 0; i < 365; i++) {
    const d = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    if (allCompletedDates.has(d)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }

  // Efficiency Score: ratio of hard/expert completed vs total hard/expert
  const hardExpertTotal = topics.filter(t => ['Hard', 'Expert'].includes(t.difficulty || 'Medium')).length;
  const hardExpertDone = topics.filter(t => ['Hard', 'Expert'].includes(t.difficulty || 'Medium') && t.status === 'completed').length;
  const efficiencyScore = hardExpertTotal > 0 ? Math.round((hardExpertDone / hardExpertTotal) * 100) : 0;

  // -------------------------------------------------------------------
  // STUDY SESSIONS & FOCUS TIME ANALYSIS
  // -------------------------------------------------------------------
  const totalSessionMinutes = sessions.reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const totalSessionHours = Math.round((totalSessionMinutes / 60) * 10) / 10;
  const totalSessionsCount = sessions.length;
  const avgSessionMinutes = totalSessionsCount > 0 ? Math.round(totalSessionMinutes / totalSessionsCount) : 0;

  // Focus time accuracy (Actual logged focus session hours vs estimated completed hours)
  const focusTimeRatio = completedHours > 0 ? Math.round((totalSessionHours / completedHours) * 100) : 100;

  // Daily focus minutes map (last 14 days)
  const focusDaysMap = {};
  for (let i = 13; i >= 0; i--) {
    const dStr = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
    focusDaysMap[dStr] = 0;
  }
  sessions.forEach(s => {
    if (s.date && focusDaysMap[s.date] !== undefined) {
      focusDaysMap[s.date] += (Number(s.durationMinutes) || 0);
    }
  });
  const focusTimelineData = Object.keys(focusDaysMap).map(dateStr => ({
    date: dateStr.substring(5),
    minutes: focusDaysMap[dateStr],
    hours: Math.round((focusDaysMap[dateStr] / 60) * 10) / 10
  }));

  // -------------------------------------------------------------------
  // SPACED REPETITION & REVISION ANALYSIS
  // -------------------------------------------------------------------
  const totalRevisions = revisions.length;
  const completedRevisions = revisions.filter(r => r.completed).length;
  const pendingRevisions = totalRevisions - completedRevisions;
  const revisionRetentionRate = totalRevisions > 0 ? Math.round((completedRevisions / totalRevisions) * 100) : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const overdueRevisions = revisions.filter(r => !r.completed && r.scheduledDate && r.scheduledDate <= todayStr).length;

  // -------------------------------------------------------------------
  // LEARNING JOURNAL & REFLECTION INSIGHTS
  // -------------------------------------------------------------------
  const totalJournalEntries = journalEntries.length;
  const recentJournalEntries = journalEntries.slice(0, 5);

  // Radar chart data: per-technology progress (up to 6)
  const radarData = technologyStats.slice(0, 6).map(t => ({
    tech: t.name.length > 10 ? t.name.substring(0, 10) + '..' : t.name,
    fullName: t.name,
    progress: t.progress,
    hours: t.doneHours,
    topics: t.completed
  }));

  // Pie chart for difficulty distribution
  const difficultyPieData = difficultyStats
    .filter(d => d.total > 0)
    .map(d => ({
      name: d.difficulty,
      value: d.total,
      completed: d.completed,
      color: d.color
    }));

  // Hours distribution by technology (stacked)
  const hoursBarData = technologyStats
    .filter(t => t.totalHours > 0)
    .map(t => ({
      name: t.name.length > 12 ? t.name.substring(0, 12) + '..' : t.name,
      fullName: t.name,
      done: t.doneHours,
      remaining: t.totalHours - t.doneHours,
      total: t.totalHours
    }));

  // Recently Completed Topics (Top 8)
  const recentlyCompleted = topics
    .filter(t => t.status === 'completed' && t.completionDate)
    .sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate))
    .slice(0, 8);

  // Priority Pending Topics (Highest estimated hours or Hard/Expert pending)
  const priorityPending = topics
    .filter(t => t.status === 'pending')
    .sort((a, b) => {
      const diffWeight = { Expert: 4, Hard: 3, Medium: 2, Easy: 1 };
      const wA = (diffWeight[a.difficulty] || 2) * (a.estimatedHours || 1);
      const wB = (diffWeight[b.difficulty] || 2) * (b.estimatedHours || 1);
      return wB - wA;
    })
    .slice(0, 8);

  // Average hours per difficulty
  const avgHoursPerDifficulty = difficultyStats.map(d => ({
    name: d.difficulty,
    avg: d.total > 0 ? Math.round((d.estHours / d.total) * 10) / 10 : 0,
    color: d.color
  }));

  // Topic completion rate by day of week (0=Sun)
  const weekdayMap = Array(7).fill(0);
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  topics.forEach(t => {
    if (t.status === 'completed' && t.completionDate) {
      const day = new Date(t.completionDate).getDay();
      weekdayMap[day]++;
    }
  });
  const weekdayData = weekdayNames.map((name, i) => ({ name, count: weekdayMap[i] }));

  return {
    overallProgress,
    totalTechnologies: technologies.length,
    totalTopics,
    completedTopics,
    pendingTopics,
    totalEstimatedHours,
    completedHours,
    remainingHours,
    hoursProgress,
    difficultyStats,
    technologyStats,
    depthStats,
    timelineData,
    recentlyCompleted,
    priorityPending,
    last7,
    prev7,
    velocityChange,
    streak,
    efficiencyScore,
    radarData,
    difficultyPieData,
    hoursBarData,
    avgHoursPerDifficulty,
    weekdayData,
    // Focus sessions & time analysis
    totalSessionMinutes,
    totalSessionHours,
    totalSessionsCount,
    avgSessionMinutes,
    focusTimeRatio,
    focusTimelineData,
    // Revisions & spaced repetition analysis
    totalRevisions,
    completedRevisions,
    pendingRevisions,
    revisionRetentionRate,
    overdueRevisions,
    // Learning journal analysis
    totalJournalEntries,
    recentJournalEntries
  };
}

export function computeBadges(technologies = [], topics = [], sessions = [], streak = 0) {
  const completedTopics = topics.filter(t => t.status === 'completed').length;
  const hardExpertDone = topics.filter(t => ['Hard', 'Expert'].includes(t.difficulty || 'Medium') && t.status === 'completed').length;
  const totalSessionMinutes = sessions.reduce((s, x) => s + (Number(x.durationMinutes) || 0), 0);

  const badgeDefs = [
    {
      id: 'first_win',
      name: 'First Step',
      description: 'Complete your first topic in any tech stack',
      icon: 'CheckCircle2',
      unlocked: completedTopics >= 1,
      progress: Math.min(Math.round((completedTopics / 1) * 100), 100)
    },
    {
      id: 'stack_pioneer',
      name: 'Stack Pioneer',
      description: 'Create your first custom technology tree',
      icon: 'Rocket',
      unlocked: technologies.length >= 1,
      progress: Math.min(Math.round((technologies.length / 1) * 100), 100)
    },
    {
      id: 'polyglot',
      name: 'Polyglot Learner',
      description: 'Manage 3 or more distinct technology trees',
      icon: 'Layers',
      unlocked: technologies.length >= 3,
      progress: Math.min(Math.round((technologies.length / 3) * 100), 100)
    },
    {
      id: 'topic_centurion',
      name: 'Topic Master',
      description: 'Complete 10 topics across all technology trees',
      icon: 'GitFork',
      unlocked: completedTopics >= 10,
      progress: Math.min(Math.round((completedTopics / 10) * 100), 100)
    },
    {
      id: 'focus_master',
      name: 'Deep Focus',
      description: 'Log 60+ minutes of dedicated focus study sessions',
      icon: 'Clock',
      unlocked: totalSessionMinutes >= 60,
      progress: Math.min(Math.round((totalSessionMinutes / 60) * 100), 100)
    },
    {
      id: 'streak_runner',
      name: 'On Fire',
      description: 'Maintain a 3-day consecutive learning streak',
      icon: 'Flame',
      unlocked: streak >= 3,
      progress: Math.min(Math.round((streak / 3) * 100), 100)
    }
  ];

  return badgeDefs;
}
