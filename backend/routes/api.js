const express = require('express');
const router = express.Router();
const Technology = require('../models/Technology');
const Topic = require('../models/Topic');
const StudySession = require('../models/StudySession');
const JournalEntry = require('../models/JournalEntry');
const Revision = require('../models/Revision');

// Helper: Calculate streak in days
async function calculateStreak() {
  const sessions = await StudySession.find().sort({ date: -1 });
  const completedTopics = await Topic.find({ status: 'completed' }).sort({ completionDate: -1 });

  const activeDates = new Set();
  sessions.forEach(s => activeDates.add(s.date));
  completedTopics.forEach(t => {
    if (t.completionDate) {
      const d = t.completionDate.toISOString().split('T')[0];
      activeDates.add(d);
    }
  });

  const sortedDates = Array.from(activeDates).sort((a, b) => new Date(b) - new Date(a));
  if (sortedDates.length === 0) return 0;

  const today = new Date().toISOString().split('T')[0];
  const yesterdayDate = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let streak = 0;
  let currentDateToCheck = sortedDates.includes(today) ? today : (sortedDates.includes(yesterdayDate) ? yesterdayDate : null);

  if (!currentDateToCheck) return 0;

  let checkDate = new Date(currentDateToCheck);
  while (true) {
    const formatted = checkDate.toISOString().split('T')[0];
    if (activeDates.has(formatted)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// ----------------------------------------------------
// TECHNOLOGIES
// ----------------------------------------------------

// Get all technologies with computed stats
router.get('/technologies', async (req, res) => {
  try {
    const technologies = await Technology.find().sort({ order: 1, createdAt: 1 });
    const allTopics = await Topic.find();

    const techWithStats = technologies.map(tech => {
      const techTopics = allTopics.filter(t => t.technologyId.toString() === tech._id.toString());
      const totalTopics = techTopics.length;
      const completedTopics = techTopics.filter(t => t.status === 'completed').length;
      const pendingTopics = totalTopics - completedTopics;
      const progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
      const totalHours = techTopics.reduce((acc, curr) => acc + (curr.estimatedHours || 0), 0);

      return {
        ...tech.toObject(),
        totalTopics,
        completedTopics,
        pendingTopics,
        progress,
        totalHours
      };
    });

    res.json(techWithStats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create technology
router.post('/technologies', async (req, res) => {
  try {
    const { name, description, color, icon } = req.body;
    const count = await Technology.countDocuments();
    const tech = new Technology({
      name,
      description,
      color: color || '#6366f1',
      icon: icon || 'Code2',
      order: count
    });
    await tech.save();
    res.status(201).json(tech);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Edit technology
router.put('/technologies/:id', async (req, res) => {
  try {
    const tech = await Technology.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!tech) return res.status(404).json({ error: 'Technology not found' });
    res.json(tech);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete technology and all nested topics
router.delete('/technologies/:id', async (req, res) => {
  try {
    const techId = req.params.id;
    await Topic.deleteMany({ technologyId: techId });
    await Technology.findByIdAndDelete(techId);
    res.json({ message: 'Technology and associated topics deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// TOPICS & SUBTOPICS
// ----------------------------------------------------

// Get all topics (tree formatted or flat)
router.get('/topics', async (req, res) => {
  try {
    const { technologyId } = req.query;
    const filter = {};
    if (technologyId) filter.technologyId = technologyId;

    const topics = await Topic.find(filter).sort({ order: 1, createdAt: 1 });
    res.json(topics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create topic or subtopic
router.post('/topics', async (req, res) => {
  try {
    const { technologyId, parentId, title, description, difficulty, estimatedHours, notes, resources } = req.body;

    const count = await Topic.countDocuments({ technologyId, parentId: parentId || null });
    const topic = new Topic({
      technologyId,
      parentId: parentId || null,
      title,
      description,
      difficulty: difficulty || 'Medium',
      estimatedHours: estimatedHours || 1,
      notes: notes || '',
      resources: resources || [],
      status: 'pending',
      order: count
    });
    await topic.save();
    res.status(201).json(topic);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Edit topic
router.put('/topics/:id', async (req, res) => {
  try {
    const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!topic) return res.status(404).json({ error: 'Topic not found' });
    res.json(topic);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Recursive status updater: Option to auto update parent/children or single node status
async function updateChildStatuses(parentId, status, completionDate) {
  const children = await Topic.find({ parentId });
  for (const child of children) {
    child.status = status;
    child.completionDate = completionDate;
    await child.save();
    await updateChildStatuses(child._id, status, completionDate);
  }
}

// Toggle status of topic (and optionally propagate to children)
router.patch('/topics/:id/status', async (req, res) => {
  try {
    const { status, propagate } = req.body; // status: 'completed' | 'pending'
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    const newStatus = status || (topic.status === 'completed' ? 'pending' : 'completed');
    const completionDate = newStatus === 'completed' ? new Date() : null;

    topic.status = newStatus;
    topic.completionDate = completionDate;
    await topic.save();

    if (propagate) {
      await updateChildStatuses(topic._id, newStatus, completionDate);
    }

    res.json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete topic and all child subtopics recursively
async function deleteTopicAndChildren(topicId) {
  const children = await Topic.find({ parentId: topicId });
  for (const child of children) {
    await deleteTopicAndChildren(child._id);
  }
  await Topic.findByIdAndDelete(topicId);
}

router.delete('/topics/:id', async (req, res) => {
  try {
    await deleteTopicAndChildren(req.params.id);
    res.json({ message: 'Topic and subtopics deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reorder or move topic
router.post('/topics/move', async (req, res) => {
  try {
    const { topicId, newParentId, newOrder } = req.body;
    const topic = await Topic.findById(topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    topic.parentId = newParentId || null;
    if (typeof newOrder === 'number') topic.order = newOrder;
    await topic.save();

    res.json(topic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// STUDY SESSIONS (POMODORO)
// ----------------------------------------------------

router.get('/sessions', async (req, res) => {
  try {
    const sessions = await StudySession.find().sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/sessions', async (req, res) => {
  try {
    const { durationMinutes, topicId, technologyId, notes } = req.body;
    const date = new Date().toISOString().split('T')[0];

    const session = new StudySession({
      durationMinutes,
      topicId: topicId || null,
      technologyId: technologyId || null,
      date,
      notes: notes || ''
    });
    await session.save();
    res.status(201).json(session);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ----------------------------------------------------
// JOURNAL
// ----------------------------------------------------

router.get('/journal', async (req, res) => {
  try {
    const entries = await JournalEntry.find().sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/journal', async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const date = new Date().toISOString().split('T')[0];

    const entry = new JournalEntry({ title, content, tags: tags || [], date });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/journal/:id', async (req, res) => {
  try {
    await JournalEntry.findByIdAndDelete(req.params.id);
    res.json({ message: 'Journal entry deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// REVISIONS
// ----------------------------------------------------

router.get('/revisions', async (req, res) => {
  try {
    const revisions = await Revision.find().populate('topicId').sort({ scheduledDate: 1 });
    res.json(revisions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/revisions', async (req, res) => {
  try {
    const { topicId, scheduledDate, intervalDays } = req.body;
    const revision = new Revision({ topicId, scheduledDate, intervalDays: intervalDays || 1 });
    await revision.save();
    res.status(201).json(revision);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/revisions/:id', async (req, res) => {
  try {
    const { completed } = req.body;
    const revision = await Revision.findByIdAndUpdate(req.params.id, { completed }, { new: true });
    res.json(revision);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------
// DASHBOARD ANALYTICS
// ----------------------------------------------------

router.get('/dashboard', async (req, res) => {
  try {
    const technologies = await Technology.find();
    const topics = await Topic.find();
    const sessions = await StudySession.find();
    const revisions = await Revision.find({ completed: false }).populate('topicId');

    const totalTopics = topics.length;
    const completedTopics = topics.filter(t => t.status === 'completed').length;
    const pendingTopics = totalTopics - completedTopics;

    // Overall Progress %
    const overallProgress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

    // Total study hours logged
    const totalMinutesLogged = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    const totalEstHoursTopics = topics.filter(t => t.status === 'completed').reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
    const totalStudyHours = Math.round(((totalMinutesLogged / 60) + totalEstHoursTopics) * 10) / 10;

    // Streak
    const currentStreak = await calculateStreak();

    // Recently completed topics (top 5)
    const recentlyCompleted = topics
      .filter(t => t.status === 'completed' && t.completionDate)
      .sort((a, b) => new Date(b.completionDate) - new Date(a.completionDate))
      .slice(0, 5);

    // Upcoming revisions
    const todayStr = new Date().toISOString().split('T')[0];
    const upcomingRevisions = revisions.filter(r => r.scheduledDate >= todayStr).slice(0, 5);

    // Pie Chart Data: Completed vs Pending
    const pieChartData = [
      { name: 'Completed Topics', value: completedTopics, color: '#10b981' },
      { name: 'Pending Topics', value: pendingTopics, color: '#3b82f6' }
    ];

    // Bar Chart Data: Tech wise progress
    const barChartData = technologies.map(tech => {
      const techTopics = topics.filter(t => t.technologyId.toString() === tech._id.toString());
      const techCompleted = techTopics.filter(t => t.status === 'completed').length;
      const techTotal = techTopics.length;
      const techProgress = techTotal > 0 ? Math.round((techCompleted / techTotal) * 100) : 0;

      return {
        name: tech.name,
        total: techTotal,
        completed: techCompleted,
        pending: techTotal - techCompleted,
        progress: techProgress,
        color: tech.color || '#6366f1'
      };
    });

    // Line Chart Data: Completion timeline (last 7/14 days)
    const daysMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().split('T')[0];
      daysMap[d] = 0;
    }

    topics.forEach(t => {
      if (t.status === 'completed' && t.completionDate) {
        const dStr = t.completionDate.toISOString().split('T')[0];
        if (daysMap[dStr] !== undefined) {
          daysMap[dStr] += 1;
        }
      }
    });

    const lineChartData = Object.keys(daysMap).map(date => ({
      date: date.substring(5), // MM-DD
      fullDate: date,
      completed: daysMap[date]
    }));

    // Calendar Heatmap Data (last 30 days)
    const heatmapData = [];
    for (let i = 29; i >= 0; i--) {
      const dateObj = new Date(Date.now() - i * 86400000);
      const dateStr = dateObj.toISOString().split('T')[0];
      const topicsDone = topics.filter(t => t.status === 'completed' && t.completionDate && t.completionDate.toISOString().split('T')[0] === dateStr).length;
      const studyMins = sessions.filter(s => s.date === dateStr).reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
      const count = topicsDone + Math.floor(studyMins / 30); // activity score

      heatmapData.push({
        date: dateStr,
        count: count,
        topicsDone,
        studyMins
      });
    }

    res.json({
      overallProgress,
      totalTechnologies: technologies.length,
      totalTopics,
      completedTopics,
      pendingTopics,
      currentStreak,
      totalStudyHours,
      recentlyCompleted,
      upcomingRevisions,
      pieChartData,
      barChartData,
      lineChartData,
      heatmapData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
