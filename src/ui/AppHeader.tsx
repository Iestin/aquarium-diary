import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BackIcon } from './icons';

interface AppHeaderProps {
  title: string;
  /** Where the back arrow goes; omit for no back arrow. */
  backTo?: string;
  actions?: ReactNode;
}

export default function AppHeader({ title, backTo, actions }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-1 px-2">
        {backTo ? (
          <Link to={backTo} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-surface-muted">
            <BackIcon />
          </Link>
        ) : (
          <span className="w-2" />
        )}
        <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-ink">{title}</h1>
        <div className="flex items-center gap-1">{actions}</div>
      </div>
    </header>
  );
}

/** Round icon button for the header's actions. */
export function HeaderButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-surface-muted">
      {children}
    </button>
  );
}
