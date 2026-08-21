export function TramMark({ className = "h-6 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path d="M32 2v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22 2h20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect
        x="8"
        y="8"
        width="48"
        height="22"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M12 14h12v6H12zM28 14h10v6H28zM42 14h10v6H42z" fill="currentColor" opacity="0.45" />
      <circle cx="19" cy="34" r="3.2" stroke="currentColor" strokeWidth="2" />
      <circle cx="45" cy="34" r="3.2" stroke="currentColor" strokeWidth="2" />
      <path d="M2 38h60" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
