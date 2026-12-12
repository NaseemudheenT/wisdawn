import { useId } from "react";
import { cn } from "@/lib/cn";
import type { Book } from "@/data/books";

/** Gold line-art for each cover. */
function Motif({ kind, color }: { kind: Book["cover"]["motif"]; color: string }) {
  const p = { fill: "none", stroke: color, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "rose":
      return (
        <g {...p}>
          <path d="M50 36 C42 36 38 44 44 48 C38 52 44 60 50 56 C56 60 62 52 56 48 C62 44 58 36 50 36 Z" />
          <path d="M50 42 C47 44 47 48 50 50 C53 48 53 44 50 42 Z" />
          <path d="M50 56 V78 M50 66 C44 62 38 64 36 68 C42 70 46 68 50 66 M50 72 C56 68 62 70 64 74 C58 76 54 74 50 72" />
        </g>
      );
    case "rabbit":
      return (
        <g {...p}>
          <path d="M44 46 C40 34 40 24 44 22 C48 24 48 36 47 46 M56 46 C58 34 60 24 56 22 C52 24 52 36 53 46" />
          <ellipse cx="50" cy="54" rx="10" ry="9" />
          <path d="M42 62 C34 66 32 76 38 80 H62 C68 76 66 66 58 62" />
          <circle cx="46.5" cy="52.5" r="0.8" fill={color} />
          <circle cx="53.5" cy="52.5" r="0.8" fill={color} />
          <circle cx="66" cy="34" r="6" />
          <path d="M66 30 V34 L68.5 35.5" />
        </g>
      );
    case "lion":
      return (
        <g {...p}>
          <circle cx="50" cy="54" r="17" strokeDasharray="3 2.5" />
          <circle cx="50" cy="54" r="11" />
          <path d="M46 52 h0.01 M54 52 h0.01" strokeWidth="2.6" />
          <path d="M47 58 Q50 61 53 58 M50 55 V58" />
        </g>
      );
    case "pipe":
      return (
        <g {...p}>
          <path d="M30 50 C40 50 46 52 52 56" />
          <path d="M52 50 H66 V60 C66 66 62 70 58 70 C54 70 52 66 52 60 Z" />
          <path d="M55 50 C57 44 62 42 60 36 M60 50 C63 46 66 44 64 40" opacity="0.7" />
          <circle cx="40" cy="74" r="6" />
          <path d="M44.5 78.5 L50 84" />
        </g>
      );
    case "ship":
      return (
        <g {...p}>
          <path d="M32 66 H68 L62 74 H38 Z" />
          <path d="M50 30 V66 M50 32 C60 38 62 50 50 58 M50 36 C42 42 40 52 50 60" />
          <path d="M50 30 l8 3 l-8 3" fill={color} fillOpacity="0.5" />
          <path d="M28 80 C34 77 38 83 44 80 C50 77 54 83 60 80 C66 77 70 83 74 80" />
        </g>
      );
    case "tiger":
      return (
        <g {...p}>
          <path d="M38 40 L42 32 L47 38 M62 40 L58 32 L53 38" />
          <path d="M36 50 C36 38 64 38 64 50 C64 62 58 70 50 70 C42 70 36 62 36 50 Z" />
          <path d="M44 50 h0.01 M56 50 h0.01" strokeWidth="2.6" />
          <path d="M47 58 L50 61 L53 58 M50 61 V64" />
          <path d="M38 46 l4 2 M38 54 l4 -1 M62 46 l-4 2 M62 54 l-4 -1 M50 40 v4" />
          <path d="M30 80 C38 74 44 78 50 76 C56 78 62 74 70 80" opacity="0.7" />
        </g>
      );
    case "teacup":
      return (
        <g {...p}>
          <path d="M36 50 H62 V58 C62 66 56 70 49 70 C42 70 36 66 36 58 Z" />
          <path d="M62 53 C68 53 68 61 62 61" />
          <path d="M32 72 H66" />
          <path d="M44 44 C42 40 46 38 44 34 M52 44 C50 40 54 38 52 34" opacity="0.7" />
          <path d="M42 80 C46 77 54 77 58 80" />
        </g>
      );
    case "road":
      return (
        <g {...p}>
          <path d="M36 82 C44 70 58 66 52 56 C48 50 56 44 62 38" strokeWidth="4" strokeOpacity="0.55" />
          <path d="M36 82 C44 70 58 66 52 56 C48 50 56 44 62 38" />
          <path d="M60 22 L66 22 L66 32 L70 32 L70 26 L74 26 L74 36 L58 36 L58 28 L60 28 Z" />
          <circle cx="34" cy="30" r="4" />
        </g>
      );
    case "swan":
      return (
        <g {...p}>
          <path d="M62 30 C54 26 50 34 54 40 C58 46 58 54 50 58 C42 62 34 60 30 56 C34 70 50 74 64 68 C74 64 72 56 64 54 C58 52 60 44 62 40 C64 36 66 34 70 34" />
          <path d="M70 34 L76 33 L70 31" />
          <circle cx="64" cy="31" r="0.9" fill={color} />
          <path d="M26 78 C34 74 42 82 50 78 C58 74 66 82 74 78" strokeOpacity="0.7" />
        </g>
      );
    case "arrow":
      return (
        <g {...p}>
          <path d="M30 76 L70 28" />
          <path d="M70 28 L62 29 M70 28 L69 36" />
          <path d="M30 76 L34 70 M33 79 L37 73 M30 76 L36 76 M27 73 L33 73" />
          <path d="M40 30 C30 40 30 60 40 70" strokeOpacity="0.8" />
          <path d="M40 30 L40 70" strokeOpacity="0.5" />
        </g>
      );
    case "comb":
      return (
        <g {...p}>
          <path d="M32 46 C40 36 60 36 68 46 L66 50 C58 44 42 44 34 50 Z" />
          {[38, 43, 48, 53, 58, 63].map((x) => (
            <path key={x} d={`M${x} 48 L${x} 64`} />
          ))}
          <circle cx="40" cy="42" r="1.6" fill={color} />
          <circle cx="50" cy="40" r="2" fill={color} />
          <circle cx="60" cy="42" r="1.6" fill={color} />
          <path d="M44 74 C48 70 52 70 56 74 C52 78 48 78 44 74 Z M50 70 V66" />
        </g>
      );
    case "ghost":
      return (
        <g {...p}>
          <path d="M38 78 V48 C38 36 62 36 62 48 V78 L58 74 L54 78 L50 74 L46 78 L42 74 Z" />
          <circle cx="45.5" cy="50" r="1.6" fill={color} />
          <circle cx="54.5" cy="50" r="1.6" fill={color} />
          <path d="M46 60 C48 58 52 58 54 60" />
          <path d="M30 30 L34 28 L36 32 M68 26 C66 22 72 20 72 24" strokeOpacity="0.7" />
        </g>
      );
    default:
      return (
        <g {...p}>
          <path d="M42 36 H58 L56 40 H44 Z M44 40 V64 H56 V40" />
          <path d="M42 64 H58 L60 70 H40 Z M50 30 V36 M46 30 H54" />
          <path d="M47 46 C47 50 53 50 53 46 C53 43 50 42 50 40 C50 42 47 43 47 46 Z" fill={color} fillOpacity="0.5" />
        </g>
      );
  }
}

