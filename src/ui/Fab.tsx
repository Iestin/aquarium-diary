import { PlusIcon } from './icons';

/** Floating action button, bottom-right. Pages using it need bottom padding (pb-28) so it doesn't cover content. */
export default function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-20 flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg hover:bg-blue-700"
    >
      <PlusIcon /> {label}
    </button>
  );
}
