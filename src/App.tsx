import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import {
  ActivityLog,
  ActivityType,
  NavSection,
  StudentSettings,
  StudyTask,
  Subject,
  ToastMessage,
} from './types/studyflow';
import {
  createSampleActivities,
  createSampleSubjects,
  createSampleTasks,
  DEFAULT_SETTINGS,
  generateId,
  loadInitialData,
  saveActivities,
  saveSettings,
  saveSubjects,
  saveTasks,
} from './utils/storage';
import { getLocalTodayISO } from './utils/dateHelpers';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { SubjectsView } from './components/SubjectsView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { TaskFormPayload, TaskModal } from './components/TaskModal';
import { SubjectModal } from './components/SubjectModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';

type ConfirmState =
  | { kind: 'delete_task'; task: StudyTask }
  | { kind: 'delete_subject'; subject: Subject; taskCount: number }
  | { kind: 'restore_sample' }
  | { kind: 'clear_all' }
  | null;

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  tasks: 'My Tasks',
  subjects: 'Subjects',
  progress: 'Progress',
  settings: 'Settings',
};

export default function App() {
  const initialSnapshot = useMemo(() => loadInitialData(), []);

  const [subjects, setSubjects] = useState<Subject[]>(initialSnapshot.subjects);
  const [tasks, setTasks] = useState<StudyTask[]>(initialSnapshot.tasks);
  const [activities, setActivities] = useState<ActivityLog[]>(initialSnapshot.activities);
  const [settings, setSettings] = useState<StudentSettings>(initialSnapshot.settings);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [tasksSubjectFilter, setTasksSubjectFilter] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist changes to LocalStorage
  useEffect(() => {
    saveSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveActivities(activities);
  }, [activities]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const appendActivity = useCallback((type: ActivityType, title: string, detail: string) => {
    const entry: ActivityLog = {
      id: generateId('act'),
      type,
      title,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivities((prev) => [entry, ...prev].slice(0, 40));
  }, []);

  const handleNavigate = useCallback((section: NavSection, subjectFilterId?: string) => {
    setActiveSection(section);
    if (section === 'tasks' && subjectFilterId) {
      setTasksSubjectFilter(subjectFilterId);
    } else if (section !== 'tasks') {
      setTasksSubjectFilter('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Task CRUD Handlers
  const openNewTaskModal = useCallback(() => {
    setEditingTask(null);
    setTaskModalOpen(true);
  }, []);

  const openEditTaskModal = useCallback((task: StudyTask) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  }, []);

  const handleSaveTask = useCallback(
    (payload: TaskFormPayload, taskId?: string) => {
      const now = new Date().toISOString();
      const subjName =
        subjects.find((s) => s.id === payload.subjectId)?.name || 'Subject';

      if (taskId) {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  title: payload.title,
                  subjectId: payload.subjectId,
                  description: payload.description,
                  priority: payload.priority,
                  dueDate: payload.dueDate,
                  updatedAt: now,
                }
              : task
          )
        );
        appendActivity('task_updated', 'Updated task', `${payload.title} (${subjName})`);
        showToast('Task updated successfully.');
      } else {
        const newTask: StudyTask = {
          id: generateId('task'),
          title: payload.title,
          subjectId: payload.subjectId,
          description: payload.description,
          priority: payload.priority,
          dueDate: payload.dueDate,
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        setTasks((prev) => [newTask, ...prev]);
        appendActivity('task_created', 'Added new task', `${payload.title} (${subjName})`);
        showToast('New study task created.');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
    },
    [subjects, appendActivity, showToast]
  );

  const handleToggleTask = useCallback(
    (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;

      const nextCompleted = !target.completed;
      const now = new Date().toISOString();
      const subjName =
        subjects.find((s) => s.id === target.subjectId)?.name || 'Subject';

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? {
                ...task,
                completed: nextCompleted,
                completedAt: nextCompleted ? now : null,
                updatedAt: now,
              }
            : task
        )
      );

      if (nextCompleted) {
        appendActivity('task_completed', 'Completed task', `${target.title} (${subjName})`);
        showToast('Task marked as completed.');
      } else {
        appendActivity('task_reopened', 'Reopened task', `${target.title} (${subjName})`);
        showToast('Task moved back to pending.', 'info');
      }
    },
    [tasks, subjects, appendActivity, showToast]
  );

  const requestDeleteTask = useCallback((task: StudyTask) => {
    setConfirmState({ kind: 'delete_task', task });
  }, []);

  // Subject CRUD Handlers
  const openNewSubjectModal = useCallback(() => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  }, []);

  const openEditSubjectModal = useCallback((subject: Subject) => {
    setEditingSubject(subject);
    setSubjectModalOpen(true);
  }, []);

  const handleSaveSubject = useCallback(
    (name: string, color: string, subjectId?: string) => {
      if (subjectId) {
        setSubjects((prev) =>
          prev.map((s) => (s.id === subjectId ? { ...s, name, color } : s))
        );
        appendActivity('subject_updated', 'Renamed subject', name);
        showToast('Subject updated.');
      } else {
        const newSubject: Subject = {
          id: generateId('subj'),
          name,
          color,
          createdAt: new Date().toISOString(),
        };
        setSubjects((prev) => [...prev, newSubject]);
        appendActivity('subject_created', 'Added subject', name);
        showToast(`Subject "${name}" added.`);
      }
      setSubjectModalOpen(false);
      setEditingSubject(null);
    },
    [appendActivity, showToast]
  );

  const requestDeleteSubject = useCallback(
    (subject: Subject) => {
      const taskCount = tasks.filter((t) => t.subjectId === subject.id).length;
      setConfirmState({ kind: 'delete_subject', subject, taskCount });
    },
    [tasks]
  );

  // Settings & Data Management
  const handleUpdateSettings = useCallback(
    (next: StudentSettings) => {
      setSettings(next);
      showToast('Settings saved.');
    },
    [showToast]
  );

  const handleExportData = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'StudyFlow – Smart Study Planner',
      settings,
      subjects,
      tasks,
      activities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `studyflow-backup-${getLocalTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Study data exported as JSON.');
  }, [settings, subjects, tasks, activities, showToast]);

  const handleConfirmAction = useCallback(() => {
    if (!confirmState) return;

    if (confirmState.kind === 'delete_task') {
      const { task } = confirmState;
      const subjName =
        subjects.find((s) => s.id === task.subjectId)?.name || 'Subject';
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      appendActivity('task_deleted', 'Deleted task', `${task.title} (${subjName})`);
      showToast('Task deleted.', 'info');
    } else if (confirmState.kind === 'delete_subject') {
      const { subject, taskCount } = confirmState;
      setSubjects((prev) => prev.filter((s) => s.id !== subject.id));
      setTasks((prev) => prev.filter((t) => t.subjectId !== subject.id));
      if (tasksSubjectFilter === subject.id) {
        setTasksSubjectFilter('all');
      }
      appendActivity(
        'subject_deleted',
        'Deleted subject',
        taskCount > 0 ? `${subject.name} and ${taskCount} tasks` : subject.name
      );
      showToast(`Subject "${subject.name}" deleted.`, 'info');
    } else if (confirmState.kind === 'restore_sample') {
      setSubjects(createSampleSubjects());
      setTasks(createSampleTasks());
      setActivities(createSampleActivities());
      setTasksSubjectFilter('all');
      showToast('Sample study data restored.');
    } else if (confirmState.kind === 'clear_all') {
      setSubjects([]);
      setTasks([]);
      setActivities([]);
      setSettings(DEFAULT_SETTINGS);
      setTasksSubjectFilter('all');
      showToast('All study data cleared.', 'info');
    }

    setConfirmState(null);
  }, [confirmState, subjects, tasksSubjectFilter, appendActivity, showToast]);

  const pendingTaskCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );

  const confirmDialogProps = useMemo(() => {
    if (!confirmState) return null;
    switch (confirmState.kind) {
      case 'delete_task':
        return {
          title: 'Delete Task',
          message: `Are you sure you want to delete "${confirmState.task.title}"? This action cannot be undone.`,
          confirmLabel: 'Delete Task',
          variant: 'danger' as const,
        };
      case 'delete_subject':
        return {
          title: 'Delete Subject',
          message:
            confirmState.taskCount > 0
              ? `Deleting "${confirmState.subject.name}" will also permanently remove its ${confirmState.taskCount} associated ${confirmState.taskCount === 1 ? 'task' : 'tasks'}. Continue?`
              : `Are you sure you want to delete "${confirmState.subject.name}"?`,
          confirmLabel: 'Delete Subject',
          variant: 'danger' as const,
        };
      case 'restore_sample':
        return {
          title: 'Restore Sample Data',
          message:
            'This will replace your current tasks and subjects with the starter college coursework dataset. Continue?',
          confirmLabel: 'Restore Samples',
          variant: 'primary' as const,
        };
      case 'clear_all':
        return {
          title: 'Clear All Study Data',
          message:
            'This will permanently remove all subjects, tasks, and recent activities from LocalStorage. Continue?',
          confirmLabel: 'Clear Everything',
          variant: 'danger' as const,
        };
    }
  }, [confirmState]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        pendingTaskCount={pendingTaskCount}
        subjectCount={subjects.length}
        settings={settings}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectSection={(sec) => handleNavigate(sec)}
      />

      <div className="lg:pl-64">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden font-medium text-slate-400 sm:inline">StudyFlow</span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-slate-900">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openNewTaskModal}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Plus className="h-3.5 w-3.5" />
              New Task
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              subjects={subjects}
              activities={activities}
              settings={settings}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTaskModal}
              onOpenNewTask={openNewTaskModal}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksView
              tasks={tasks}
              subjects={subjects}
              subjectFilter={tasksSubjectFilter}
              onSubjectFilterChange={setTasksSubjectFilter}
              onOpenNewTask={openNewTaskModal}
              onEditTask={openEditTaskModal}
              onDeleteTask={requestDeleteTask}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeSection === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              onOpenNewSubject={openNewSubjectModal}
              onEditSubject={openEditSubjectModal}
              onDeleteSubject={requestDeleteSubject}
              onViewSubjectTasks={(subjectId) => handleNavigate('tasks', subjectId)}
            />
          )}

          {activeSection === 'progress' && (
            <ProgressView
              tasks={tasks}
              subjects={subjects}
              onOpenNewTask={openNewTaskModal}
              onNavigateToSubjectTasks={(subjectId) => handleNavigate('tasks', subjectId)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              totalTasks={tasks.length}
              totalSubjects={subjects.length}
              onUpdateSettings={handleUpdateSettings}
              onExportData={handleExportData}
              onRequestRestoreSample={() => setConfirmState({ kind: 'restore_sample' })}
              onRequestClearAll={() => setConfirmState({ kind: 'clear_all' })}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        subjects={subjects}
        defaultPriority={settings.defaultPriority}
        preselectedSubjectId={tasksSubjectFilter !== 'all' ? tasksSubjectFilter : undefined}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        onOpenCreateSubject={openNewSubjectModal}
      />

      <SubjectModal
        isOpen={subjectModalOpen}
        editingSubject={editingSubject}
        existingSubjects={subjects}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        title={confirmDialogProps?.title || ''}
        message={confirmDialogProps?.message || ''}
        confirmLabel={confirmDialogProps?.confirmLabel}
        variant={confirmDialogProps?.variant}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
