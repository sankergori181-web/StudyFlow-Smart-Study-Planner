import { ActivityLog, StudentSettings, StudyTask, Subject } from '../types/studyflow';
import { addDaysISO, getLocalTodayISO } from './dateHelpers';

const STORAGE_KEYS = {
  INITIALIZED: 'studyflow_initialized_v1',
  SUBJECTS: 'studyflow_subjects_v1',
  TASKS: 'studyflow_tasks_v1',
  ACTIVITIES: 'studyflow_activities_v1',
  SETTINGS: 'studyflow_settings_v1',
} as const;

export const SUBJECT_PALETTE = [
  { name: 'Cobalt Blue', hex: '#2563EB' },
  { name: 'Teal', hex: '#0D9488' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Amber', hex: '#D97706' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Slate Navy', hex: '#334155' },
] as const;

export const DEFAULT_SETTINGS: StudentSettings = {
  studentName: 'Alex Mercer',
  academicProgram: 'B.S. Computer Science',
  semester: 'Fall Semester',
  defaultPriority: 'Medium',
  showCompletedInUpcoming: false,
};

export function createSampleSubjects(): Subject[] {
  const now = new Date().toISOString();
  return [
    { id: 'subj-dsa', name: 'Data Structures & Algorithms', color: '#2563EB', createdAt: now },
    { id: 'subj-la', name: 'Linear Algebra', color: '#0D9488', createdAt: now },
    { id: 'subj-se', name: 'Software Engineering', color: '#4F46E5', createdAt: now },
    { id: 'subj-db', name: 'Database Systems', color: '#059669', createdAt: now },
    { id: 'subj-tw', name: 'Technical Writing', color: '#D97706', createdAt: now },
  ];
}

export function createSampleTasks(): StudyTask[] {
  const today = getLocalTodayISO();
  const now = Date.now();
  const isoAgo = (hours: number) => new Date(now - hours * 3600000).toISOString();

  return [
    {
      id: 'task-1',
      title: 'Implement Dijkstra Shortest Path Lab',
      subjectId: 'subj-dsa',
      description:
        'Complete priority queue optimization in C++ and run time-complexity benchmarks against adjacency matrix.',
      priority: 'High',
      dueDate: addDaysISO(today, 1),
      completed: false,
      completedAt: null,
      createdAt: isoAgo(48),
      updatedAt: isoAgo(24),
    },
    {
      id: 'task-2',
      title: 'Problem Set 6: Eigenvalues & Diagonalization',
      subjectId: 'subj-la',
      description:
        'Solve sections 5.1–5.3 exercises and verify characteristic polynomials for 3x3 matrices.',
      priority: 'High',
      dueDate: today,
      completed: false,
      completedAt: null,
      createdAt: isoAgo(60),
      updatedAt: isoAgo(18),
    },
    {
      id: 'task-3',
      title: 'Draft System Architecture Sequence Diagrams',
      subjectId: 'subj-se',
      description:
        'Finalize authentication flow and API gateway UML diagrams for sprint review presentation.',
      priority: 'Medium',
      dueDate: addDaysISO(today, 3),
      completed: false,
      completedAt: null,
      createdAt: isoAgo(36),
      updatedAt: isoAgo(12),
    },
    {
      id: 'task-4',
      title: 'Normalize E-Commerce Schema to BCNF',
      subjectId: 'subj-db',
      description:
        'Identify functional dependencies and decompose order_items table to eliminate transitive dependencies.',
      priority: 'Medium',
      dueDate: addDaysISO(today, 4),
      completed: false,
      completedAt: null,
      createdAt: isoAgo(72),
      updatedAt: isoAgo(30),
    },
    {
      id: 'task-5',
      title: 'Peer Review Draft: Ethics in Distributed Systems',
      subjectId: 'subj-tw',
      description:
        'Provide structured feedback on two classmate abstracts focusing on thesis clarity and citations.',
      priority: 'Low',
      dueDate: addDaysISO(today, 6),
      completed: false,
      completedAt: null,
      createdAt: isoAgo(40),
      updatedAt: isoAgo(40),
    },
    {
      id: 'task-6',
      title: 'Review Red-Black Tree Insertion Rotations',
      subjectId: 'subj-dsa',
      description:
        'Walk through left-right and right-left recoloring cases ahead of Friday quiz.',
      priority: 'Medium',
      dueDate: addDaysISO(today, -1),
      completed: true,
      completedAt: isoAgo(6),
      createdAt: isoAgo(96),
      updatedAt: isoAgo(6),
    },
    {
      id: 'task-7',
      title: 'Write SQL Indexing Performance Report',
      subjectId: 'subj-db',
      description:
        'Compare B-Tree vs Hash index query execution plans on 100k synthetic student records.',
      priority: 'High',
      dueDate: addDaysISO(today, -2),
      completed: true,
      completedAt: isoAgo(20),
      createdAt: isoAgo(120),
      updatedAt: isoAgo(20),
    },
    {
      id: 'task-8',
      title: 'Submit Sprint 2 Retrospective Notes',
      subjectId: 'subj-se',
      description:
        'Summarize team velocity blockers and action items for the upcoming milestone.',
      priority: 'Low',
      dueDate: addDaysISO(today, -3),
      completed: true,
      completedAt: isoAgo(42),
      createdAt: isoAgo(140),
      updatedAt: isoAgo(42),
    },
  ];
}

export function createSampleActivities(): ActivityLog[] {
  const now = Date.now();
  const isoAgo = (hours: number) => new Date(now - hours * 3600000).toISOString();

  return [
    {
      id: 'act-1',
      type: 'task_completed',
      title: 'Completed task',
      detail: 'Review Red-Black Tree Insertion Rotations (Data Structures & Algorithms)',
      timestamp: isoAgo(6),
    },
    {
      id: 'act-2',
      type: 'task_created',
      title: 'Added new task',
      detail: 'Draft System Architecture Sequence Diagrams (Software Engineering)',
      timestamp: isoAgo(12),
    },
    {
      id: 'act-3',
      type: 'task_completed',
      title: 'Completed task',
      detail: 'Write SQL Indexing Performance Report (Database Systems)',
      timestamp: isoAgo(20),
    },
    {
      id: 'act-4',
      type: 'task_completed',
      title: 'Completed task',
      detail: 'Submit Sprint 2 Retrospective Notes (Software Engineering)',
      timestamp: isoAgo(42),
    },
  ];
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface StudyFlowSnapshot {
  subjects: Subject[];
  tasks: StudyTask[];
  activities: ActivityLog[];
  settings: StudentSettings;
}

export function loadInitialData(): StudyFlowSnapshot {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);

    if (!initialized) {
      const sampleSubjects = createSampleSubjects();
      const sampleTasks = createSampleTasks();
      const sampleActivities = createSampleActivities();
      const settings = DEFAULT_SETTINGS;

      saveSubjects(sampleSubjects);
      saveTasks(sampleTasks);
      saveActivities(sampleActivities);
      saveSettings(settings);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');

      return {
        subjects: sampleSubjects,
        tasks: sampleTasks,
        activities: sampleActivities,
        settings,
      };
    }

    return {
      subjects: safeParse<Subject[]>(localStorage.getItem(STORAGE_KEYS.SUBJECTS), []),
      tasks: safeParse<StudyTask[]>(localStorage.getItem(STORAGE_KEYS.TASKS), []),
      activities: safeParse<ActivityLog[]>(localStorage.getItem(STORAGE_KEYS.ACTIVITIES), []),
      settings: {
        ...DEFAULT_SETTINGS,
        ...safeParse<Partial<StudentSettings>>(localStorage.getItem(STORAGE_KEYS.SETTINGS), {}),
      },
    };
  } catch {
    return {
      subjects: createSampleSubjects(),
      tasks: createSampleTasks(),
      activities: createSampleActivities(),
      settings: DEFAULT_SETTINGS,
    };
  }
}

export function saveSubjects(subjects: Subject[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveActivities(activities: ActivityLog[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities.slice(0, 40)));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveSettings(settings: StudentSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
