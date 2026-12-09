import type { ReactNode } from "react";

/** Khung chung cho các trang điều khoản, bảo mật, liên hệ. */
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="site-container py-10 md:py-14">
      <article className="mx-auto max-w-2xl">
        <h1 className="font-display text-4xl leading-none md:text-5xl">{title}</h1>
        {updated && <p className="mt-2 text-xs text-fog">Cập nhật lần cuối: {updated}</p>}
        <div className="mt-8 space-y-8">{children}</div>
      </article>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-bone">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-bone/85">{children}</div>
    </section>
  );
}

/** Danh sách điều khoản đánh số, ví dụ 1.1, 1.2. */
export function Clauses({ n, items }: { n: number; items: ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((t, i) => (
        <li key={i} className="flex gap-3">
          <span className="w-8 shrink-0 tabular-nums text-fog">{n}.{i + 1}</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}
