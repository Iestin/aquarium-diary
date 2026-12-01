// Small inline icons (24×24, stroke = currentColor) so there's no icon library dependency.
type IconProps = { className?: string };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const BackIcon = ({ className = 'h-6 w-6' }: IconProps) => (
  <svg {...base} className={className}><path d="M15 18l-6-6 6-6" /></svg>
);
export const PlusIcon = ({ className = 'h-5 w-5' }: IconProps) => (
  <svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const PencilIcon = ({ className = 'h-5 w-5' }: IconProps) => (
  <svg {...base} className={className}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" /></svg>
);
export const ChevronRightIcon = ({ className = 'h-5 w-5' }: IconProps) => (
  <svg {...base} className={className}><path d="M9 18l6-6-6-6" /></svg>
);
