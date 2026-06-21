import type { ReactNode } from "react";

export function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      <header className="mb-10 text-center">
        <h1 className="font-pixel text-2xl sm:text-3xl text-primary text-glow">{title}</h1>
        {subtitle && (
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        )}
      </header>
      {children}
    </main>
  );
}
