import type { ReactNode } from "react";

export function HeroBackground({
  image,
  children,
  className = "",
  minHeight = "min-h-[60vh]",
  particles = true,
  showWisps = true,
}: {
  image: string;
  children: ReactNode;
  className?: string;
  minHeight?: string;
  particles?: boolean;
  showWisps?: boolean;
}) {
  return (
    <section className={`relative isolate overflow-hidden pt-18 ${minHeight} ${className}`}>
      {/* Image layer with slow ken-burns zoom */}
      <div
        className="absolute inset-0 -z-30 bg-cover bg-center animate-ken-burns will-change-transform"
        style={{ backgroundImage: `url(${image})` }}
        aria-hidden
      />
      {/* Subtle pixel-block grid */}
      <div className="absolute inset-0 -z-20 pixel-grid-bg opacity-50 pointer-events-none" aria-hidden />
      {/* Nocturnal vignette + vertical fade seamlessly into page background */}
      <div
        className="absolute inset-0 -z-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 50% 42%, oklch(0.16 0.08 248 / 38%) 0%, oklch(0.08 0.03 260 / 82%) 75%, oklch(0.08 0.025 262 / 94%) 100%)",
        }}
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.09 0.03 260 / 72%) 0%, oklch(0.11 0.04 256 / 52%) 46%, var(--background) 100%)",
        }}
        aria-hidden
      />
      {/* Spiritual blue energy wisps */}
      {showWisps && (
        <>
          <div
            className="pointer-events-none absolute -bottom-20 -left-16 -z-10 h-72 w-72 rounded-full blur-3xl animate-wisp"
            style={{ background: "radial-gradient(circle, oklch(0.75 0.19 220 / 35%), transparent 70%)" }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-16 -z-10 h-80 w-80 rounded-full blur-3xl animate-wisp"
            style={{
              background: "radial-gradient(circle, oklch(0.62 0.23 248 / 34%), transparent 70%)",
              animationDelay: "2.2s",
            }}
            aria-hidden
          />
        </>
      )}
      {/* Floating blue spiritual particles */}
      {particles && <Particles />}
      {children}
    </section>
  );
}

function Particles() {
  const dots = Array.from({ length: 26 });
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden>
      {dots.map((_, i) => {
        const left = (i * 37 + 5) % 98;
        const top = 18 + ((i * 53) % 78);
        const size = 2 + ((i * 7) % 4);
        const delay = (i % 9) * 0.7;
        const duration = 7 + ((i * 3) % 9);
        const isCyan = i % 3 !== 0;
        return (
          <span
            key={i}
            className={`absolute rounded-sm animate-particle ${isCyan ? "bg-cyan-glow/80" : "bg-primary/80"}`}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              boxShadow: isCyan
                ? "0 0 10px oklch(0.84 0.165 208 / 85%)"
                : "0 0 10px oklch(0.63 0.23 248 / 85%)",
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        );
      })}
    </div>
  );
}
