import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
  ClipboardList,
  RotateCcw,
} from 'lucide-react';
import {
  StudyTask,
  Subject,
  TaskPriority,
  TaskSortOption,
  TaskStatusFilter,
} from '../types/studyflow';
import {
  formatDueDateLabel,
  isDueToday,
  isTaskOverdue,
  priorityWeight,
} from '../utils/dateHelpers';

interface TasksViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  subjectFilter: string;
  onSubjectFilterChange: (subjectId: string) => void;
  onOpenNewTask: () => void;
  onEditTask: (task: StudyTask) => void;
  onDeleteTask: (task: StudyTask) => void;
  onToggleTask: (taskId: string) => void;
}

export function TasksView({
  tasks,
  subjects,
  subjectFilter,
  onSubjectFilterChange,
  onOpenNewTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<TaskSortOption>('dueDate');

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (subjectFilter !== 'all' && task.subjectId !== subjectFilter) return false;
        if (statusFilter === 'pending' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (query) {
          const subjName = subjectMap.get(task.subjectId)?.name.toLowerCase() || '';
          const matches =
            task.title.toLowerCase().includes(query) ||
            task.description.toLowerCase().includes(query) ||
            subjName.includes(query);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
          return priorityWeight(b.priority) - priorityWeight(a.priority);
        }
        if (sortBy === 'priority') {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          const diff = priorityWeight(b.priority) - priorityWeight(a.priority);
          if (diff !== 0) return diff;
          return a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, subjectFilter, statusFilter, priorityFilter, searchQuery, sortBy, subjectMap]);

  const hasActiveFilters =
    subjectFilter !== 'all' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    onSubjectFilterChange('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My Tasks</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Create, filter, prioritize, and track all assignments across your courses.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search + Status Tabs */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks or subjects..."
                aria-label="Search tasks"
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Segmented Status Control */}
            <div
              role="group"
              aria-label="Filter tasks by status"
              className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto"
            >
              {(['all', 'pending', 'completed'] as TaskStatusFilter[]).map((status) => {
                const active = statusFilter === status;
                const label =
                  status === 'all' ? 'All' : status === 'pending' ? 'Pending' : 'Completed';
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject, Priority, Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => onSubjectFilterChange(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortOption)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>

        {/* Result Count + Reset */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="tabular-nums">
            Showing {filteredTasks.length} of {tasks.length}{' '}
            {tasks.length === 1 ? 'task' : 'tasks'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Tasks List / Cards Grid */}
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No study tasks yet</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add your first assignment, lab, or exam review task to start organizing your academic schedule.
          </p>
          <button
            type="button"
            onClick={onOpenNewTask}
            className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
          >
            <Plus className="h-4 w-4" />
            Create First Task
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Search className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-base font-semibold text-slate-900">
            No tasks match these filters
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try clearing your search query or adjusting the subject and status filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTasks.map((task) => {
            const subject = subjectMap.get(task.subjectId);
            const overdue = isTaskOverdue(task);
            const dueToday = !task.completed && isDueToday(task.dueDate);

            return (
              <article
                key={task.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition-all hover:shadow-sm ${
                  task.completed ? 'border-slate-200/80 bg-slate-50/50' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        task.completed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white hover:border-navy-900'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-base font-semibold leading-snug ${
                          task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </h3>

                      {/* Unboxed Metadata Line (Zero-Pill Rule) */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <span
                            className="h-2 w-2 rounded-xs shrink-0"
                            style={{ backgroundColor: subject?.color || '#64748B' }}
                          />
                          {subject?.name || 'Unassigned'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            task.priority === 'High'
                              ? 'text-red-700'
                              : task.priority === 'Medium'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {task.priority} Priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.completed ? 'Completed' : 'Pending'}</span>
                      </div>
                    </div>
                  </div>

                  {task.description && (
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        task.completed ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Card Footer: Due Date + Edit/Delete */}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div
                    className={`inline-flex items-center gap-1.5 font-mono text-xs font-medium tabular-nums ${
                      overdue
                        ? 'text-red-600'
                        : dueToday
                          ? 'text-amber-700'
                          : 'text-slate-500'
                    }`}
                  >
                    {overdue ? (
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>
                      {overdue
                        ? `Overdue (${formatDueDateLabel(task.dueDate)})`
                        : `Due ${formatDueDateLabel(task.dueDate)}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
