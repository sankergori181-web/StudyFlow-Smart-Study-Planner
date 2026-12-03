import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Download, RotateCcw, Trash2, Save } from 'lucide-react';
import { StudentSettings, TaskPriority } from '../types/studyflow';

interface SettingsViewProps {
  settings: StudentSettings;
  totalTasks: number;
  totalSubjects: number;
  onUpdateSettings: (next: StudentSettings) => void;
  onExportData: () => void;
  onRequestRestoreSample: () => void;
  onRequestClearAll: () => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function SettingsView({
  settings,
  totalTasks,
  totalSubjects,
  onUpdateSettings,
  onExportData,
  onRequestRestoreSample,
  onRequestClearAll,
}: SettingsViewProps) {
  const [studentName, setStudentName] = useState(settings.studentName);
  const [academicProgram, setAcademicProgram] = useState(settings.academicProgram);
  const [semester, setSemester] = useState(settings.semester);
  const [defaultPriority, setDefaultPriority] = useState<TaskPriority>(settings.defaultPriority);
  const [showCompletedInUpcoming, setShowCompletedInUpcoming] = useState(
    settings.showCompletedInUpcoming
  );
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    setStudentName(settings.studentName);
    setAcademicProgram(settings.academicProgram);
    setSemester(settings.semester);
    setDefaultPriority(settings.defaultPriority);
    setShowCompletedInUpcoming(settings.showCompletedInUpcoming);
  }, [settings]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setNameError('Please enter your name.');
      return;
    }

    onUpdateSettings({
      studentName: studentName.trim(),
      academicProgram: academicProgram.trim() || 'Undergraduate Studies',
      semester: semester.trim() || 'Current Semester',
      defaultPriority,
      showCompletedInUpcoming,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Customize your academic profile, planner defaults, and local browser storage.
        </p>
      </div>

      {/* Student Profile & Preferences Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100"
        noValidate
      >
        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Student Profile</h2>
            <p className="text-xs text-slate-500">
              Displayed on your dashboard greeting and sidebar card.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="settings-student-name"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="settings-student-name"
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="e.g., Jordan Lee"
                className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                }`}
              />
              {nameError && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="settings-program"
                className="block text-sm font-medium text-slate-700"
              >
                Academic Program / Major
              </label>
              <input
                id="settings-program"
                type="text"
                value={academicProgram}
                onChange={(e) => setAcademicProgram(e.target.value)}
                placeholder="e.g., B.S. Computer Science"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="settings-semester"
                className="block text-sm font-medium text-slate-700"
              >
                Current Term / Semester
              </label>
              <input
                id="settings-semester"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g., Fall Semester"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Planner Preferences</h2>
            <p className="text-xs text-slate-500">
              Defaults applied when adding tasks and viewing your dashboard.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800">Default Task Priority</p>
              <p className="text-xs text-slate-500">
                Pre-selected priority level when creating new tasks.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 sm:self-auto">
              {PRIORITIES.map((level) => {
                const active = defaultPriority === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDefaultPriority(level)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Show completed tasks in Upcoming Deadlines
              </p>
              <p className="text-xs text-slate-500">
                Keep recently finished items visible in the Dashboard deadlines panel.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showCompletedInUpcoming}
              onClick={() => setShowCompletedInUpcoming((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                showCompletedInUpcoming ? 'bg-navy-900' : 'bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showCompletedInUpcoming ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end bg-slate-50/70 px-6 py-4 rounded-b-xl">
          <button
            type="submit"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>

      {/* LocalStorage Data Management */}
      <section className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
        <div className="p-6">
          <h2 className="text-base font-semibold text-slate-900">Data & Local Storage</h2>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Currently storing {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} and{' '}
            {totalSubjects} {totalSubjects === 1 ? 'subject' : 'subjects'} in your browser.
          </p>
        </div>

        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-800">Export Study Backup</p>
            <p className="text-xs text-slate-500">
              Download all your subjects, tasks, and activity history as a JSON file.
            </p>
          </div>
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>
        </div>

        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-800">Restore Sample Study Data</p>
            <p className="text-xs text-slate-500">
              Replace current tasks and subjects with the starter college coursework dataset.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestRestoreSample}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Restore Samples
          </button>
        </div>

        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-red-700">Clear All Study Data</p>
            <p className="text-xs text-slate-500">
              Remove every task, subject, and activity log from LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestClearAll}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </button>
        </div>
      </section>
    </div>
  );
}
