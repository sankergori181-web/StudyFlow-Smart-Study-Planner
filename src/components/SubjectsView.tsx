import { BookOpen, Edit3, Plus, Trash2, ArrowRight } from 'lucide-react';
import { StudyTask, Subject } from '../types/studyflow';
import { calculateCompletionRate, isTaskOverdue } from '../utils/dateHelpers';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onOpenNewSubject: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subject: Subject) => void;
  onViewSubjectTasks: (subjectId: string) => void;
}

export function SubjectsView({
  subjects,
  tasks,
  onOpenNewSubject,
  onEditSubject,
  onDeleteSubject,
  onViewSubjectTasks,
}: SubjectsViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Subjects</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Organize your enrolled college courses and monitor workload per subject.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewSubject}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No subjects added yet</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add your courses (such as Algorithms, Calculus, or Economics) so you can group tasks and track subject-level completion.
          </p>
          <button
            type="button"
            onClick={onOpenNewSubject}
            className="mt-5 inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
          >
            <Plus className="h-4 w-4" />
            Add First Subject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjects.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const completedCount = subjectTasks.filter((t) => t.completed).length;
            const pendingCount = subjectTasks.length - completedCount;
            const overdueCount = subjectTasks.filter((t) => isTaskOverdue(t)).length;
            const completionPct = calculateCompletionRate(completedCount, subjectTasks.length);

            return (
              <article
                key={subject.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded"
                        style={{ backgroundColor: subject.color }}
                      />
                      <h2 className="truncate text-base font-semibold text-slate-900">
                        {subject.name}
                      </h2>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditSubject(subject)}
                        aria-label={`Edit "${subject.name}"`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(subject)}
                        aria-label={`Delete "${subject.name}"`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Metrics Grid */}
                  <div className="mt-5 grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">Total</p>
                      <p className="mt-0.5 tabular-nums text-lg font-semibold text-slate-900">
                        {subjectTasks.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">Completed</p>
                      <p className="mt-0.5 tabular-nums text-lg font-semibold text-emerald-700">
                        {completedCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">Pending</p>
                      <p
                        className={`mt-0.5 tabular-nums text-lg font-semibold ${
                          overdueCount > 0 ? 'text-red-600' : 'text-slate-900'
                        }`}
                      >
                        {pendingCount}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">Completion rate</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {completionPct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${completionPct}%`,
                          backgroundColor: subject.color,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500">
                    {overdueCount > 0 ? (
                      <span className="font-medium text-red-600">
                        {overdueCount} overdue {overdueCount === 1 ? 'task' : 'tasks'}
                      </span>
                    ) : pendingCount === 0 && subjectTasks.length > 0 ? (
                      <span className="font-medium text-emerald-700">All caught up</span>
                    ) : (
                      <span>{pendingCount} remaining</span>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onViewSubjectTasks(subject.id)}
                    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    View Tasks
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
