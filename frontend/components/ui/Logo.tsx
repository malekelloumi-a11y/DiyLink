export function Logo({ size = 22 }: { size?: number }) {
  const height = Math.round(size * (30 / 24));
  return (
    <div className="logo">
      <svg width={size} height={height} viewBox="0 0 24 30" aria-hidden="true">
        <path
          d="M12 1c6 7.5 11 13 11 18.5A11 11 0 0 1 1 19.5C1 14 6 8.5 12 1z"
          fill="#DF6630"
        />
        <path
          d="M5 19.5h4l1.6-3.5 2.3 7 1.8-3.5H19"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        Diy<span className="k">Link</span>
      </span>
    </div>
  );
}
