import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BackIcon } from './icons';

interface AppHeaderProps {
  title: string;
  /** One line under the title, e.g. "Fresh · 60L planted". */
  subtitle?: ReactNode;
  /** Where the back arrow goes; omit for no back arrow. */
  backTo?: string;
  actions?: ReactNode;
}

/** Bubbles drawn in the header's top-right corner: [right, top, size] in px. */
const BUBBLES = [
  [40, 22, 18],
  [64, 4, 10],
  [28, 58, 12],
];

/** The "deep sea" header: a water gradient band whose bottom edge is a wave. */
export default function AppHeader({ title, subtitle, backTo, actions }: AppHeaderProps) {
  return (
    <header className="relative overflow-hidden bg-sea pb-9 pt-[env(safe-area-inset-top)] text-white">
      {BUBBLES.map(([right, top, size]) => (
        <span
          key={`${right}-${top}`}
          aria-hidden
          className="absolute rounded-full border-2 border-cyan-200/50"
          style={{ right, top: `calc(env(safe-area-inset-top) + ${top + 8}px)`, width: size, height: size }}
        />
      ))}

      <div className="relative mx-auto max-w-2xl px-4">
        <div className="flex h-12 items-center justify-between">
          {backTo ? (
            <Link to={backTo} aria-label="Back" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10">
              <BackIcon />
            </Link>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1">{actions}</div>
        </div>
        <h1 className="truncate text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 truncate text-sm text-cyan-100">{subtitle}</p>}
      </div>

      <svg aria-hidden className="absolute -bottom-px left-0 h-8 w-full" viewBox="0 0 360 30" preserveAspectRatio="none">
        <path d="M0 18 C 60 0, 120 34, 180 16 S 300 0, 360 14 L 360 30 L 0 30 Z" className="fill-page" />
      </svg>
    </header>
  );
}

/** Round icon button for the header's actions (white, on the gradient). */
export function HeaderButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10">
      {children}
    </button>
  );
}
