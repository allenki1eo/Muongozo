export function MuongozoLogo({
  size = 32,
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
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11.25"
        fill="#10162b"
        stroke="#2a3148"
        strokeWidth="1.5"
      />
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
