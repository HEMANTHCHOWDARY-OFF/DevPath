// Storage Service with Dual Backend REST API + LocalStorage Fallback

const API_BASE = 'http://localhost:5000/api';

const LOCAL_KEYS = {
  TECHNOLOGIES: 'dev_dash_technologies',
  TOPICS: 'dev_dash_topics',
  SESSIONS: 'dev_dash_sessions',
  JOURNAL: 'dev_dash_journal',
  REVISIONS: 'dev_dash_revisions',
  GOALS: 'dev_dash_goals'
};

// Check if backend API is reachable
let backendOnline = true;

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      backendOnline = true;
      return true;
    }
  } catch (e) {
    backendOnline = false;
  }
  return false;
}

// Initial check
checkBackendHealth();

// Helper to access LocalStorage
function getLocal(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : [];
  } catch (e) {
    console.error('LocalStorage read error:', e);
    return [];
  }
}

function setLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
}

// Generate simple unique ID for local mode
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

// -------------------------------------------------------------------
// TECHNOLOGIES API
// -------------------------------------------------------------------

export async function fetchTechnologies() {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/technologies`);
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }
  return getLocal(LOCAL_KEYS.TECHNOLOGIES);
}

export async function saveTechnology(techData) {
  if (backendOnline) {
    try {
      const isEdit = !!techData._id;
      const url = isEdit ? `${API_BASE}/technologies/${techData._id}` : `${API_BASE}/technologies`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(techData)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  // Fallback Local
  const list = getLocal(LOCAL_KEYS.TECHNOLOGIES);
  if (techData._id) {
    const idx = list.findIndex(t => t._id === techData._id);
    if (idx !== -1) list[idx] = { ...list[idx], ...techData, updatedAt: new Date() };
  } else {
    const newTech = {
      _id: generateId(),
      name: techData.name,
      description: techData.description || '',
      color: techData.color || '#6366f1',
      icon: techData.icon || 'Code2',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    list.push(newTech);
    techData = newTech;
  }
  setLocal(LOCAL_KEYS.TECHNOLOGIES, list);
  return techData;
}

export async function removeTechnology(techId) {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/technologies/${techId}`, { method: 'DELETE' });
      if (res.ok) {
        // Also remove local backup
        let localTechs = getLocal(LOCAL_KEYS.TECHNOLOGIES).filter(t => t._id !== techId);
        setLocal(LOCAL_KEYS.TECHNOLOGIES, localTechs);
        let localTopics = getLocal(LOCAL_KEYS.TOPICS).filter(t => t.technologyId !== techId);
        setLocal(LOCAL_KEYS.TOPICS, localTopics);
        return true;
      }
    } catch (e) {
      backendOnline = false;
    }
  }

  let techs = getLocal(LOCAL_KEYS.TECHNOLOGIES).filter(t => t._id !== techId);
  setLocal(LOCAL_KEYS.TECHNOLOGIES, techs);

  let topics = getLocal(LOCAL_KEYS.TOPICS).filter(t => t.technologyId !== techId);
  setLocal(LOCAL_KEYS.TOPICS, topics);
  return true;
}

// -------------------------------------------------------------------
// TOPICS API
// -------------------------------------------------------------------

