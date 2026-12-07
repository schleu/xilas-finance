interface MonthSectionHeaderProps {
  label: string;
}

export function MonthSectionHeader({ label }: MonthSectionHeaderProps) {
  return (
    <div
      role="heading"
      aria-level={2}
      className="rounded-md bg-primary/10 px-3 py-1.5 text-center text-sm font-semibold tracking-wide text-primary dark:bg-primary/20"
    >
      {label}
    </div>
  );
}
