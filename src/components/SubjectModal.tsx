import { useEffect, useState, FormEvent } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Subject } from '../types/studyflow';
import { SUBJECT_PALETTE } from '../utils/storage';

interface SubjectModalProps {
  isOpen: boolean;
  editingSubject: Subject | null;
  existingSubjects: Subject[];
  onClose: () => void;
  onSave: (name: string, color: string, subjectId?: string) => void;
}

export function SubjectModal({
  isOpen,
  editingSubject,
  existingSubjects,
  onClose,
  onSave,
}: SubjectModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(SUBJECT_PALETTE[0].hex);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setColor(editingSubject.color);
    } else {
      setName('');
      const nextPalette = SUBJECT_PALETTE[existingSubjects.length % SUBJECT_PALETTE.length];
      setColor(nextPalette.hex);
    }
    setError(null);
  }, [isOpen, editingSubject, existingSubjects.length]);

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
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a subject name.');
      return;
    }

    const duplicate = existingSubjects.some(
      (s) =>
        s.name.toLowerCase() === trimmed.toLowerCase() &&
        s.id !== editingSubject?.id
    );
    if (duplicate) {
      setError('A subject with this name already exists.');
      return;
    }

    onSave(trimmed, color, editingSubject?.id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-modal-title"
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
            className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 id="subject-modal-title" className="text-lg font-semibold text-slate-900">
                  {editingSubject ? 'Edit Subject' : 'Add Subject'}
                </h2>
                <p className="text-xs text-slate-500">
                  {editingSubject
                    ? 'Rename this course or update its color marker.'
                    : 'Organize coursework and assignments by academic subject.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close subject modal"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
              <div>
                <label
                  htmlFor="subject-name-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  Subject Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="subject-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g., Operating Systems"
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    error
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                  }`}
                />
                {error && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {error}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700">Color Identifier</span>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  {SUBJECT_PALETTE.map((swatch) => {
                    const selected = color === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => setColor(swatch.hex)}
                        title={swatch.name}
                        aria-label={`Select ${swatch.name}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                          selected ? 'scale-105 ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        {selected && <Check className="h-4 w-4 text-white" />}
                      </button>
                    );
                  })}
                </div>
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
                  {editingSubject ? 'Save Subject' : 'Add Subject'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
