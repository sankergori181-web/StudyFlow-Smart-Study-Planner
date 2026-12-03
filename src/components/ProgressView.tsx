import { useMemo } from 'react';
import { BarChart3, Plus, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { StudyTask, Subject, TaskPriority } from '../types/studyflow';
import {
  addDaysISO,
  calculateCompletionRate,
  getLocalTodayISO,
  isTaskOverdue,
} from '../utils/dateHelpers';

interface ProgressViewProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onOpenNewTask: () => void;
  onNavigateToSubjectTasks: (subjectId: string) => void;
}

export function ProgressView({
  tasks,
  subjects,
  onOpenNewTask,
  onNavigateToSubjectTasks,
}: ProgressViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t)).length;
  const onTrackPending = totalTasks - completedTasks - overdueTasks;
  const pendingTasks = totalTasks - completedTasks;
  const completionPct = calculateCompletionRate(completedTasks, totalTasks);

  // Donut Chart geometry
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const completedArc = totalTasks > 0 ? (completedTasks / totalTasks) * circumference : 0;
  const overdueArc = totalTasks > 0 ? (overdueTasks / totalTasks) * circumference : 0;
  const onTrackArc = totalTasks > 0 ? (onTrackPending / totalTasks) * circumference : 0;

  const subjectStats = useMemo(() => {
    return subjects
      .map((subj) => {
        const list = tasks.filter((t) => t.subjectId === subj.id);
        const done = list.filter((t) => t.completed).length;
        const pct = calculateCompletionRate(done, list.length);
        return {
          subject: subj,
          total: list.length,
          completed: done,
          pending: list.length - done,
          pct,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [subjects, tasks]);

  const priorityStats = useMemo(() => {
    const levels: TaskPriority[] = ['High', 'Medium', 'Low'];
    return levels.map((level) => {
      const list = tasks.filter((t) => t.priority === level);
      const done = list.filter((t) => t.completed).length;
      return {
        level,
        total: list.length,
        completed: done,
        pending: list.length - done,
        pct: calculateCompletionRate(done, list.length),
      };
    });
  }, [tasks]);

  const upcoming7Days = useMemo(() => {
    const today = getLocalTodayISO();
    const days = Array.from({ length: 7 }, (_, idx) => {
      const iso = addDaysISO(today, idx);
      const [y, m, d] = iso.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const dayLabel =
        idx === 0
          ? 'Today'
          : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
      const dateShort = dateObj.toLocaleDateString('en-US', {
        month: 'numeric',
        day: 'numeric',
      });
      const dayTasks = tasks.filter((t) => t.dueDate === iso);
      const pending = dayTasks.filter((t) => !t.completed).length;
      const done = dayTasks.filter((t) => t.completed).length;
      return { iso, dayLabel, dateShort, total: dayTasks.length, pending, done };
    });
    const maxCount = Math.max(1, ...days.map((d) => d.total));
    return { days, maxCount };
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Academic Progress
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Visual breakdown of completed assignments, pending workload, and subject pace.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Completion Rate</span>
            <CheckCircle2 className="h-4 w-4 text-navy-900" />
          </div>
          <p className="mt-2 tabular-nums text-3xl font-semibold text-navy-900">
            {completionPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {completedTasks} of {totalTasks} tasks
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Completed Tasks</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 tabular-nums text-3xl font-semibold text-emerald-700">
            {completedTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500">Submitted & finished</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pending Tasks</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 tabular-nums text-3xl font-semibold text-slate-900">
            {pendingTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {onTrackPending} on schedule
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Overdue Tasks</span>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </div>
          <p
            className={`mt-2 tabular-nums text-3xl font-semibold ${
              overdueTasks > 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {overdueTasks}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {overdueTasks > 0 ? 'Requires immediate focus' : 'Zero overdue items'}
          </p>
        </div>
      </div>

      {totalTasks === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No progress data available yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Create tasks and mark assignments complete to visualize your study performance and subject breakdown.
          </p>
          <button
            type="button"
            onClick={onOpenNewTask}
            className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-4 w-4" />
            Create First Task
          </button>
        </div>
      ) : (
        <>
          {/* Charts Row 1: Overall Donut + Subject Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Radial Progress Donut Chart */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="text-base font-semibold text-slate-900">Task Status Overview</h2>
              <p className="text-xs text-slate-500">
                Real-time distribution across all scheduled tasks
              </p>

              <div className="mt-6 flex flex-col items-center justify-center gap-6 sm:flex-row lg:flex-col xl:flex-row">
                <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
                  <svg
                    viewBox="0 0 160 160"
                    className="h-full w-full -rotate-90"
                    role="img"
                    aria-label={`Overall completion ${completionPct}%`}
                  >
                    <circle
                      cx="80"
                      cy="80"
                      r={radius}
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="16"
                    />
                    {/* Completed segment */}
                    {completedArc > 0 && (
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="#059669"
                        strokeWidth="16"
                        strokeDasharray={`${completedArc} ${circumference}`}
                        strokeDashoffset={0}
                        className="transition-all duration-500"
                      />
                    )}
                    {/* On-Track Pending segment */}
                    {onTrackArc > 0 && (
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="#0B1426"
                        strokeWidth="16"
                        strokeDasharray={`${onTrackArc} ${circumference}`}
                        strokeDashoffset={-completedArc}
                        className="transition-all duration-500"
                      />
                    )}
                    {/* Overdue segment */}
                    {overdueArc > 0 && (
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="#DC2626"
                        strokeWidth="16"
                        strokeDasharray={`${overdueArc} ${circumference}`}
                        strokeDashoffset={-(completedArc + onTrackArc)}
                        className="transition-all duration-500"
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="tabular-nums text-3xl font-bold text-slate-900">
                      {completionPct}%
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">Complete</span>
                  </div>
                </div>

                <div className="w-full space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
                      Completed
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {completedTasks} ({calculateCompletionRate(completedTasks, totalTasks)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-xs bg-navy-900" />
                      Pending (On Track)
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {onTrackPending} ({calculateCompletionRate(onTrackPending, totalTasks)}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                      <span className="h-2.5 w-2.5 rounded-xs bg-red-600" />
                      Overdue
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {overdueTasks} ({calculateCompletionRate(overdueTasks, totalTasks)}%)
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Subject Completion Bar Chart */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <h2 className="text-base font-semibold text-slate-900">Completion by Subject</h2>
              <p className="text-xs text-slate-500">
                Progress across each enrolled subject
              </p>

              {subjectStats.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  No subjects configured yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {subjectStats.map(({ subject, total, completed, pct }) => (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => onNavigateToSubjectTasks(subject.id)}
                      className="block w-full text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg p-1 -m-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-slate-800 group-hover:text-blue-700">
                          <span
                            className="h-2.5 w-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: subject.color }}
                          />
                          {subject.name}
                        </span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {completed}/{total} · {pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: subject.color,
                          }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Charts Row 2: 7-Day Workload Bar Chart + Priority Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 7-Day Schedule Bar Chart */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    7-Day Deadline Schedule
                  </h2>
                  <p className="text-xs text-slate-500">
                    Tasks due today through the next six days
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-navy-900" />
                    Pending
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                    Done
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-4 h-44 pt-4">
                {upcoming7Days.days.map((day) => {
                  const pendingH =
                    day.pending > 0
                      ? Math.max(14, (day.pending / upcoming7Days.maxCount) * 112)
                      : 0;
                  const doneH =
                    day.done > 0
                      ? Math.max(14, (day.done / upcoming7Days.maxCount) * 112)
                      : 0;

                  return (
                    <div
                      key={day.iso}
                      className="flex h-full flex-col items-center justify-end gap-2"
                    >
                      <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
                        {day.total}
                      </span>
                      <div className="flex w-full max-w-[36px] flex-col-reverse items-stretch overflow-hidden rounded-md bg-slate-100 min-h-[6px]">
                        {pendingH > 0 && (
                          <div
                            title={`${day.pending} pending`}
                            className="w-full bg-navy-900 transition-all duration-300"
                            style={{ height: `${pendingH}px` }}
                          />
                        )}
                        {doneH > 0 && (
                          <div
                            title={`${day.done} completed`}
                            className="w-full bg-emerald-500 transition-all duration-300"
                            style={{ height: `${doneH}px` }}
                          />
                        )}
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-700">{day.dayLabel}</p>
                        <p className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {day.dateShort}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Priority Breakdown */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
              <h2 className="text-base font-semibold text-slate-900">Priority Breakdown</h2>
              <p className="text-xs text-slate-500">
                Completion efficiency by task urgency level
              </p>

              <div className="mt-5 divide-y divide-slate-100">
                {priorityStats.map((item) => {
                  const barColor =
                    item.level === 'High'
                      ? '#DC2626'
                      : item.level === 'Medium'
                        ? '#D97706'
                        : '#334155';
                  return (
                    <div key={item.level} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">
                          {item.level} Priority
                        </span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {item.completed} done · {item.pending} pending ({item.pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${item.pct}%`,
                            backgroundColor: barColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
