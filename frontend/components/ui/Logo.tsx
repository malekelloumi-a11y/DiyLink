export function Logo({ size = 22 }: { size?: number }) {
  const height = Math.round(size * (406 / 300));
  return (
    <div className="logo">
      <img src="/logo-icon.png" width={size} height={height} alt="" />
      <span>
        Diy<span className="k">Link</span>
      </span>
    </div>
  );
}
