import React from "react";

export default function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 first:mt-0">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-[#FFF3C4] sm:text-base">
          {title}
        </h2>
        {hint ? (
          <span className="rounded-full border border-[rgba(255,209,71,0.3)] bg-[#071b2e] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFD147]">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="rounded-2xl royal-panel p-4 sm:p-5">{children}</div>
    </section>
  );
}