export async function fetchTopics(technologyId = null) {
  if (backendOnline) {
    try {
      const url = technologyId ? `${API_BASE}/topics?technologyId=${technologyId}` : `${API_BASE}/topics`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  const all = getLocal(LOCAL_KEYS.TOPICS);
  if (technologyId) {
    return all.filter(t => t.technologyId === technologyId);
  }
  return all;
}

export async function saveTopic(topicData) {
  if (backendOnline) {
    try {
      const isEdit = !!topicData._id;
      const url = isEdit ? `${API_BASE}/topics/${topicData._id}` : `${API_BASE}/topics`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(topicData)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  // Fallback Local
  const list = getLocal(LOCAL_KEYS.TOPICS);
  if (topicData._id) {
    const idx = list.findIndex(t => t._id === topicData._id);
    if (idx !== -1) list[idx] = { ...list[idx], ...topicData, updatedAt: new Date() };
  } else {
    const newTopic = {
      _id: generateId(),
      technologyId: topicData.technologyId,
      parentId: topicData.parentId || null,
      title: topicData.title,
      description: topicData.description || '',
      difficulty: topicData.difficulty || 'Medium',
      estimatedHours: Number(topicData.estimatedHours) || 1,
      notes: topicData.notes || '',
      resources: topicData.resources || [],
      status: 'pending',
      completionDate: null,
      order: list.length,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    list.push(newTopic);
    topicData = newTopic;
  }
  setLocal(LOCAL_KEYS.TOPICS, list);
  return topicData;
}

export async function toggleTopicStatus(topicId, newStatus = null) {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/topics/${topicId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, propagate: true })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  // LocalStorage fallback — cascade to all descendants
  const list = getLocal(LOCAL_KEYS.TOPICS);
  const topic = list.find(t => t._id === topicId);
  if (!topic) return null;

  const resolvedStatus = newStatus || (topic.status === 'completed' ? 'pending' : 'completed');
  const completionDate = resolvedStatus === 'completed' ? new Date().toISOString() : null;

  // Collect the topic itself and all descendant IDs
  function collectDescendantIds(parentId) {
    const ids = [parentId];
    list.filter(t => t.parentId === parentId).forEach(child => {
      ids.push(...collectDescendantIds(child._id));
    });
    return ids;
  }

  const affectedIds = collectDescendantIds(topicId);

  list.forEach(t => {
    if (affectedIds.includes(t._id)) {
      t.status = resolvedStatus;
      t.completionDate = completionDate;
    }
  });

  setLocal(LOCAL_KEYS.TOPICS, list);
  return topic;
}

// Delete topic and all descendant subtopics
export async function removeTopic(topicId) {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/topics/${topicId}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch (e) {
      backendOnline = false;
    }
  }

  let list = getLocal(LOCAL_KEYS.TOPICS);
  
  // Find all descendant IDs recursively
  function getDescendantIds(parentId) {
    let ids = [parentId];
    const children = list.filter(t => t.parentId === parentId);
    children.forEach(c => {
      ids = ids.concat(getDescendantIds(c._id));
    });
    return ids;
  }

  const toRemove = getDescendantIds(topicId);
  list = list.filter(t => !toRemove.includes(t._id));
  setLocal(LOCAL_KEYS.TOPICS, list);
  return true;
}

// -------------------------------------------------------------------
// STUDY SESSIONS (POMODORO LOGS)
// -------------------------------------------------------------------

export async function fetchSessions() {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }
  return getLocal(LOCAL_KEYS.SESSIONS);
}

export async function logStudySession(durationMinutes, topicId = null, technologyId = null, notes = '') {
  const sessionData = {
    durationMinutes,
    topicId,
    technologyId,
    notes,
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date()
  };

  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  const list = getLocal(LOCAL_KEYS.SESSIONS);
  const newSession = { _id: generateId(), ...sessionData };
  list.unshift(newSession);
  setLocal(LOCAL_KEYS.SESSIONS, list);
  return newSession;
}

// -------------------------------------------------------------------
// LEARNING JOURNAL API
// -------------------------------------------------------------------

export async function fetchJournalEntries() {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/journal`);
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }
  return getLocal(LOCAL_KEYS.JOURNAL);
}

export async function saveJournalEntry(entryData) {
  const data = {
    ...entryData,
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date()
  };

  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/journal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  const list = getLocal(LOCAL_KEYS.JOURNAL);
  const newEntry = { _id: generateId(), ...data };
  list.unshift(newEntry);
  setLocal(LOCAL_KEYS.JOURNAL, list);
  return newEntry;
}

export async function removeJournalEntry(id) {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/journal/${id}`, { method: 'DELETE' });
      if (res.ok) return true;
    } catch (e) {
      backendOnline = false;
    }
  }

  let list = getLocal(LOCAL_KEYS.JOURNAL).filter(e => e._id !== id);
  setLocal(LOCAL_KEYS.JOURNAL, list);
  return true;
}

// -------------------------------------------------------------------
// REVISION SCHEDULER API
// -------------------------------------------------------------------

export async function fetchRevisions() {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/revisions`);
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }
  return getLocal(LOCAL_KEYS.REVISIONS);
}

export async function saveRevision(topicId, scheduledDate, intervalDays = 1) {
  const data = { topicId, scheduledDate, intervalDays, completed: false };

  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/revisions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  const list = getLocal(LOCAL_KEYS.REVISIONS);
  const newRev = { _id: generateId(), ...data };
  list.push(newRev);
  setLocal(LOCAL_KEYS.REVISIONS, list);
  return newRev;
}

export async function toggleRevisionStatus(id, completed) {
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/revisions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendOnline = false;
    }
  }

  const list = getLocal(LOCAL_KEYS.REVISIONS);
  const rev = list.find(r => r._id === id);
  if (rev) {
    rev.completed = completed;
    setLocal(LOCAL_KEYS.REVISIONS, list);
  }
  return rev;
}
