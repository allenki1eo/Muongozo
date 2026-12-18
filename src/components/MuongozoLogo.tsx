export function MuongozoLogo({
  size = 28,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="12" fill="#090d1c" />
      <path
        d="M7 29V10l13 13 13-13v19"
        stroke="#f4f1ea"
        strokeWidth="4.5"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="20" cy="31" r="2.5" fill="#f5b301" />
    </svg>
  );
}
