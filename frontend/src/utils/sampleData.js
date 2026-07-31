import { saveTechnology, saveTopic } from '../services/storage';

export async function seedSampleData() {
  // 1. Data Structures & Algorithms
  const dsa = await saveTechnology({
    name: 'DSA & Computer Science',
    description: 'Data Structures, Algorithms, and Problem Solving',
    color: '#6366f1',
    icon: 'Code2'
  });

  const arrayTopic = await saveTopic({
    technologyId: dsa._id,
    parentId: null,
    title: 'Arrays & Strings',
    description: 'Fundamental linear data structures',
    difficulty: 'Easy',
    estimatedHours: 4,
    notes: 'Master Two Pointers, Sliding Window, and Prefix Sum techniques.'
  });

  await saveTopic({
    technologyId: dsa._id,
    parentId: arrayTopic._id,
    title: 'Two Pointers Pattern',
    description: 'Pair sum, container with most water',
    difficulty: 'Medium',
    estimatedHours: 2,
    notes: 'Left and right pointers moving inward.'
  });

  await saveTopic({
    technologyId: dsa._id,
    parentId: arrayTopic._id,
    title: 'Sliding Window Pattern',
    description: 'Subarrays of fixed or dynamic size',
    difficulty: 'Medium',
    estimatedHours: 3
  });

  const treeTopic = await saveTopic({
    technologyId: dsa._id,
    parentId: null,
    title: 'Trees & Graphs',
    description: 'Hierarchical and non-linear data structures',
    difficulty: 'Hard',
    estimatedHours: 8
  });

  const bstTopic = await saveTopic({
    technologyId: dsa._id,
    parentId: treeTopic._id,
    title: 'Binary Search Trees (BST)',
    description: 'Search, Insert, Delete operations in O(log N)',
    difficulty: 'Medium',
    estimatedHours: 3
  });

  await saveTopic({
    technologyId: dsa._id,
    parentId: bstTopic._id,
    title: 'BST Inorder Traversal',
    description: 'Yields elements in sorted order',
    difficulty: 'Easy',
    estimatedHours: 1
  });

  // 2. React.js & Frontend Architecture
  const reactTech = await saveTechnology({
    name: 'React & Frontend Architecture',
    description: 'Modern UI framework, state management, and performance',
    color: '#06b6d4',
    icon: 'Layers'
  });

  const hooksTopic = await saveTopic({
    technologyId: reactTech._id,
    parentId: null,
    title: 'React Hooks Core',
    description: 'useState, useEffect, useMemo, useCallback',
    difficulty: 'Medium',
    estimatedHours: 5,
    notes: 'Remember dependency array rules and cleanup functions.'
  });

  await saveTopic({
    technologyId: reactTech._id,
    parentId: hooksTopic._id,
    title: 'useEffect Cleanup Functions',
    description: 'Preventing memory leaks on unmount',
    difficulty: 'Medium',
    estimatedHours: 2
  });

  // 3. Git & Version Control
  const gitTech = await saveTechnology({
    name: 'Git & Version Control',
    description: 'Branching, rebasing, git internals',
    color: '#f59e0b',
    icon: 'GitFork'
  });

  await saveTopic({
    technologyId: gitTech._id,
    parentId: null,
    title: 'Git Rebasing vs Merging',
    description: 'Linear history vs explicit merge commits',
    difficulty: 'Medium',
    estimatedHours: 2
  });

  return true;
}
