export function Barcode({ value, className = "" }: { value: string; className?: string }) {
  const bars = Array.from({ length: 44 }, (_, i) => {
    const code = value.charCodeAt(i % value.length) + i * 7;
    return (code % 3) + 1;
  });
  let x = 0;
  return (
    <svg viewBox="0 0 132 32" className={className} role="img" aria-label={`Barcode ${value}`}>
      {bars.map((w, i) => {
        const rect = (
          <rect key={i} x={x} y={0} width={w} height={32} fill="currentColor" opacity={i % 2 ? 0 : 1} />
        );
        x += w;
        return rect;
      })}
    </svg>
  );
}
