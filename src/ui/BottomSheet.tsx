import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { pushBackHandler } from './backButton';

interface BottomSheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** A panel that slides up from the bottom of the screen, like Android's modal bottom sheets. On wide screens it's a centred dialog. */
export default function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  // A ref so the effects below don't re-run when the parent passes a new function each render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const close = () => onCloseRef.current();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    const removeBackHandler = pushBackHandler(close);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // stop the page behind from scrolling
    return () => {
      window.removeEventListener('keydown', onKey);
      removeBackHandler();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative max-h-[90vh] w-full max-w-lg animate-slide-up overflow-y-auto rounded-t-3xl bg-surface px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-xl sm:animate-fade-in sm:rounded-3xl sm:pb-6"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-line-strong sm:hidden" />
        <h2 className="mb-4 text-lg font-semibold text-ink">{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
