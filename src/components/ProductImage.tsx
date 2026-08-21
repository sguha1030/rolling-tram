import Image from "next/image";
import { TramMark } from "./TramMark";

const PALETTE = [
  "from-[#1C5C45] to-[#0A2A20]",
  "from-[#8A5A2B] to-[#3F2A16]",
  "from-[#B3402C] to-[#5C1C13]",
  "from-[#2F6F5B] to-[#123A2C]",
  "from-[#A8791F] to-[#4A3208]",
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) % 997;
  return h;
}

export function ProductImage({
  src,
  name,
  className = "",
  sizes = "(max-width: 480px) 100vw, 480px",
  priority = false,
}: {
  src?: string;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }

  const tone = PALETTE[hash(name) % PALETTE.length];
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${tone} ${className}`}
      role="img"
      aria-label={name}
    >
      <div className="absolute inset-0 opacity-[0.13] bg-tram-rails" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-3 text-center text-tram-cream">
        <TramMark className="h-7 w-12 opacity-80" />
        <span className="font-display text-[13px] leading-tight tracking-wide">
          {name}
        </span>
        <span className="text-[9px] uppercase tracking-[0.24em] opacity-70">
          Photo coming soon
        </span>
      </div>
    </div>
  );
}