/**
 * A real-looking hardback: leather-grain cloth, a gold-tooled frame and foil title.
 * Flat for the title page; as a 3D object (front, spine and page block) on the shelf.
 */
export function BookCover({ book, width = 150, flat, className }: { book: Book; width?: number; flat?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  // Titles wrap onto up to three lines and shrink to fit inside the gold frame.
  const titleLines = (() => {
    const out: string[] = [];
    for (const w of book.title.toUpperCase().split(" ")) {
      const last = out[out.length - 1];
      if (last && (last + " " + w).length <= 13) out[out.length - 1] = `${last} ${w}`;
      else out.push(w);
    }
    return out.length > 3 ? [out.slice(0, out.length - 2).join(" "), ...out.slice(-2)] : out;
  })();
  const titleSize = Math.min(9, 66 / (Math.max(...titleLines.map((l) => l.length)) * 0.68));
  const h = width * 1.45;
  const { from, to, ink } = book.cover;
  const front = (
    <svg viewBox="0 0 100 145" width={width} height={h} className="block" aria-hidden>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.4" stopColor={ink} />
          <stop offset="0.7" stopColor="#b8862a" />
          <stop offset="1" stopColor={ink} />
        </linearGradient>
        <filter id={`${id}grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0" />
        </filter>
        <linearGradient id={`${id}sh`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.07" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.12" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <rect width="100" height="145" rx="2.5" fill={`url(#${id}c)`} />
      <rect width="100" height="145" rx="2.5" filter={`url(#${id}grain)`} />
      <rect x="9" y="8" width="84" height="129" rx="1.5" fill="none" stroke={`url(#${id}g)`} strokeWidth="1" />
      <rect x="12" y="11" width="78" height="123" rx="1" fill="none" stroke={`url(#${id}g)`} strokeWidth="0.5" />
      <g transform="translate(1 18)">
        <Motif kind={book.cover.motif} color={ink} />
      </g>
      <text x="51" y={titleLines.length > 1 ? 21 : 26} textAnchor="middle" fontFamily="Literata Variable, Georgia, serif" fontWeight="700" fontSize={titleSize} fill={`url(#${id}g)`}>
        {titleLines.map((l, i) => (
          <tspan key={i} x="51" dy={i ? titleSize * 1.12 : 0}>
            {l}
          </tspan>
        ))}
      </text>
      <text x="51" y="124" textAnchor="middle" fontFamily="Literata Variable, Georgia, serif" fontStyle="italic" fontSize="6.4" fill={ink} opacity="0.92">
        {book.author}
      </text>
      <rect width="100" height="145" rx="2.5" fill={`url(#${id}sh)`} />
    </svg>
  );
  if (flat) return <div className={cn("overflow-hidden rounded-[3px] shadow-[0_10px_24px_-8px_rgb(0_0_0/0.55)]", className)}>{front}</div>;
  return (
    <div className={cn("book3d", className)} style={{ width, height: h, ["--bw" as string]: `${width}px`, ["--bh" as string]: `${h}px`, ["--spine" as string]: to }}>
      <div className="book3d-inner">
        <div className="book3d-front">{front}</div>
        <div className="book3d-pages" />
        <div className="book3d-spine">
          <span className="font-serif-book" style={{ color: ink }}>
            {book.title}
          </span>
        </div>
      </div>
    </div>
  );
}
