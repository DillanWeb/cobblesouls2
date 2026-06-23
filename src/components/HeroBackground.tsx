import type { ReactNode } from "react";

/**
 * Cinematic hero background with image, dark blue overlay, slow ken-burns zoom,
 * subtle floating blue particles and soft edge blur. Children render on top.
 */
export function HeroBackground({
  image,
  children,
  className = "",
  minHeight = "min-h-[80vh]",
  particles = true,
}: {
  image: string;
  children: ReactNode;
  className?: string;
  minHeight?: string;
  particles?: boolean;
}) {
  return (
    <section className={`relative isolate overflow-hidden ${minHeight} ${className}`}>
      {/* Image layer with slow ken-burns zoom */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center animate-ken-burns will-change-transform"
        style={{ backgroundImage: `url(${image})` }}
        aria-hidden
      />
      {/* Soft edge blur via radial mask */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(5,15,35,0.55) 100%)",
        }}
        aria-hidden
      />
      {/* Dark blue gradient overlay */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,15,35,0.78) 0%, rgba(10,20,45,0.72) 50%, rgba(8,16,38,0.88) 100%)",
        }}
        aria-hidden
      />
      {/* Floating blue particles */}
      {particles && <Particles />}
      {children}
    </section>
  );
}

function Particles() {
  const dots = Array.from({ length: 28 });
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden>
      {dots.map((_, i) => {
        const left = (i * 37) % 100;
        const top = (i * 53) % 100;
        const size = 2 + ((i * 7) % 4);
        const delay = (i % 10) * 0.6;
        const duration = 8 + ((i * 3) % 10);
        return (
          <span
            key={i}
            className="absolute rounded-full bg-cyan-glow/60 animate-particle"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              boxShadow: "0 0 8px rgba(80,180,255,0.7)",
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        );
      })}
    </div>
  );
}
