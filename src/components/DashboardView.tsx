import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  FolderPlus,
  Plus,
  RotateCcw,
  Trash2,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { ActivityLog, NavSection, StudentSettings, StudyTask, Subject } from '../types/studyflow';
import {
  calculateCompletionRate,
  formatDueDateLabel,
  formatFullDateDisplay,
  formatRelativeTimestamp,
  getGreetingByTime,
  isDueToday,
  isTaskOverdue,
  priorityWeight,
} from '../utils/dateHelpers';

interface DashboardViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  activities: ActivityLog[];
  settings: StudentSettings;
  onToggleTask: (taskId: string) => void;
  onEditTask: (task: StudyTask) => void;
  onOpenNewTask: () => void;
  onNavigate: (section: NavSection, subjectFilterId?: string) => void;
}

export function DashboardView({
  tasks,
  subjects,
  activities,
  settings,
  onToggleTask,
  onEditTask,
  onOpenNewTask,
  onNavigate,
}: DashboardViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionPct = calculateCompletionRate(completedTasks, totalTasks);
  const overdueCount = tasks.filter((t) => isTaskOverdue(t)).length;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const upcomingTasks = [...tasks]
    .filter((t) => (settings.showCompletedInUpcoming ? true : !t.completed))
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      return priorityWeight(b.priority) - priorityWeight(a.priority);
    })
    .slice(0, 6);

  const recentActivities = activities.slice(0, 7);

  const firstName = settings.studentName.trim().split(' ')[0] || 'Student';

  const getActivityIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'task_completed':
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case 'task_reopened':
        return <RotateCcw className="h-4 w-4 text-amber-600" />;
      case 'task_created':
        return <Plus className="h-4 w-4 text-blue-600" />;
      case 'task_updated':
        return <Edit3 className="h-4 w-4 text-slate-600" />;
      case 'task_deleted':
      case 'subject_deleted':
        return <Trash2 className="h-4 w-4 text-red-600" />;
      case 'subject_created':
      case 'subject_updated':
        return <FolderPlus className="h-4 w-4 text-indigo-600" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="rounded-xl border border-slate-200 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-800 px-6 py-6 text-white shadow-sm sm:px-8 sm:py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide text-slate-300">
              {formatFullDateDisplay()} · {settings.semester}
            </p>
            <h1 className="text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {getGreetingByTime()}, {firstName}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              {totalTasks === 0
                ? 'Your study planner is ready. Add a subject and create your first assignment to start tracking academic progress.'
                : pendingTasks === 0
                  ? `All ${totalTasks} scheduled tasks are complete. Add upcoming coursework or review your progress analytics.`
                  : `You have ${pendingTasks} pending ${pendingTasks === 1 ? 'task' : 'tasks'}${
                      overdueCount > 0 ? ` (${overdueCount} overdue)` : ''
                    } across ${subjects.length} ${subjects.length === 1 ? 'subject' : 'subjects'}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
            >
              <Plus className="h-4 w-4" />
              Add Study Task
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              View All Tasks
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Real KPI Strip */}
      <section aria-label="Study Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Total Tasks</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="tabular-nums text-3xl font-semibold tracking-tight text-slate-900">
              {totalTasks}
            </span>
            <span className="text-xs text-slate-500">
              {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Completed Tasks</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="tabular-nums text-3xl font-semibold tracking-tight text-emerald-700">
              {completedTasks}
            </span>
            <span className="text-xs font-medium text-emerald-700">Finished</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Pending Tasks</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="tabular-nums text-3xl font-semibold tracking-tight text-slate-900">
              {pendingTasks}
            </span>
            <span
              className={`text-xs font-medium ${
                overdueCount > 0 ? 'text-red-600' : 'text-amber-700'
              }`}
            >
              {overdueCount > 0 ? `${overdueCount} overdue` : 'Active queue'}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">Overall Completion</p>
            <span className="tabular-nums font-mono text-xs font-medium text-slate-500">
              {completedTasks}/{totalTasks}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="tabular-nums text-3xl font-semibold tracking-tight text-navy-900">
              {completionPct}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-navy-900 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main 2-Column Content: Upcoming Deadlines + Recent Activities */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Deadlines */}
        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
              <p className="text-xs text-slate-500">
                Sorted by nearest due date and priority
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              Manage tasks
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <CalendarClock className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                No upcoming deadlines
              </h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                {totalTasks === 0
                  ? 'Create your first study task to see upcoming deadlines here.'
                  : 'All your tasks are completed. Great work staying ahead.'}
              </p>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="mt-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-navy-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingTasks.map((task) => {
                const subject = subjectMap.get(task.subjectId);
                const overdue = isTaskOverdue(task);
                const dueToday = !task.completed && isDueToday(task.dueDate);

                return (
                  <li
                    key={task.id}
                    className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-slate-50/80"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" as pending`
                          : `Mark "${task.title}" as completed`
                      }
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        task.completed
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white hover:border-navy-900'
                      }`}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </button>

                    <div
                      onClick={() => onEditTask(task)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onEditTask(task);
                        }
                      }}
                      className="min-w-0 flex-1 cursor-pointer focus-visible:outline-none"
                    >
                      <p
                        className={`truncate text-sm font-medium ${
                          task.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-xs shrink-0"
                            style={{ backgroundColor: subject?.color || '#64748B' }}
                          />
                          <span className="truncate max-w-[160px]">
                            {subject?.name || 'Unassigned'}
                          </span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-medium ${
                            task.priority === 'High'
                              ? 'text-red-700'
                              : task.priority === 'Medium'
                                ? 'text-amber-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {task.priority} priority
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs font-medium tabular-nums ${
                          overdue
                            ? 'text-red-600'
                            : dueToday
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {overdue && <AlertCircle className="h-3.5 w-3.5" />}
                        {!overdue && dueToday && <Clock className="h-3.5 w-3.5" />}
                        {overdue
                          ? `Overdue · ${formatDueDateLabel(task.dueDate)}`
                          : formatDueDateLabel(task.dueDate)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Recent Activities */}
        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Activities</h2>
              <p className="text-xs text-slate-500">Latest updates across tasks and subjects</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              Progress
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentActivities.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <Clock className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">No recent activity</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Your study actions—creating, editing, or completing tasks—will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentActivities.map((activity) => (
                <li key={activity.id} className="flex items-start gap-3.5 px-6 py-3.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-50 border border-slate-100">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{activity.title}</p>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400 tabular-nums">
                        {formatRelativeTimestamp(activity.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                      {activity.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Subject Snapshot Strip */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Subject Progress</h2>
            <p className="text-xs text-slate-500">
              Click any subject to filter its assignments
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700"
          >
            All subjects
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {subjects.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-slate-600">No subjects added yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
            >
              Add Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 sm:gap-px sm:bg-slate-100 lg:grid-cols-3">
            {subjects.map((subj) => {
              const subjTasks = tasks.filter((t) => t.subjectId === subj.id);
              const subjDone = subjTasks.filter((t) => t.completed).length;
              const subjPct = calculateCompletionRate(subjDone, subjTasks.length);

              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => onNavigate('tasks', subj.id)}
                  className="flex flex-col justify-between bg-white p-5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: subj.color }}
                      />
                      <span className="truncate">{subj.name}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs font-medium text-slate-500 tabular-nums">
                      {subjPct}%
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${subjPct}%`,
                          backgroundColor: subj.color,
                        }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {subjDone} of {subjTasks.length}{' '}
                      {subjTasks.length === 1 ? 'task' : 'tasks'} completed
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
