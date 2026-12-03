import { useEffect, useState, FormEvent } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { StudyTask, Subject, TaskPriority } from '../types/studyflow';
import { getLocalTodayISO } from '../utils/dateHelpers';

export interface TaskFormPayload {
  title: string;
  subjectId: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
}

interface TaskModalProps {
  isOpen: boolean;
  editingTask: StudyTask | null;
  subjects: Subject[];
  defaultPriority: TaskPriority;
  preselectedSubjectId?: string;
  onClose: () => void;
  onSave: (payload: TaskFormPayload, taskId?: string) => void;
  onOpenCreateSubject?: () => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function TaskModal({
  isOpen,
  editingTask,
  subjects,
  defaultPriority,
  preselectedSubjectId,
  onClose,
  onSave,
  onOpenCreateSubject,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [dueDate, setDueDate] = useState(getLocalTodayISO());
  const [errors, setErrors] = useState<{ title?: string; subjectId?: string; dueDate?: string }>(
    {}
  );

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setSubjectId(editingTask.subjectId);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
    } else {
      setTitle('');
      const initialSubj =
        preselectedSubjectId && subjects.some((s) => s.id === preselectedSubjectId)
          ? preselectedSubjectId
          : subjects[0]?.id || '';
      setSubjectId(initialSubj);
      setDescription('');
      setPriority(defaultPriority);
      setDueDate(getLocalTodayISO());
    }
    setErrors({});
  }, [isOpen, editingTask, subjects, defaultPriority, preselectedSubjectId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; subjectId?: string; dueDate?: string } = {};

    if (!title.trim()) {
      nextErrors.title = 'Please enter a task title.';
    }
    if (!subjectId) {
      nextErrors.subjectId = 'Please select a subject.';
    }
    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave(
      {
        title: title.trim(),
        subjectId,
        description: description.trim(),
        priority,
        dueDate,
      },
      editingTask?.id
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 id="task-modal-title" className="text-lg font-semibold text-slate-900">
                  {editingTask ? 'Edit Study Task' : 'New Study Task'}
                </h2>
                <p className="text-xs text-slate-500">
                  {editingTask
                    ? 'Update assignment details, priority, or deadline.'
                    : 'Schedule an assignment, lab, or exam review session.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close task modal"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
              <div>
                <label
                  htmlFor="task-title-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  Task Title <span className="text-red-600">*</span>
                </label>
                <input
                  id="task-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  placeholder="e.g., Complete Calculus Integration Worksheet"
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.title
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                  }`}
                />
                {errors.title && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="task-subject-select"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Subject <span className="text-red-600">*</span>
                    </label>
                    {subjects.length === 0 && onOpenCreateSubject && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCreateSubject();
                        }}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        + Add subject
                      </button>
                    )}
                  </div>
                  <select
                    id="task-subject-select"
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      if (errors.subjectId)
                        setErrors((prev) => ({ ...prev, subjectId: undefined }));
                    }}
                    disabled={subjects.length === 0}
                    className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-400 ${
                      errors.subjectId
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                    }`}
                  >
                    {subjects.length === 0 ? (
                      <option value="">No subjects created yet</option>
                    ) : (
                      subjects.map((subj) => (
                        <option key={subj.id} value={subj.id}>
                          {subj.name}
                        </option>
                      ))
                    )}
                  </select>
                  {errors.subjectId && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.subjectId}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="task-due-date"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Due Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="task-due-date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
                    }}
                    className={`mt-1.5 w-full rounded-lg border px-3 py-2.5 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.dueDate
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                    }`}
                  />
                  {errors.dueDate && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.dueDate}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700">Priority Level</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1">
                  {PRIORITIES.map((level) => {
                    const active = priority === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          active
                            ? level === 'High'
                              ? 'bg-white text-red-700 shadow-sm'
                              : level === 'Medium'
                                ? 'bg-white text-amber-700 shadow-sm'
                                : 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Description <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="task-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add chapter references, submission requirements, or study notes..."
                  className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="whitespace-nowrap shrink-0 rounded-lg bg-navy-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
