import { useEffect, useRef } from 'react';
import { pushBackHandler } from '@/ui/backButton';

interface DeleteConfirmDialogProps {
  tankName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmDialog({ tankName, onConfirm, onCancel }: DeleteConfirmDialogProps) {
  // A ref so the effect doesn't re-run when the parent passes a new function each render.
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  // Escape and Android's Back cancel the dialog instead of leaving the page behind it.
  useEffect(() => {
    const cancel = () => onCancelRef.current();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cancel();
    window.addEventListener('keydown', onKey);
    const removeBackHandler = pushBackHandler(cancel);
    return () => {
      window.removeEventListener('keydown', onKey);
      removeBackHandler();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="alertdialog" aria-modal="true" aria-label="Delete tank">
      <div className="w-full max-w-sm rounded-3xl bg-surface p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-ink">Delete tank</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Are you sure you want to delete <span className="font-medium">{tankName}</span> and everything logged for it? This
          cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-xl border border-line-strong px-4 py-2 text-sm font-medium text-ink-soft hover:bg-surface-muted">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
