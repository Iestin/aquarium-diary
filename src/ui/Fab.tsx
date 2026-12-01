import { PlusIcon } from './icons';

/** Floating action button, bottom-right. Pages using it need bottom padding (pb-28) so it doesn't cover content. */
export default function Fab({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-20 flex items-center gap-2 rounded-2xl bg-sea-button px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_rgb(37_99_235/0.35)] active:scale-95"
    >
      <PlusIcon /> {label}
    </button>
  );
}
