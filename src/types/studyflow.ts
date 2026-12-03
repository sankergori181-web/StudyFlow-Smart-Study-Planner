export type NavSection = 'dashboard' | 'tasks' | 'subjects' | 'progress' | 'settings';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type TaskStatusFilter = 'all' | 'pending' | 'completed';

export type TaskSortOption = 'dueDate' | 'priority' | 'newest';

export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  description: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | 'task_created'
  | 'task_completed'
  | 'task_reopened'
  | 'task_updated'
  | 'task_deleted'
  | 'subject_created'
  | 'subject_updated'
  | 'subject_deleted';

export interface ActivityLog {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string;
}

export interface StudentSettings {
  studentName: string;
  academicProgram: string;
  semester: string;
  defaultPriority: TaskPriority;
  showCompletedInUpcoming: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}
