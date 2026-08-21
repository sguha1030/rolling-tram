export function CapacityMeter({
  remaining,
  capacity,
  className = "",
}: {
  remaining: number;
  capacity: number;
  className?: string;
}) {
  const pct = capacity > 0 ? Math.round((remaining / capacity) * 100) : 0;
  const low = remaining > 0 && remaining <= Math.max(3, capacity * 0.2);
  return (
    <div className={className}>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-tram-green/10">
        <div
          className={`h-full rounded-full transition-all ${
            remaining === 0 ? "bg-tram-chilli" : low ? "bg-tram-brass" : "bg-tram-moss"
          }`}
          style={{ width: `${Math.max(pct, remaining === 0 ? 100 : 6)}%` }}
        />
      </div>
      <p
        className={`mt-1 text-[11px] font-semibold ${
          remaining === 0
            ? "text-tram-chilli"
            : low
              ? "text-tram-brass"
              : "text-tram-green/70"
        }`}
      >
        {remaining === 0
          ? "Sold out — next tram Sunday"
          : `${remaining} boxes remaining today`}
      </p>
    </div>
  );
}
