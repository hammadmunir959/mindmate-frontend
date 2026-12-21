export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="25" height="25" rx="7" fill="var(--sage)" />
      <path
        d="M7 16.5c2-4 3.5-4 5.2 0s3.4 4 5.3-3c1-3.2 2.2-2.2 3.5 1"
        stroke="var(--on-sage)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

