import type { ReactNode } from "react";

export function PageShell({
  title,
  subtitle,
  eyebrow,
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <main className="relative pt-18">
      <div className="relative overflow-hidden border-b border-primary/20 bg-surface-deep/65 pixel-grid-bg">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 85% at 50% 0%, oklch(0.45 0.18 244 / 26%), transparent 75%)",
          }}
          aria-hidden
        />
        <header className="relative mx-auto max-w-5xl px-4 py-12 sm:py-16 text-center">
          {eyebrow && (
            <div className="soul-pill mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-cap-red shadow-[0_0_8px_var(--cap-red)]" />
              <span className="font-pixel text-[9px] uppercase tracking-wider text-cyan-glow">
                {eyebrow}
              </span>
            </div>
          )}
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-glow">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {subtitle}
            </p>
          )}
        </header>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">{children}</div>
    </main>
  );
}
